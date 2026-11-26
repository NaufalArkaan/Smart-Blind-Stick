/**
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

#endif // SBS_HAZARD_MANAGER_H
