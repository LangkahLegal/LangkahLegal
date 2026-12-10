from unittest.mock import ANY, Mock

from core.constants import StatusVerifikasi
from core.exceptions import BadRequestError, ForbiddenError
import pytest

from middleware.authorization import require_admin
from schemas.admin import VerifyConsultantPayload
from services import admin_service
from tests.fixtures.users import client_user, admin_user, consultant_user


def test_verify_consultant_success(monkeypatch, admin_user):
    db = Mock(name="supabase_client")
    updated_consultant = {
        "id_konsultan": 10,
        "status_verifikasi": StatusVerifikasi.TERVERIFIKASI,
        "is_active": True,
    }
    exists_mock = Mock(return_value=True)
    update_mock = Mock(return_value=[updated_consultant])

    monkeypatch.setattr(
        admin_service.consultant_repository,
        "exists",
        exists_mock,
    )
    monkeypatch.setattr(
        admin_service.consultant_repository,
        "update_by_id",
        update_mock,
    )

    payload = VerifyConsultantPayload(action=StatusVerifikasi.TERVERIFIKASI)

    result = admin_service.verify_consultant(
        db=db,
        user=admin_user,
        id_konsultan=10,
        payload=payload,
    )

    exists_mock.assert_called_once_with(db, 10)
    update_mock.assert_called_once_with(
        db,
        10,
        {
            "status_verifikasi": StatusVerifikasi.TERVERIFIKASI,
            "updated_at": ANY,
            "is_active": True,
            "alasan_penolakan": None,
        },
    )
    assert result == {
        "message": "Konsultan berhasil diverifikasi.",
        "data": updated_consultant,
    }


def test_verify_consultant_rejects_invalid_action(monkeypatch, admin_user):
    db = Mock(name="supabase_client")
    exists_mock = Mock()
    update_mock = Mock()

    monkeypatch.setattr(
        admin_service.consultant_repository,
        "exists",
        exists_mock,
    )
    monkeypatch.setattr(
        admin_service.consultant_repository,
        "update_by_id",
        update_mock,
    )

    payload = VerifyConsultantPayload(action="dibatalkan")

    with pytest.raises(BadRequestError) as error:
        admin_service.verify_consultant(
            db=db,
            user=admin_user,
            id_konsultan=10,
            payload=payload,
        )

    assert error.value.status_code == 400
    assert error.value.detail == (
        "Action harus salah satu dari: terverifikasi, ditolak"
    )
    exists_mock.assert_not_called()
    update_mock.assert_not_called()


def test_verify_consultant_forbids_non_admin(client_user):
    with pytest.raises(ForbiddenError) as error:
        require_admin(current_user=client_user)

    assert error.value.status_code == 403
    assert error.value.detail == "Akses ditolak untuk peran akun Anda."
