import base64
import hashlib
import json
import logging
import secrets
from typing import Optional
from urllib.parse import urlencode

import httpx
from supabase import Client

from core.config import get_settings
from core.database import get_supabase_client
from core.exceptions import AppError, BadRequestError, ConflictError, InternalError, UnauthorizedError
from helpers.profile import find_profile
from repositories import consultant_repository, user_repository
from schemas.auth import (
    ForgotPasswordPayload,
    OAuthPayload,
    OtpLoginPayload,
    PasswordLoginPayload,
    ResendOtpPayload,
    RolePayload,
    SignUpPayload,
    VerifyOtpPayload,
)

PASSWORD_LOGIN = "password"
logger = logging.getLogger(__name__)


def _get_service_headers() -> dict:
    settings = get_settings()
    return {
        "apikey": settings.supabase_key,
        "Authorization": f"Bearer {settings.supabase_key}",
        "Content-Type": "application/json",
    }


def _get_user_headers(access_token: str) -> dict:
    settings = get_settings()
    return {
        "apikey": settings.supabase_key,
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }


def _raise_auth_error(response: httpx.Response) -> None:
    detail = "Gagal memproses permintaan auth."
    try:
        payload = response.json()
        detail = (
            payload.get("msg")
            or payload.get("message")
            or payload.get("error_description")
            or payload.get("error")
            or detail
        )
    except ValueError:
        payload = None

    if response.status_code == 526:
        detail = "Layanan email gagal memverifikasi sertifikat SMTP. Periksa konfigurasi SMTP Supabase."
    logger.error(
        "Supabase Auth gagal: status=%s path=%s payload=%s body=%s",
        response.status_code,
        response.request.url.path,
        payload,
        response.text[:500],
    )
    raise AppError(detail, status_code=502 if response.status_code == 526 else response.status_code)


def _generate_pkce_pair() -> tuple[str, str]:
    code_verifier = base64.urlsafe_b64encode(secrets.token_bytes(32)).rstrip(b"=").decode("ascii")
    digest = hashlib.sha256(code_verifier.encode("ascii")).digest()
    code_challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")
    return code_verifier, code_challenge


async def _post_auth(path: str, payload: Optional[dict] = None, params: Optional[dict] = None) -> dict:
    settings = get_settings()
    url = f"{settings.supabase_url}{path}"

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post(url, json=payload, params=params, headers=_get_service_headers())

    if response.status_code >= 400:
        _raise_auth_error(response)

    if response.content:
        return response.json()
    return {}


def _get_auth_user(token: str, db: Client):
    try:
        user_res = db.auth.get_user(token)
    except Exception as exc:
        raise UnauthorizedError("Token tidak valid atau kedaluwarsa") from exc

    if not user_res.user:
        raise UnauthorizedError("Token tidak valid atau kedaluwarsa")

    return user_res.user


async def sign_up(payload: SignUpPayload) -> dict:
    params = {"redirect_to": payload.emailRedirectTo} if payload.emailRedirectTo else {}
    data = await _post_auth(
        "/auth/v1/signup",
        {
            "email": payload.email,
            "password": payload.password,
            # REST GoTrue menerima metadata langsung di `data`; `options.data` hanya kontrak supabase-js.
            "data": {
                "full_name": payload.name,
                "role": payload.role,
            },
        },
        params=params,
    )

    return {
        "session": data.get("session"),
        "user": data.get("user"),
    }


async def send_otp_login(payload: OtpLoginPayload) -> dict:
    options = {
        "should_create_user": False,
    }
    if payload.emailRedirectTo:
        options["email_redirect_to"] = payload.emailRedirectTo

    await _post_auth(
        "/auth/v1/otp",
        {
            "email": payload.email,
            "options": options,
        },
    )

    return {"sent": True}


async def resend_signup_otp(payload: ResendOtpPayload) -> dict:
    params = {"redirect_to": payload.emailRedirectTo} if payload.emailRedirectTo else {}
    await _post_auth(
        "/auth/v1/resend",
        {
            "type": "signup",
            "email": payload.email,
        },
        params=params,
    )

    return {"sent": True}


def _finalize_signup(user: dict) -> dict:
    db = get_supabase_client()
    metadata = user.get("user_metadata") or {}
    role = metadata.get("role")
    if role not in {"client", "konsultan"}:
        raise BadRequestError("Role pendaftaran tidak valid.")

    auth_user_id = user.get("id")
    email = user.get("email")
    if not auth_user_id or not email:
        raise BadRequestError("Data akun Supabase tidak lengkap.")

    existing = user_repository.list_by_auth_user_id(db, auth_user_id)
    if existing:
        profile = existing[0]
        if profile.get("role") != role:
            raise ConflictError("Role akun tidak sesuai dengan pendaftaran awal.")
    else:
        created = user_repository.insert(
            db,
            {
                "auth_user_id": auth_user_id,
                "email": email,
                "nama": metadata.get("full_name") or metadata.get("name") or email.split("@")[0],
                "role": role,
            },
        )
        if not created:
            raise InternalError("Gagal membuat profil user.")
        profile = created[0]

    if role == "konsultan" and consultant_repository.get_id_by_user(db, profile["id_user"]) is None:
        consultant_repository.insert(
            db,
            {
                "id_user": profile["id_user"],
                "nama_lengkap": profile["nama"],
                "status_verifikasi": "pending",
                "is_active": False,
            },
        )

    return profile


