/**
 * ============================================================================
 * SMART BLIND STICK — FIRMWARE & SQL SOURCE REGISTRY
 * (js/components/firmware-sources.js)
 * ============================================================================
 * Holds the complete source code for the Firmware Viewer tab (#firmware)
 * matching the physical files in firmware/*.
 * ============================================================================
 */
(function () {
  window.SBS = window.SBS || {};

  const FirmwareSources = {
    'smart_blind_stick.ino': `/**
 * ============================================================================
 * SMART BLIND STICK — MAIN ESP32 FIRMWARE (firmware/smart_blind_stick.ino)
 * ============================================================================
 * Target Board : ESP32 30P DOIT (ESP32 Dev Module)
 * Architecture : Non-Blocking Edge Processing + Independent IoT Telemetry Loop
 * Safety Rule  : Local obstacle detection & buzzer/haptic feedback ALWAYS run
 *                at full speed even when Wi-Fi or Supabase backend is offline.
 * ============================================================================
 */

#include <Arduino.h>
#include <WiFi.h>
#include "config.h"
#include "sensor_manager.h"
#include "hazard_manager.h"
#include "feedback_manager.h"
#include "health_manager.h"
#include "telemetry_manager.h"

// Global state objects
SensorReading frontReading;
SensorReading sideReading;
SystemHazardState hazardState;
DeviceHealthState healthState;

unsigned long lastSensorPollMs = 0;
unsigned long lastTelemetryMs  = 0;
unsigned long lastSerialLogMs  = 0;
HazardLevel lastLoggedHazard   = HAZARD_SAFE;

void runStartupSelfTest() {
  Serial.println(F("===================================================="));
  Serial.println(F("[BOOT] SMART BLIND STICK - ESP32 EDGE FIRMWARE v1.0.0"));
  Serial.println(F("[BOOT] Running Startup GPIO & Sensor Self-Test..."));

  // Brief confirmation chirp & LED check
  digitalWrite(PIN_STATUS_LED, HIGH);
  digitalWrite(PIN_BUZZER, HIGH);
  delay(80);
  digitalWrite(PIN_BUZZER, LOW);
  digitalWrite(PIN_STATUS_LED, LOW);

  frontReading = readUltrasonicSensor(PIN_FRONT_TRIG, PIN_FRONT_ECHO, "FRONT");
  sideReading  = readUltrasonicSensor(PIN_SIDE_TRIG, PIN_SIDE_ECHO, "SIDE");

  Serial.printf("[SELF-TEST] Front HC-SR04 (GPIO %d/%d): %s (%.1f cm)\\n",
                PIN_FRONT_TRIG, PIN_FRONT_ECHO,
                frontReading.isValid ? "HEALTHY" : "ERROR/TIMEOUT",
                frontReading.distanceCm);
  Serial.printf("[SELF-TEST] Side  HC-SR04 (GPIO %d/%d): %s (%.1f cm)\\n",
                PIN_SIDE_TRIG, PIN_SIDE_ECHO,
                sideReading.isValid ? "HEALTHY" : "ERROR/TIMEOUT",
                sideReading.distanceCm);
  Serial.println(F("===================================================="));
}

void setup() {
  Serial.begin(115200);
  delay(200);

  initSensors();
  initFeedbackActuators();
  runStartupSelfTest();

  // Initialize non-blocking Wi-Fi connection
  initWiFiNonBlocking();
}

void loop() {
  unsigned long now = millis();

  // 1. NON-BLOCKING SENSOR & HAZARD CLASSIFICATION LOOP (Every 100 ms)
  if (now - lastSensorPollMs >= SENSOR_POLL_INTERVAL_MS) {
    lastSensorPollMs = now;

    frontReading = readUltrasonicSensor(PIN_FRONT_TRIG, PIN_FRONT_ECHO, "FRONT");
    sideReading  = readUltrasonicSensor(PIN_SIDE_TRIG, PIN_SIDE_ECHO, "SIDE");

    updateDeviceHealth(frontReading, sideReading, healthState);
    hazardState = evaluateSystemHazard(frontReading, sideReading, healthState);
  }

  // 2. NON-BLOCKING ACTUATOR FEEDBACK STATE MACHINE (Runs every cycle)
  updateFeedbackActuators(now, hazardState, healthState);

  // 3. NON-BLOCKING WI-FI SUPERVISION
  maintainWiFiNonBlocking(now, healthState);

  // 4. TELEMETRY DISPATCH LOOP (Every 2500 ms or on hazard level escalation)
  bool hazardChanged = (hazardState.overall != lastLoggedHazard);
  if ((now - lastTelemetryMs >= TELEMETRY_INTERVAL_MS) || hazardChanged) {
    lastTelemetryMs = now;
    lastLoggedHazard = hazardState.overall;
    dispatchTelemetryIfConnected(frontReading, sideReading, hazardState, healthState);
  }

  // 5. SERIAL DIAGNOSTIC MONITOR (Every 1000 ms)
  if (now - lastSerialLogMs >= 1000) {
    lastSerialLogMs = now;
    printSerialDiagnostics(frontReading, sideReading, hazardState, healthState);
  }
}`,

    'config.h': `/**
 * ============================================================================
 * SMART BLIND STICK — HARDWARE & THRESHOLD CONFIGURATION (firmware/config.h)
 * ============================================================================
 */
#ifndef SBS_CONFIG_H
#define SBS_CONFIG_H

// 1. Device Identity
#define DEVICE_ID               "blindstick-esp32-01"
#define DEVICE_NAME             "Smart Blind Stick Prototype #1"
#define FIRMWARE_VERSION        "1.0.0"

// 2. GPIO Pin Mapping (Spec §21 & Proposal §3.9)
// CRITICAL SAFETY NOTE:
// HC-SR04 Echo outputs 5V logic. Connect Front Echo (GPIO 4) and Side Echo (GPIO 16)
// through a 1kOhm / 2kOhm Voltage Divider (5V -> 3.33V) or Logic Level Shifter!
#define PIN_FRONT_TRIG          5
#define PIN_FRONT_ECHO          4
#define PIN_SIDE_TRIG           15
#define PIN_SIDE_ECHO           16
#define PIN_BUZZER              17
#define PIN_VIBRATION_MOTOR     18   // Drive via NPN transistor / MOSFET + flyback diode
#define PIN_STATUS_LED          19

// 3. Ultrasonic Sensor Limits & Pulse Timeout
#define HC_SR04_TIMEOUT_US      25000UL  // 25 ms (~430 cm max range), prevents loop freeze
#define MIN_VALID_DISTANCE_CM   1.0f
#define MAX_VALID_DISTANCE_CM   400.0f
#define STUCK_READING_LIMIT     25       // Consecutive identical noisy readings threshold

// 4. Hazard Distance Thresholds (cm)
#define THRESHOLD_DANGER_CM     50.0f    // 1 - 50 cm   -> DANGER
#define THRESHOLD_WARNING_CM    150.0f   // 51 - 150 cm -> WARNING
                                         // > 150 cm    -> SAFE

// 5. Non-Blocking Loop Intervals (ms)
#define SENSOR_POLL_INTERVAL_MS 100UL
#define TELEMETRY_INTERVAL_MS   2500UL
#define WIFI_RETRY_INTERVAL_MS  10000UL
#define HTTP_TIMEOUT_MS         1500UL

// 6. Wi-Fi & Supabase REST Configuration
// Replace placeholders below before flashing to physical ESP32 (Never commit service_role keys!)
#define WIFI_SSID               "YOUR_WIFI_SSID"
#define WIFI_PASSWORD           "YOUR_WIFI_PASSWORD"
#define SUPABASE_URL            "https://YOUR_PROJECT_ID.supabase.co"
#define SUPABASE_ANON_KEY       "YOUR_SUPABASE_PUBLIC_ANON_KEY"

#endif // SBS_CONFIG_H`,

    'sensor_manager.h': `/**
 * ============================================================================
 * SMART BLIND STICK — ULTRASONIC SENSOR ACQUISITION & VALIDATION
 * (firmware/sensor_manager.h)
 * ============================================================================
 */
#ifndef SBS_SENSOR_MANAGER_H
#define SBS_SENSOR_MANAGER_H

#include <Arduino.h>
#include "config.h"

enum SensorStatus {
  SENSOR_OK = 0,
  SENSOR_TIMEOUT,
  SENSOR_OUT_OF_RANGE,
  SENSOR_STUCK
};

struct SensorReading {
  const char* zone;
  float distanceCm;
  bool isValid;
  SensorStatus status;
};

inline void initSensors() {
  pinMode(PIN_FRONT_TRIG, OUTPUT);
  pinMode(PIN_FRONT_ECHO, INPUT);
  pinMode(PIN_SIDE_TRIG, OUTPUT);
  pinMode(PIN_SIDE_ECHO, INPUT);

  digitalWrite(PIN_FRONT_TRIG, LOW);
  digitalWrite(PIN_SIDE_TRIG, LOW);
}

/**
 * Measure distance in cm with timeout protection and validation.
 * Never interprets duration == 0 (timeout) as 0 cm or SAFE!
 */
inline SensorReading readUltrasonicSensor(uint8_t trigPin, uint8_t echoPin, const char* zoneName) {
  SensorReading result;
  result.zone = zoneName;
  result.distanceCm = -1.0f;
  result.isValid = false;

  // Send 10 us Trigger Pulse
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  // Measure Echo pulse width with strict timeout (25,000 us)
  unsigned long durationUs = pulseIn(echoPin, HIGH, HC_SR04_TIMEOUT_US);

  if (durationUs == 0) {
    // Timeout occurred: Echo never returned or sensor disconnected
    result.status = SENSOR_TIMEOUT;
    return result;
  }

  // Convert microseconds to centimeters: distance = (duration * 0.0343) / 2
  float cm = (durationUs * 0.0343f) / 2.0f;

  if (isnan(cm) || cm < MIN_VALID_DISTANCE_CM || cm > MAX_VALID_DISTANCE_CM) {
    result.status = SENSOR_OUT_OF_RANGE;
    return result;
  }

  result.distanceCm = cm;
  result.isValid = true;
  result.status = SENSOR_OK;
  return result;
}

inline const char* sensorStatusToString(SensorStatus st) {
  switch (st) {
    case SENSOR_OK:           return "OK";
    case SENSOR_TIMEOUT:      return "TIMEOUT";
    case SENSOR_OUT_OF_RANGE: return "INVALID_READING";
    case SENSOR_STUCK:        return "STUCK";
    default:                  return "ERROR";
  }
}

#endif // SBS_SENSOR_MANAGER_H`,

    'hazard_manager.h': `/**
 * ============================================================================
 * SMART BLIND STICK — MULTI-SENSOR HAZARD CLASSIFICATION
 * (firmware/hazard_manager.h)
 * ============================================================================
 */
#ifndef SBS_HAZARD_MANAGER_H
#define SBS_HAZARD_MANAGER_H

#include "config.h"
#include "sensor_manager.h"
#include "health_manager.h"

enum HazardLevel {
  HAZARD_SAFE = 0,
  HAZARD_WARNING,
  HAZARD_DANGER,
  HAZARD_DEGRADED,
  HAZARD_SENSOR_ERROR
};

struct SystemHazardState {
  HazardLevel frontHazard;
  HazardLevel sideHazard;
  HazardLevel overall;
  bool isDegraded;
};

inline HazardLevel classifySingleDistance(const SensorReading& r) {
  if (!r.isValid) return HAZARD_SENSOR_ERROR;
  if (r.distanceCm <= THRESHOLD_DANGER_CM)  return HAZARD_DANGER;
  if (r.distanceCm <= THRESHOLD_WARNING_CM) return HAZARD_WARNING;
  return HAZARD_SAFE;
}

inline SystemHazardState evaluateSystemHazard(
    const SensorReading& front,
    const SensorReading& side,
    const DeviceHealthState& health) {

  SystemHazardState state;
  state.frontHazard = classifySingleDistance(front);
  state.sideHazard  = classifySingleDistance(side);
  state.isDegraded  = !health.frontHealthy || !health.sideHealthy;

  // Case 1: Both sensors failed -> CRITICAL SENSOR ERROR (Never SAFE!)
  if (!front.isValid && !side.isValid) {
    state.overall = HAZARD_SENSOR_ERROR;
    return state;
  }

  // Case 2: One sensor failed -> Healthy sensor still protects its zone, but never report SAFE overall
  if (!front.isValid || !side.isValid) {
    HazardLevel activeLevel = front.isValid ? state.frontHazard : state.sideHazard;
    if (activeLevel == HAZARD_DANGER) {
      state.overall = HAZARD_DANGER;
    } else if (activeLevel == HAZARD_WARNING) {
      state.overall = HAZARD_WARNING;
    } else {
      state.overall = HAZARD_DEGRADED;
    }
    return state;
  }

  // Case 3: Both sensors healthy -> Priority: DANGER > WARNING > SAFE
  if (state.frontHazard == HAZARD_DANGER || state.sideHazard == HAZARD_DANGER) {
    state.overall = HAZARD_DANGER;
  } else if (state.frontHazard == HAZARD_WARNING || state.sideHazard == HAZARD_WARNING) {
    state.overall = HAZARD_WARNING;
  } else {
    state.overall = HAZARD_SAFE;
  }

  return state;
}

inline const char* hazardToString(HazardLevel h) {
  switch (h) {
    case HAZARD_SAFE:         return "SAFE";
    case HAZARD_WARNING:      return "WARNING";
    case HAZARD_DANGER:       return "DANGER";
    case HAZARD_DEGRADED:     return "DEGRADED";
    case HAZARD_SENSOR_ERROR: return "SENSOR ERROR";
    default:                  return "UNKNOWN";
  }
}

#endif // SBS_HAZARD_MANAGER_H`,

    'feedback_manager.h': `/**
 * ============================================================================
 * SMART BLIND STICK — NON-BLOCKING BUZZER & HAPTIC FEEDBACK CONTROLLER
 * (firmware/feedback_manager.h)
 * ============================================================================
 */
#ifndef SBS_FEEDBACK_MANAGER_H
#define SBS_FEEDBACK_MANAGER_H

#include <Arduino.h>
#include "config.h"
#include "hazard_manager.h"

static unsigned long lastToggleMs = 0;
static bool pulseHigh = false;

inline void initFeedbackActuators() {
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_VIBRATION_MOTOR, OUTPUT);
  pinMode(PIN_STATUS_LED, OUTPUT);

  digitalWrite(PIN_BUZZER, LOW);
  digitalWrite(PIN_VIBRATION_MOTOR, LOW);
  digitalWrite(PIN_STATUS_LED, LOW);
}

inline void updateFeedbackActuators(
    unsigned long nowMs,
    const SystemHazardState& hazard,
    DeviceHealthState& health) {

  if (hazard.overall == HAZARD_SAFE) {
    pulseHigh = false;
    digitalWrite(PIN_BUZZER, LOW);
    digitalWrite(PIN_VIBRATION_MOTOR, LOW);
    digitalWrite(PIN_STATUS_LED, HIGH); // Solid LED indicates system powered & safe
    health.buzzerActive = false;
    health.hapticActive = false;
    return;
  }

  unsigned long onDurationMs  = 100;
  unsigned long offDurationMs = 600;

  if (hazard.overall == HAZARD_DANGER) {
    // Fast intense alert for immediate danger (1-50 cm)
    onDurationMs  = 90;
    offDurationMs = 130;
  } else if (hazard.overall == HAZARD_WARNING) {
    // Slow periodic alert for caution zone (51-150 cm)
    onDurationMs  = 110;
    offDurationMs = 620;
  } else {
    // Distinct diagnostic pattern for DEGRADED / SENSOR ERROR
    onDurationMs  = 180;
    offDurationMs = 450;
  }

  unsigned long elapsed = nowMs - lastToggleMs;
  if (pulseHigh && elapsed >= onDurationMs) {
    pulseHigh = false;
    lastToggleMs = nowMs;
  } else if (!pulseHigh && elapsed >= offDurationMs) {
    pulseHigh = true;
    lastToggleMs = nowMs;
  }

  digitalWrite(PIN_BUZZER, pulseHigh ? HIGH : LOW);
  digitalWrite(PIN_VIBRATION_MOTOR, pulseHigh ? HIGH : LOW);
  digitalWrite(PIN_STATUS_LED, pulseHigh ? HIGH : LOW);

  health.buzzerActive = true;
  health.hapticActive = true;
}

#endif // SBS_FEEDBACK_MANAGER_H`,

    'health_manager.h': `/**
 * ============================================================================
 * SMART BLIND STICK — DEVICE HEALTH & RECOVERY TRACKER
 * (firmware/health_manager.h)
 * ============================================================================
 */
#ifndef SBS_HEALTH_MANAGER_H
#define SBS_HEALTH_MANAGER_H

#include "sensor_manager.h"

struct DeviceHealthState {
  bool frontHealthy = true;
  bool sideHealthy  = true;
  bool buzzerActive = false;
  bool hapticActive = false;
  bool wifiConnected = false;
  bool backendReachable = false;
  uint32_t frontErrorCount = 0;
  uint32_t sideErrorCount  = 0;
};

inline void updateDeviceHealth(
    const SensorReading& front,
    const SensorReading& side,
    DeviceHealthState& health) {

  if (front.isValid) {
    health.frontHealthy = true;
    health.frontErrorCount = 0;
  } else {
    health.frontErrorCount++;
    health.frontHealthy = false;
  }

  if (side.isValid) {
    health.sideHealthy = true;
    health.sideErrorCount = 0;
  } else {
    health.sideErrorCount++;
    health.sideHealthy = false;
  }
}

#endif // SBS_HEALTH_MANAGER_H`,

    'telemetry_manager.h': `/**
 * ============================================================================
 * SMART BLIND STICK — NON-BLOCKING WI-FI & SUPABASE TELEMETRY DISPATCHER
 * (firmware/telemetry_manager.h)
 * ============================================================================
 */
#ifndef SBS_TELEMETRY_MANAGER_H
#define SBS_TELEMETRY_MANAGER_H

#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include "config.h"
#include "sensor_manager.h"
#include "hazard_manager.h"
#include "health_manager.h"

static unsigned long lastWifiRetryMs = 0;

inline void initWiFiNonBlocking() {
  WiFi.mode(WIFI_STA);
  if (String(WIFI_SSID) != "YOUR_WIFI_SSID") {
    Serial.printf("[WIFI] Connecting non-blocking to SSID: %s\\n", WIFI_SSID);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  } else {
    Serial.println(F("[WIFI] Default SSID placeholder detected; running in local standalone edge mode."));
  }
}

inline void maintainWiFiNonBlocking(unsigned long nowMs, DeviceHealthState& health) {
  health.wifiConnected = (WiFi.status() == WL_CONNECTED);
  if (!health.wifiConnected && String(WIFI_SSID) != "YOUR_WIFI_SSID") {
    if (nowMs - lastWifiRetryMs >= WIFI_RETRY_INTERVAL_MS) {
      lastWifiRetryMs = nowMs;
      Serial.println(F("[WIFI] Reconnection attempt triggered (non-blocking)..."));
      WiFi.disconnect();
      WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    }
  }
}

inline String serializeTelemetryJson(
    const SensorReading& front,
    const SensorReading& side,
    const SystemHazardState& hazard,
    const DeviceHealthState& health) {

  String frontDistStr = front.isValid ? String(front.distanceCm, 1) : "null";
  String sideDistStr  = side.isValid  ? String(side.distanceCm, 1)  : "null";

  String json = "{";
  json += "\\"device_id\\":\\"" + String(DEVICE_ID) + "\\",";
  json += "\\"front_distance\\":" + frontDistStr + ",";
  json += "\\"side_distance\\":" + sideDistStr + ",";
  json += "\\"front_sensor_status\\":\\"" + String(sensorStatusToString(front.status)) + "\\",";
  json += "\\"side_sensor_status\\":\\"" + String(sensorStatusToString(side.status)) + "\\",";
  json += "\\"overall_hazard\\":\\"" + String(hazardToString(hazard.overall)) + "\\",";
  json += "\\"buzzer_status\\":\\"" + String(health.buzzerActive ? "ACTIVE" : "STANDBY") + "\\",";
  json += "\\"haptic_status\\":\\"" + String(health.hapticActive ? "ACTIVE" : "STANDBY") + "\\",";
  json += "\\"wifi_status\\":\\"" + String(health.wifiConnected ? "CONNECTED" : "DISCONNECTED") + "\\",";
  json += "\\"uptime_seconds\\":" + String(millis() / 1000UL) + ",";
  json += "\\"battery_voltage\\":null,";
  json += "\\"battery_percentage\\":null,";
  json += "\\"firmware_version\\":\\"" + String(FIRMWARE_VERSION) + "\\"";
  json += "}";
  return json;
}

inline void dispatchTelemetryIfConnected(
    const SensorReading& front,
    const SensorReading& side,
    const SystemHazardState& hazard,
    DeviceHealthState& health) {

  if (!health.wifiConnected || String(SUPABASE_URL).indexOf("YOUR_PROJECT_ID") != -1) {
    health.backendReachable = false;
    return;
  }

  HTTPClient http;
  String url = String(SUPABASE_URL) + "/rest/v1/device_telemetry";
  http.begin(url);
  http.setTimeout(HTTP_TIMEOUT_MS);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("apikey", SUPABASE_ANON_KEY);
  http.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON_KEY);
  http.addHeader("Prefer", "return=minimal");

  String payload = serializeTelemetryJson(front, side, hazard, health);
  int httpCode = http.POST(payload);
  health.backendReachable = (httpCode >= 200 && httpCode < 300);
  http.end();
}

inline void printSerialDiagnostics(
    const SensorReading& front,
    const SensorReading& side,
    const SystemHazardState& hazard,
    const DeviceHealthState& health) {

  Serial.printf("[EDGE] Front: %s | Side: %s | Hazard: %s | Buzzer: %s | Wi-Fi: %s | Uptime: %lus\\n",
                front.isValid ? (String(front.distanceCm, 0) + "cm").c_str() : "ERR/NULL",
                side.isValid  ? (String(side.distanceCm, 0) + "cm").c_str()  : "ERR/NULL",
                hazardToString(hazard.overall),
                health.buzzerActive ? "ACTIVE" : "OFF",
                health.wifiConnected ? "ONLINE" : "OFFLINE",
                millis() / 1000UL);
}

#endif // SBS_TELEMETRY_MANAGER_H`,

    'supabase_schema.sql': `-- ============================================================================
-- SMART BLIND STICK — SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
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
  FOR INSERT WITH CHECK (device_id = 'blindstick-esp32-01');`
  };

  window.SBS.FirmwareSources = FirmwareSources;
})();
