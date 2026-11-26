/**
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

  Serial.printf("[SELF-TEST] Front HC-SR04 (GPIO %d/%d): %s (%.1f cm)\n",
                PIN_FRONT_TRIG, PIN_FRONT_ECHO,
                frontReading.isValid ? "HEALTHY" : "ERROR/TIMEOUT",
                frontReading.distanceCm);
  Serial.printf("[SELF-TEST] Side  HC-SR04 (GPIO %d/%d): %s (%.1f cm)\n",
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
}
