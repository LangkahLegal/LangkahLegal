from dataclasses import dataclass
from enum import Enum
from typing import Optional

from fastapi import Query
from pydantic import BaseModel, Field

from schemas.filters import RENTANG_JADWAL_DESC, WAKTU_SESI_DESC, RentangJadwal, WaktuSesi
from schemas.validation import DATE_PATTERN, MAX_BIO, MAX_LONG_TEXT, MAX_NAME, MAX_SHORT_TEXT, MAX_URL, TIME_PATTERN


class ScheduleCreate(BaseModel):
    tanggal: str = Field(..., pattern=DATE_PATTERN)
    jam_mulai: str = Field(..., pattern=TIME_PATTERN)
    jam_selesai: str = Field(..., pattern=TIME_PATTERN)


class ScheduleUpdate(BaseModel):
    tanggal: Optional[str] = Field(None, pattern=DATE_PATTERN)
    jam_mulai: Optional[str] = Field(None, pattern=TIME_PATTERN)
    jam_selesai: Optional[str] = Field(None, pattern=TIME_PATTERN)
    status_tersedia: Optional[bool] = None


class ScheduleToggle(BaseModel):
    status_tersedia: bool


class ConsultantActiveToggle(BaseModel):
    is_active: bool


class ConsultantUpdate(BaseModel):
    nama_lengkap: Optional[str] = Field(None, min_length=1, max_length=MAX_NAME)
    bio_singkat: Optional[str] = Field(None, max_length=MAX_BIO)
    deskripsi_lengkap: Optional[str] = Field(None, max_length=MAX_LONG_TEXT)
    gelar_akademik: Optional[str] = Field(None, max_length=MAX_NAME)
    pendidikan_terakhir: Optional[str] = Field(None, max_length=MAX_SHORT_TEXT)
    kota_praktik: Optional[str] = Field(None, max_length=MAX_NAME)
    spesialisasi: Optional[str] = Field(None, max_length=MAX_SHORT_TEXT)
    pengalaman_tahun: Optional[int] = Field(None, ge=0, le=80)
    tarif_per_sesi: Optional[float] = Field(None, ge=0)
    linkedin: Optional[str] = Field(None, max_length=MAX_URL)


class ConsultantDashboardStats(BaseModel):
    total_income: float
    total_klien: int
    total_klien_aktif: int
    is_active: bool


class StatusKlien(str, Enum):
    SEMUA = "semua"
    TERJADWAL = "terjadwal"
    MENUNGGU_PEMBAYARAN = "menunggu_pembayaran"


class UrutanKlien(str, Enum):
    TERBARU = "terbaru"
    TERLAMA = "terlama"
    JADWAL_TERDEKAT = "jadwal_terdekat"
    JADWAL_TERJAUH = "jadwal_terjauh"


@dataclass
class ClientListFilters:
    search: Optional[str] = Query(None, max_length=100, description="Kata kunci nama klien")
    status: StatusKlien = Query(StatusKlien.SEMUA, description="Status pengajuan aktif")
    jadwal: RentangJadwal = Query(RentangJadwal.SEMUA, description=RENTANG_JADWAL_DESC)
    waktu: WaktuSesi = Query(WaktuSesi.SEMUA, description=WAKTU_SESI_DESC)
    urutkan: UrutanKlien = Query(UrutanKlien.TERBARU, description="Urutan menurut waktu pengajuan atau jadwal")
