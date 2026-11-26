-- ============================================================================
-- SMART BLIND STICK — SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- (firmware/supabase_schema.sql)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_name TEXT NOT NULL,
  device_identifier TEXT UNIQUE NOT NULL,
  firmware_version TEXT DEFAULT '1.0.0',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.device_telemetry (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  device_id TEXT NOT NULL REFERENCES public.devices(device_identifier) ON DELETE CASCADE,
  front_distance NUMERIC(6,2),
  side_distance NUMERIC(6,2),
  front_sensor_status TEXT NOT NULL,
  side_sensor_status TEXT NOT NULL,
  overall_hazard TEXT NOT NULL,
  buzzer_status TEXT NOT NULL,
  haptic_status TEXT NOT NULL,
  wifi_status TEXT NOT NULL,
  battery_voltage NUMERIC(4,2),
  battery_percentage INTEGER,
  uptime_seconds BIGINT NOT NULL DEFAULT 0,
  firmware_version TEXT DEFAULT '1.0.0',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_telemetry_device_created
  ON public.device_telemetry (device_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.device_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  device_id TEXT NOT NULL REFERENCES public.devices(device_identifier) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_device_created
  ON public.device_events (device_id, created_at DESC);

INSERT INTO public.devices (device_name, device_identifier, firmware_version)
VALUES ('Smart Blind Stick Prototype #1', 'blindstick-esp32-01', '1.0.0')
ON CONFLICT (device_identifier) DO NOTHING;

ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read devices" ON public.devices FOR SELECT USING (true);
CREATE POLICY "Allow public read telemetry" ON public.device_telemetry FOR SELECT USING (true);
CREATE POLICY "Allow public read events" ON public.device_events FOR SELECT USING (true);

CREATE POLICY "Allow device telemetry insert" ON public.device_telemetry
  FOR INSERT WITH CHECK (device_id = 'blindstick-esp32-01');

CREATE POLICY "Allow device event insert" ON public.device_events
  FOR INSERT WITH CHECK (device_id = 'blindstick-esp32-01');
