import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROTECTED = ["main", "master", "dev", "develop", "docs/study"];
const REMOTE_PORT = 18789;
const HOOK_PATH = "/hooks/langkahlegal-review";

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const git = (...args) => spawnSync("git", args, { cwd: ROOT, encoding: "utf8", windowsHide: true });
const gitOut = (...args) => (git(...args).stdout ?? "").trim();

function readOverrides() {
  const file = path.join(ROOT, ".env.review");
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, "utf8")
      .split(/\r?\n/)
      .map((line) => line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/))
      .filter(Boolean)
      .map(([, key, value]) => [key, value.replace(/^["']|["']$/g, "")]),
  );
}

function parseArgs(argv) {
  const flags = { feature: ["--feature", "--feat", "--fitur", "-f"], base: ["--base", "-b"] };
  const found = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const [name, inline] = arg.includes("=") ? [arg.slice(0, arg.indexOf("=")), arg.slice(arg.indexOf("=") + 1)] : [arg, undefined];
    const key = Object.keys(flags).find((k) => flags[k].includes(name));
    if (key) {
      const value = inline ?? (argv[i + 1] !== undefined && !argv[i + 1].startsWith("-") ? argv[++i] : "");
      found[key] ??= value;
    } else if (!arg.startsWith("-")) {
      positional.push(arg);
    }
  }
  return { ...found, positional: positional.join(" ") };
}

const meaningful = (value) => (value && value !== "true" ? value.trim() : "");

function pickInputs() {
  const args = parseArgs(process.argv.slice(2));
  const env = process.env;
  const flagged =
    meaningful(args.feature) || meaningful(env.npm_config_feature) || meaningful(env.npm_config_feat) || meaningful(env.npm_config_fitur);
  // `-f cari produk` tanpa tanda kutip: sisa kata ikut menjadi bagian fitur.
  const feature = [flagged, meaningful(args.positional)].filter(Boolean).join(" ");
  const base = meaningful(args.base) || meaningful(env.npm_config_base) || "dev";
  return { feature: feature.slice(0, 2000), base };
}

function slugify(text) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
}

function timestamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

function branchExists(name) {
  return (
    git("rev-parse", "--verify", "--quiet", `refs/heads/${name}`).status === 0 ||
    git("rev-parse", "--verify", "--quiet", `refs/remotes/origin/${name}`).status === 0
  );
}

function ensureBranch(feature) {
  const current = gitOut("branch", "--show-current");
  if (current && !PROTECTED.includes(current)) return current;
  const stem = `belajar/${slugify(feature) || timestamp()}`;
  let name = stem;
  for (let n = 2; branchExists(name); n++) name = `${stem}-${n}`;
  const switched = git("switch", "-c", name);
  if (switched.status !== 0) fail(`Gagal membuat branch ${name}: ${(switched.stderr || "").trim().split("\n")[0]}`);
  console.log(`Branch baru: ${name}`);
  return name;
}

function commitPending(feature) {
  if (!gitOut("status", "--porcelain")) return;
  const subject = `wip: ${feature.split(/\r?\n/)[0].slice(0, 72) || "progres"}`;
  git("add", "-A");
  const committed = git("commit", "-m", subject);
  if (committed.status !== 0) fail(`Commit gagal: ${(committed.stderr || committed.stdout || "").trim().split("\n")[0]}`);
  console.log(`Perubahan di-commit: ${subject}`);
}

function push(branch) {
  const attempt = () => git("push", "-u", "origin", "HEAD");
  let result = attempt();
  if (result.status === 0) return;
  if (/rejected|non-fast-forward|fetch first/i.test(result.stderr)) {
    const pulled = git("pull", "--rebase", "origin", branch);
    if (pulled.status !== 0) {
      git("rebase", "--abort");
      fail("Push ditolak dan rebase bentrok. Selesaikan konflik dengan git pull --rebase, lalu jalankan lagi.");
    }
    result = attempt();
    if (result.status === 0) return;
  }
  fail(`Push gagal: ${(result.stderr || "").trim().split("\n").pop()}`);
}

