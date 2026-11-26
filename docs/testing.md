# Testing & Evaluation Specification — Smart Blind Stick

## 1. 15 Official Test Scenarios (`Dokumen Spesifikasi Project.md` §25 & `Proposal.md` §4.4)

All 15 scenarios are executable interactively in the **Simulator Interaktif** view (`#simulator`) either individually or via the **"Jalankan & Verifikasi Semua 15 Skenario"** automated test runner button.

| ID | Scenario Name | Input State | Expected System State | Logic Assertion |
|---:|---|---|---|---|
| 1 | Jalur Terbuka (Clear Path) | Front: `260 cm`, Side: `250 cm`, Faults: `None` | Overall: `SAFE`, Front: `SAFE`, Side: `SAFE`, Buzzer: `OFF`, Haptic: `OFF` | `PASS` |
| 2 | Objek Mendekat dari Depan | Front: `100 cm`, Side: `240 cm`, Faults: `None` | Overall: `WARNING`, Source: `FRONT`, Buzzer: `SLOW_BEEP`, Haptic: `SLOW_PULSE` | `PASS` |
| 3 | Objek Sangat Dekat | Front: `25 cm`, Side: `220 cm`, Faults: `None` | Overall: `DANGER`, Source: `FRONT`, Buzzer: `FAST_BEEP`, Haptic: `FAST_PULSE` | `PASS` |
| 4 | Objek Depan & Samping Simultan | Front: `110 cm` (`WARNING`), Side: `35 cm` (`DANGER`) | Overall: `DANGER` (Priority rule), Front: `WARNING`, Side: `DANGER` | `PASS` |
| 5 | Objek Samping (Side Warning) | Front: `250 cm`, Side: `95 cm`, Faults: `None` | Overall: `WARNING`, Source: `SIDE`, Front: `SAFE`, Side: `WARNING` | `PASS` |
| 6 | Sensor Depan Error (Timeout) | Front: `Timeout`, Side: `220 cm` | Overall: `DEGRADED` (Never `SAFE`), Front: `ERROR`/`NULL`, Side: `SAFE` | `PASS` |
| 7 | Sensor Samping Error (Timeout) | Front: `120 cm`, Side: `Timeout` | Overall: `WARNING` (`DEGRADED` flag active), Front: `WARNING`, Side: `ERROR`/`NULL` | `PASS` |
| 8 | Kedua Sensor Error | Front: `Timeout`, Side: `Disconnected` | Overall: `SENSOR ERROR`, Feedback: `DIAGNOSTIC_BEEP` / `DIAGNOSTIC_PULSE` | `PASS` |
| 9 | Buzzer Failure | Front: `40 cm`, Side: `200 cm`, Fault: `buzzerFailure` | Overall: `DANGER`, Buzzer: `FAILED` (`inactive`), Haptic: `FAST_PULSE` (`active`) | `PASS` |
| 10 | Haptic Failure | Front: `90 cm`, Side: `200 cm`, Fault: `hapticFailure` | Overall: `WARNING`, Haptic: `FAILED` (`inactive`), Buzzer: `SLOW_BEEP` (`active`) | `PASS` |
| 11 | Wi-Fi Disconnected | Front: `30 cm`, Side: `180 cm`, Fault: `wifiDisconnected` | Local Hazard: `DANGER` & Local Feedback `ACTIVE`, Wi-Fi: `DISCONNECTED` | `PASS` |
| 12 | Backend Disconnected | Front: `115 cm`, Side: `210 cm`, Fault: `backendDisconnected` | Local Hazard: `WARNING` & Local Feedback `ACTIVE`, Backend: `UNAVAILABLE` | `PASS` |
| 13 | Device Restart & Self-Test | Trigger ESP32 Reboot | Uptime resets to `0`, Startup Self-Test runs, Sensors verified `HEALTHY` | `PASS` |
| 14 | Sensor Recovery | Clear sensor timeout fault (`Front: 140 cm`) | Front Sensor returns to `HEALTHY` (`WARNING`), Degraded Mode cleared | `PASS` |
| 15 | Internet & Telemetry Recovery | Clear Wi-Fi & Backend faults | Wi-Fi: `CONNECTED`, Backend: `CONNECTED`, Freshness: `FRESH` (`ONLINE`) | `PASS` |

---

## 2. Verification Checklists (Master Prompt §16)

### 2.1 Functional Tests
- [x] Dashboard loads with state-driven metrics
- [x] 8-tab navigation works with URL hash persistence
- [x] Simulation mode works independently without physical hardware
- [x] Front distance slider (2–400 cm), numeric input, and 7 presets work
- [x] Side distance slider (2–400 cm), numeric input, and 7 presets work
- [x] Configurable hazard classification thresholds (`WARNING` & `DANGER`) update all views
- [x] Buzzer visual wave & Web Audio API synthesizer update according to hazard state
- [x] Haptic visual vibration & pattern state update with required hardware disclaimer
- [x] Fault injection toggles update component health, overall hazard, and fallback logic
- [x] Fault recovery restores normal operation and records recovery events
- [x] Event history updates with deduplication, filtering, and JSON export
- [x] Telemetry SVG multi-series chart and tabular history update in real time
- [x] Simulation Reset restores default healthy state
- [x] Mode switching clearly separates `SIMULATION MODE (SIMULATED)` from `LIVE DEVICE MODE (ESP32 LIVE)`

### 2.2 Error Handling Tests
- [x] Front sensor timeout (`validCm = null`, status `INVALID`, overall `DEGRADED`)
- [x] Side sensor timeout (`validCm = null`, status `INVALID`, overall `DEGRADED`)
- [x] Invalid / out-of-range distance rejected by validator
- [x] Front sensor disconnected / failed
- [x] Side sensor disconnected / failed
- [x] Both sensors failed simultaneously (`SENSOR ERROR` + diagnostic alert pattern)
- [x] Buzzer failure with haptic fallback
- [x] Haptic failure with buzzer fallback
- [x] Wi-Fi disconnect (local edge detection & feedback continue uninterrupted)
- [x] Backend disconnect (local edge detection & feedback continue uninterrupted)
- [x] Stale telemetry detection (`> 15s` marked `STALE DATA / LAST KNOWN DATA`)
- [x] ESP32 device restart multi-stage sequence (`BOOTING` → `SELF_TEST` → `SENSOR_INIT` → `READY`)
- [x] Full system recovery
