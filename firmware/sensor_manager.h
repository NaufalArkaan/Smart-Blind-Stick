/**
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

#endif // SBS_SENSOR_MANAGER_H