function fetchToken(host) {
  const remote = "sed -n 's/^LANGKAHLEGAL_HOOK_TOKEN=//p' ~/.config/langkahlegal-review/hook.env";
  const result = spawnSync("ssh", [host, remote], { encoding: "utf8", stdio: ["inherit", "pipe", "pipe"], windowsHide: true });
  if (result.error) fail("Perintah ssh tidak ditemukan.");
  const token = (result.stdout || "").trim().split(/\r?\n/)[0]?.replace(/^["']|["']$/g, "") ?? "";
  if (!token) fail(`Tidak bisa mengambil token dari ${host}. Cek: ssh ${host}`);
  return token;
}

const portFree = (port) =>
  new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => server.close(() => resolve(true)));
    server.listen(port, "127.0.0.1");
  });

const canConnect = (port) =>
  new Promise((resolve) => {
    const socket = net.connect(port, "127.0.0.1");
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });

async function openTunnel(host, firstPort) {
  for (let port = firstPort; port <= firstPort + 5; port++) {
    if (!(await portFree(port))) continue;
    const tunnel = spawn(
      "ssh",
      ["-N", "-o", "ExitOnForwardFailure=yes", "-o", "ServerAliveInterval=15", "-L", `127.0.0.1:${port}:127.0.0.1:${REMOTE_PORT}`, host],
      { stdio: "ignore", windowsHide: true },
    );
    let exited = false;
    tunnel.once("exit", () => (exited = true));
    tunnel.once("error", () => (exited = true));
    const deadline = Date.now() + 15_000;
    while (!exited && Date.now() < deadline) {
      if (await canConnect(port)) return { tunnel, port };
      await new Promise((r) => setTimeout(r, 300));
    }
    if (!exited) {
      tunnel.kill();
      fail(`Tunnel SSH ke ${host} tidak siap dalam 15 detik.`);
    }
  }
  fail(`Tidak bisa membuka tunnel SSH ke ${host} (port ${firstPort}–${firstPort + 5}).`);
}

const STATUS_TEXT = {
  401: "Token ditolak VPS (401).",
  404: "Endpoint review di VPS belum aktif (404); konfigurasi OpenClaw belum diterapkan.",
  409: "Review lain masih berjalan; coba lagi nanti (npm run review:status).",
  429: "Terlalu banyak percobaan gagal; tunggu sebentar lalu coba lagi.",
  503: "Review lain masih berjalan; coba lagi nanti (npm run review:status).",
};

async function main() {
  const overrides = readOverrides();
  const host = overrides.REVIEW_SSH_HOST || "vps";
  const localPort = Number(overrides.REVIEW_LOCAL_PORT) || 18790;
  const { feature, base } = pickInputs();

  if (git("rev-parse", "--is-inside-work-tree").status !== 0) fail("Jalankan dari dalam repo LangkahLegal.");
  const branch = ensureBranch(feature);
  commitPending(feature);
  push(branch);
  const sha = gitOut("rev-parse", "HEAD");

  const token = fetchToken(host);
  let tunnel;
  const close = () => tunnel?.kill();
  process.once("SIGINT", () => (close(), process.exit(130)));
  process.once("SIGTERM", () => (close(), process.exit(143)));

  try {
    const opened = await openTunnel(host, localPort);
    tunnel = opened.tunnel;
    const response = await fetch(`http://127.0.0.1:${opened.port}${HOOK_PATH}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `${branch}@${sha}`,
      },
      body: JSON.stringify({ feature, branch, base, sha }),
      signal: AbortSignal.timeout(30_000),
    });
    if (response.status === 200) {
      console.log(`Review jalan di VPS untuk ${branch} (±5–30 menit). Cek: npm run review:status. Ambil hasil: git pull`);
      return 0;
    }
    const detail = STATUS_TEXT[response.status];
    const body = detail ? "" : (await response.text().catch(() => "")).trim().split("\n")[0].slice(0, 120);
    console.error(detail ?? `VPS menolak permintaan (${response.status})${body ? `: ${body}` : "."}`);
    return 1;
  } catch (error) {
    const reason = error?.name === "TimeoutError" ? "tidak ada jawaban dalam 30 detik" : error?.cause?.code || error?.message || "galat tidak dikenal";
    console.error(`Gagal menghubungi VPS: ${reason}.`);
    return 1;
  } finally {
    close();
  }
}

main().then((code) => process.exit(code));
