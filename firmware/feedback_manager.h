/**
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

#endif // SBS_FEEDBACK_MANAGER_H
