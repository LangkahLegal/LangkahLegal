import pytest
from core.user import CurrentUser
from core.constants import Role

@pytest.fixture
def admin_user() -> CurrentUser:
    return CurrentUser(id_user=1, role=Role.ADMIN, nama="Ini Admin")

@pytest.fixture
def client_user() -> CurrentUser:
    return CurrentUser(id_user=2, role=Role.CLIENT, nama="Ini Klien")

@pytest.fixture
def consultant_user() -> CurrentUser:
    return CurrentUser(id_user=3, role=Role.CLIENT, nama="Ini Konsultan")
