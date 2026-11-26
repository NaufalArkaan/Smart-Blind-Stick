# System & Software Architecture — Smart Blind Stick

## 1. Document Audit & Requirement Extraction (Phase 0)

### 1.1 Inspected Source Documents
1. `docs/dokumen-spesifikasi/Dokumen Spesifikasi Project.md` (1,201 lines — Primary technical specification)
2. `docs/proposal/Proposal.md` (827 lines — Academic project proposal)
3. `docs/proposal/Proposal Smart Blind Stick.pdf` (21 pages — Formatted PDF proposal)

### 1.2 Core Requirements Checklist
| ID | Category | Requirement Summary | Source |
|---|---|---|---|
| REQ-01 | Hardware | ESP32 30P DOIT + Expansion Board, 2x HC-SR04 (Front & Side), Buzzer, optional Vibration Motor, optional Status LED | Spec §3, §21; Proposal §4.1 |
| REQ-02 | GPIO Mapping | Front TRIG: GPIO 5, Front ECHO: GPIO 4, Side TRIG: GPIO 15, Side ECHO: GPIO 16, Buzzer: GPIO 17, Vibration Motor: GPIO 18, Status LED: GPIO 19 | Spec §21; Proposal §3.9 |
| REQ-03 | Hardware Safety | 5V HC-SR04 Echo signal must be stepped down to 3.3V via voltage divider or logic level shifter; Vibration motor must use transistor/MOSFET driver | Spec §21; Proposal §2.5, §3.9 |
| REQ-04 | Hazard Thresholds | Configurable thresholds defaulting to: `SAFE` (> 150 cm), `WARNING` (51–150 cm), `DANGER` (1–50 cm), `INVALID` (timeout, out-of-range, NaN, stuck) | Spec §9; Proposal §3.10 |
| REQ-05 | Multi-Sensor Priority | Priority: `DANGER > WARNING > SAFE`. Single sensor failure triggers `DEGRADED` mode while keeping healthy sensor active. Both failing triggers `SENSOR ERROR`. Never treat failed sensor as `SAFE`. | Spec §9, §12; Proposal §3.11 |
| REQ-06 | Local Edge Safety | All sensor polling, validation, hazard classification, and audio/haptic feedback execute locally on ESP32 without blocking on Wi-Fi or backend availability | Spec §2, §15, §18, §22; Proposal §2.9 |
| REQ-07 | Feedback Patterns | Distinct patterns for `SAFE` (OFF), `WARNING` (slow pulse/beep), `DANGER` (fast pulse/beep), and `SENSOR ERROR` (diagnostic pattern) across Buzzer and Haptic | Spec §10, §11; Proposal §4.2 |
| REQ-08 | Web Architecture | Pure HTML5, CSS3, Vanilla JS (no React/Vue/Angular). Runnable directly via `index.html` or VS Code Live Server | Spec §3 |
| REQ-09 | Visual Theme | Dark Navy (`#0B1220`), Panel (`#111C2E`), Secondary (`#17243A`), Cyan (`#38BDF8`), Green (`#22C55E`), Amber (`#F59E0B`), Red (`#EF4444`), Text (`#F8FAFC`), Muted (`#94A3B8`). Accessible text + icon labels on all statuses | Spec §5 |
| REQ-10 | 8 Navigation Views | 1. Dashboard, 2. Simulator, 3. Monitoring Perangkat, 4. Diagnostik, 5. Riwayat, 6. Arsitektur Sistem, 7. Firmware, 8. Dokumentasi | Spec §6 |
| REQ-11 | Interactive Simulator | SVG Smart Blind Stick visualization, Front & Side detection zones, movable obstacles, 2–400 cm sliders, numeric inputs, 7 distance presets (`Clear Path`, `200`, `150`, `100`, `50`, `25`, `10` cm), Web Audio API buzzer, haptic visual simulation with disclaimer | Spec §7, §8, §10, §11 |
| REQ-12 | Fault Injection | Simulate front/side timeout, front/side disconnected, invalid reading, stuck reading, buzzer failure, haptic failure, Wi-Fi disconnect, backend disconnect, stale telemetry, ESP32 restart, and sensor recovery | Spec §12; Proposal §3.11 |
| REQ-13 | Dual Mode Separation | Strict separation between `SIMULATION MODE` (`SIMULATED`) and `LIVE DEVICE MODE` (`ESP32 LIVE`). Never disguise simulated data as live hardware telemetry. Battery reported as `NOT AVAILABLE` when circuit is absent | Spec §13, §14 |
| REQ-14 | Test Scenarios | 15 interactive test scenarios with dynamic logic-calculated `PASS` / `FAIL` status verification | Spec §25; Proposal §4.4, §4.5 |
| REQ-15 | 7 Visual Diagrams | SVG/HTML/CSS diagrams for Hardware, IoT, System Flow, Front Zone, Side Zone, Device Monitoring, and Data Flow | Spec §26 |

