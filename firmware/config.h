/**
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

#endif // SBS_CONFIG_H
