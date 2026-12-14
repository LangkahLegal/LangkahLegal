# Setup email Supabase

## URL

Supabase Dashboard → Authentication → URL Configuration.

Local:

- Site URL: `http://localhost:3000`
- Redirect URLs:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/auth/reset-password`

Tambahkan dua URL setara untuk domain production.

## Confirm signup

Supabase Dashboard → Authentication → Email Templates → Confirm signup.

- Subject: `Kode verifikasi akun LangkahLegal`
- Body: salin `confirm-signup.html`
- Email confirmation harus aktif.

Template sengaja hanya memakai `{{ .Token }}`. Signup email/password tidak memakai `/auth/callback`; callback tetap khusus Google OAuth PKCE.

## Reset password

Supabase Dashboard → Authentication → Email Templates → Reset password.

- Subject: `Atur ulang password LangkahLegal`
- Body: salin `reset-password.html`

Uji alamat email dengan karakter `+`. Jika Supabase tidak mengodekan `{{ .Email }}` dalam URL, ganti flow ke `token_hash`; jangan deploy template dengan query email rusak.

## Database

Finalisasi signup membutuhkan constraint unik berikut agar retry paralel tidak membuat duplicate:

```sql
create unique index if not exists users_auth_user_id_key
  on public.users (auth_user_id);

create unique index if not exists konsultan_id_user_key
  on public.konsultan (id_user);
```

Review duplicate existing sebelum menjalankan index. Pembuatan index gagal bila duplicate sudah ada.

## SMTP dan OTP

Production: setup custom SMTP, SPF, DKIM, dan DMARC. Atur OTP expiry serta resend cooldown di Authentication settings. Rekomendasi awal: expiry 10 menit, resend 60 detik.
