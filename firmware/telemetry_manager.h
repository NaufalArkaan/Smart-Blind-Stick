/**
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
    Serial.printf("[WIFI] Connecting non-blocking to SSID: %s\n", WIFI_SSID);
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
  json += "\"device_id\":\"" + String(DEVICE_ID) + "\",";
  json += "\"front_distance\":" + frontDistStr + ",";
  json += "\"side_distance\":" + sideDistStr + ",";
  json += "\"front_sensor_status\":\"" + String(sensorStatusToString(front.status)) + "\",";
  json += "\"side_sensor_status\":\"" + String(sensorStatusToString(side.status)) + "\",";
  json += "\"overall_hazard\":\"" + String(hazardToString(hazard.overall)) + "\",";
  json += "\"buzzer_status\":\"" + String(health.buzzerActive ? "ACTIVE" : "STANDBY") + "\",";
  json += "\"haptic_status\":\"" + String(health.hapticActive ? "ACTIVE" : "STANDBY") + "\",";
  json += "\"wifi_status\":\"" + String(health.wifiConnected ? "CONNECTED" : "DISCONNECTED") + "\",";
  json += "\"uptime_seconds\":" + String(millis() / 1000UL) + ",";
  json += "\"battery_voltage\":null,";
  json += "\"battery_percentage\":null,";
  json += "\"firmware_version\":\"" + String(FIRMWARE_VERSION) + "\"";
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

  Serial.printf("[EDGE] Front: %s | Side: %s | Hazard: %s | Buzzer: %s | Wi-Fi: %s | Uptime: %lus\n",
                front.isValid ? (String(front.distanceCm, 0) + "cm").c_str() : "ERR/NULL",
                side.isValid  ? (String(side.distanceCm, 0) + "cm").c_str()  : "ERR/NULL",
                hazardToString(hazard.overall),
                health.buzzerActive ? "ACTIVE" : "OFF",
                health.wifiConnected ? "ONLINE" : "OFFLINE",
                millis() / 1000UL);
}

#endif // SBS_TELEMETRY_MANAGER_H
