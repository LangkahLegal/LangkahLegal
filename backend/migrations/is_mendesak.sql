ALTER TABLE public.bursa_kasus
ADD COLUMN IF NOT EXISTS is_mendesak boolean NOT NULL DEFAULT false;