### 1.3 Technical Decisions & Conflict Resolution
1. **Telemetry Payload Compatibility**:
   - `Dokumen Spesifikasi Project.md` (§15–16) defines a flat snake_case schema matching the `device_telemetry` PostgreSQL table in Supabase (`front_distance`, `side_distance`, `front_sensor_status`, `overall_hazard`, etc.).
   - The Master Prompt (§12) illustrates a nested JSON payload (`sensors.front.distance_cm`, `overall_status`, `feedback.buzzer`, etc.).
   - **Resolution**: The telemetry engine and firmware support **both** formats. The web Telemetry Inspector allows toggling between the **Supabase Flat Schema** and the **Nested IoT Telemetry Schema**, and the incoming telemetry parser normalizes either payload automatically.
2. **Zero-Build Execution (`file://` and HTTP Server Compatibility)**:
   - To ensure the application works both when double-clicking `index.html` (`file://` protocol) and via VS Code Live Server (`http://`), JavaScript modules are organized in dedicated files under `js/` using an isolated `window.SBS` namespace pattern rather than ES module imports that trigger browser CORS blocks on `file://`.

---

## 2. Four-Layer System Architecture (Phase 1)

```
+-----------------------------------------------------------------------------+
| LAYER 4: WEB MONITORING SOFTWARE (HTML5 / CSS3 / Vanilla JS)                |
|  - Dashboard, Interactive Simulator, Live Device Monitoring, Diagnostics    |
|  - Fault Injection, 15 Automated Test Scenarios, Event & Telemetry History  |
+-----------------------------------------------------------------------------+
                                      ^
                                      | HTTPS REST / Supabase Realtime
+-----------------------------------------------------------------------------+
| LAYER 3: IOT COMMUNICATION & CLOUD BACKEND (Wi-Fi / Supabase PostgreSQL)    |
|  - Tables: devices, device_telemetry, device_events (with RLS policies)     |
|  - Non-blocking telemetry dispatch, freshness tracking, stale detection     |
+-----------------------------------------------------------------------------+
                                      ^
                                      | Non-blocking HTTP POST (every 2.5s)
+-----------------------------------------------------------------------------+
| LAYER 2: EDGE PROCESSING (ESP32 Firmware - Non-Blocking State Machine)      |
|  - Ultrasonic pulse measurement with timeout (25,000 us)                    |
|  - Median/EMA validation filter, stuck-sensor detector, hazard classifier   |
|  - Independent local feedback loop (never blocked by Wi-Fi reconnect)       |
+-----------------------------------------------------------------------------+
                                      ^
                                      | GPIO Signals (3.3V Logic)
+-----------------------------------------------------------------------------+
| LAYER 1: HARDWARE PROTOTYPE                                                 |
|  - ESP32 30P DOIT + Expansion Board                                         |
|  - Front HC-SR04 (GPIO 5/4) & Side HC-SR04 (GPIO 15/16) + Voltage Dividers  |
|  - Active/Passive Buzzer (GPIO 17), Vibration Motor + Driver (GPIO 18), LED |
+-----------------------------------------------------------------------------+
```

---

## 3. State & Error Handling Model

### 3.1 Sensor Health & Status States
Each ultrasonic sensor (`front` and `side`) is evaluated through a deterministic pipeline:
1. **Fault Check**: Is the sensor disconnected, timed out (`duration == 0`), returning invalid/out-of-range values (`< 2 cm` or `> 400 cm` or `NaN`), or stuck on an identical noisy value?
   - If yes: `health = ERROR`, `status = INVALID`, `distance = null`.
2. **Threshold Classification** (when `health == HEALTHY`):
   - `1 cm <= distance <= dangerThreshold (50 cm)` → `status = DANGER`
   - `dangerThreshold < distance <= warningThreshold (150 cm)` → `status = WARNING`
   - `distance > warningThreshold (150 cm)` → `status = SAFE`

### 3.2 Overall System Hazard Priority Matrix
| Front Sensor | Side Sensor | Overall Hazard Status | System Mode | Coverage Note |
|---|---|---|---|---|
| `ERROR` | `ERROR` | `SENSOR ERROR` | `CRITICAL DEGRADED` | Both zones blind; diagnostic alert triggered |
| `DANGER` | Any (`SAFE`/`WARNING`/`ERROR`) | `DANGER` (or `DANGER + DEGRADED`) | `ACTIVE ALERT` | Immediate front obstacle hazard |
| Any | `DANGER` | `DANGER` (or `DANGER + DEGRADED`) | `ACTIVE ALERT` | Immediate side obstacle hazard |
| `ERROR` | `WARNING` | `WARNING` (System `DEGRADED`) | `DEGRADED` | Side warning active; front zone unmonitored |
| `WARNING` | `ERROR` | `WARNING` (System `DEGRADED`) | `DEGRADED` | Front warning active; side zone unmonitored |
| `ERROR` | `SAFE` | `DEGRADED` | `DEGRADED` | Never displays `SAFE` because front zone is blind |
| `SAFE` | `ERROR` | `DEGRADED` | `DEGRADED` | Never displays `SAFE` because side zone is blind |
| `WARNING` | `SAFE` / `WARNING` | `WARNING` | `NORMAL` | Caution zone obstacle detected |
| `SAFE` | `WARNING` | `WARNING` | `NORMAL` | Caution zone obstacle detected |
| `SAFE` | `SAFE` | `SAFE` | `NORMAL` | Both detection zones clear (> 150 cm) |
