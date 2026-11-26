/**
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

#endif // SBS_HEALTH_MANAGER_H