async def verify_otp(payload: VerifyOtpPayload) -> dict:
    data = await _post_auth(
        "/auth/v1/verify",
        {
            "email": payload.email,
            "token": payload.token,
            "type": payload.type,
        },
    )

    session_payload = data.get("session") or data
    user = session_payload.get("user") if isinstance(session_payload, dict) else None
    profile = _finalize_signup(user) if payload.type == "signup" and user else None

    return {"session": session_payload, "user": user, "profile": profile}


async def login_with_password(payload: PasswordLoginPayload) -> dict:
    data = await _post_auth(
        "/auth/v1/token",
        {
            "email": payload.email,
            "password": payload.password,
        },
        params={"grant_type": "password"},
    )

    return {
        "session": data,
        "user": data.get("user"),
    }


def build_google_oauth_url(payload: OAuthPayload) -> dict:
    code_verifier, code_challenge = _generate_pkce_pair()
    params = {
        "provider": payload.provider or "google",
        "redirect_to": payload.redirectTo,
        "code_challenge": code_challenge,
        "code_challenge_method": "s256",
    }
    settings = get_settings()
    url = f"{settings.supabase_url}/auth/v1/authorize?{urlencode(params)}"

    return {
        "url": url,
        "code_verifier": code_verifier,
    }


async def exchange_code(code: Optional[str], code_verifier: Optional[str]) -> dict:
    if not code:
        raise BadRequestError("Code tidak ditemukan.")
    if not code_verifier:
        raise BadRequestError(
            "Session login (PKCE verifier) tidak ditemukan atau sudah kadaluarsa. Silakan ulangi login."
        )

    data = await _post_auth(
        "/auth/v1/token",
        {
            "auth_code": code,
            "code_verifier": code_verifier,
        },
        params={"grant_type": "pkce"},
    )

    return {
        "session": data,
        "user": data.get("user"),
    }


async def refresh_session(refresh_token: Optional[str]) -> dict:
    if not refresh_token:
        raise BadRequestError("Refresh token tidak tersedia.")

    data = await _post_auth(
        "/auth/v1/token",
        {
            "refresh_token": refresh_token,
        },
        params={"grant_type": "refresh_token"},
    )

    return {
        "session": data,
        "user": data.get("user"),
    }


def get_profile(db: Client, token: str) -> Optional[dict]:
    user = _get_auth_user(token, db)

    return find_profile(db, user.id, user.email, "id_user, nama, email, role, auth_user_id")


def update_role(db: Client, token: str, payload: RolePayload) -> dict:
    user = _get_auth_user(token, db)

    metadata = user.user_metadata or {}
    display_name = (
        metadata.get("full_name")
        or metadata.get("name")
        or (user.email.split("@")[0] if user.email else None)
        or "User"
    )

    payload_data = {
        "auth_user_id": user.id,
        "email": user.email,
        "nama": display_name,
        "role": payload.role,
    }

    existing = user_repository.list_by_auth_user_id(db, user.id, "id_user, role")

    if existing:
        raise ConflictError("Role akun yang sudah terdaftar tidak dapat diubah.")

    created = user_repository.insert(db, payload_data)
    if not created:
        raise InternalError("Gagal memperbarui role.")

    profile = created[0]
    if payload.role == "konsultan":
        consultant_repository.insert(
            db,
            {
                "id_user": profile["id_user"],
                "nama_lengkap": display_name,
                "status_verifikasi": "pending",
                "is_active": False,
            },
        )
    return profile


async def logout(token: str) -> None:
    settings = get_settings()
    url = f"{settings.supabase_url}/auth/v1/logout"

    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.post(url, headers=_get_user_headers(token))

    if res.status_code >= 400:
        _raise_auth_error(res)


async def forgot_password(payload: ForgotPasswordPayload) -> dict:
    db = get_supabase_client()
    if not user_repository.list_by_email(db, payload.email, "id_user"):
        return {"sent": True}

    params = {"redirect_to": payload.emailRedirectTo} if payload.emailRedirectTo else {}
    await _post_auth(
        "/auth/v1/recover",
        payload={"email": payload.email},
        params=params,
    )

    return {"sent": True}


def _token_claims(token: str) -> dict:
    try:
        payload = token.split(".")[1]
        return json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
    except (IndexError, ValueError):
        return {}


async def _ensure_current_password(token: str, current_password: Optional[str]) -> None:
    claims = _token_claims(token)
    login_methods = {entry.get("method") for entry in claims.get("amr") or [] if isinstance(entry, dict)}
    if PASSWORD_LOGIN not in login_methods:
        return

    if not current_password:
        raise BadRequestError("Kata sandi saat ini wajib diisi.")

    try:
        await _post_auth(
            "/auth/v1/token",
            {"email": claims.get("email"), "password": current_password},
            params={"grant_type": "password"},
        )
    except AppError:
        raise BadRequestError("Kata sandi saat ini salah.")


async def reset_password(token: str, new_password: str, current_password: Optional[str] = None) -> None:
    await _ensure_current_password(token, current_password)

    settings = get_settings()
    url = f"{settings.supabase_url}/auth/v1/user"

    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.put(
            url,
            headers=_get_user_headers(token),
            json={"password": new_password},
        )

    if res.status_code >= 400:
        _raise_auth_error(res)
