# Hardware Configuration & Safety Guide — Smart Blind Stick

## 1. Bill of Materials (BOM)

| No | Component | Qty | Specification / Role | Status in Prototype |
|---:|---|---:|---|---|
| 1 | ESP32 30P DOIT | 1 | Dual-core Xtensa 32-bit LX6, Wi-Fi + BLE, 3.3V logic | Core Microcontroller |
| 2 | ESP32-DevKitC Expansion Board | 1 | Screw/header breakout for reliable jumper connections | Base Board |
| 3 | HC-SR04 Ultrasonic Sensor | 2 | Front & Side distance measurement (2 cm – 400 cm, 5V VCC) | Primary Sensors |
| 4 | Piezo Buzzer | 1 | 3.3V–5V Audio feedback actuator | Primary Feedback |
| 5 | Mini Coin/Cylinder Vibration Motor | 1 | 3V DC Haptic feedback actuator (requires transistor driver) | Optional / Haptic |
| 6 | NPN Transistor (2N2222 / S8050) + 1N4007 Diode + 1kΩ Resistor | 1 set | Low-side driver & flyback protection for vibration motor | Safety Driver |
| 7 | Resistors for Voltage Divider (1kΩ & 2kΩ) | 2 sets | Steps down 5V HC-SR04 `ECHO` to 3.3V for ESP32 GPIO | GPIO Protection |
| 8 | Status LED + 220Ω Resistor | 1 | Visual hazard/diagnostic indicator on GPIO 19 | Optional Indicator |
| 9 | Breadboard & Jumper Wires | 1 set | Prototyping interconnections | Interconnect |
| 10 | Power Supply / USB Power Bank | 1 | 5V via USB cable or VIN (no battery ADC circuit installed) | Power Source |

---

## 2. Electrical Safety Requirements

### 2.1 HC-SR04 5V Echo to 3.3V ESP32 GPIO Protection (CRITICAL)
The HC-SR04 sensor operates at **5V VCC** (supplied from the ESP32 `VIN` / `5V` rail). Consequently, its `ECHO` pin outputs a **5V logic HIGH** pulse.
Because ESP32 GPIO pins are **3.3V logic** and are not officially 5V-tolerant, connecting `ECHO` directly to GPIO 4 or GPIO 16 can degrade or damage the ESP32 I/O pad over time.

**Required Voltage Divider Circuit (apply to BOTH Front Echo and Side Echo):**

```
HC-SR04 ECHO (5V) ──┬── [ R1 = 1 kΩ ] ──┬──> To ESP32 GPIO (GPIO 4 or GPIO 16) [~3.33V]
                    │                   │
                    │              [ R2 = 2 kΩ ]
                    │                   │
                    ┴                   ┴──> To Common GND
```

Formula:
$$V_{\text{GPIO}} = V_{\text{ECHO}} \times \frac{R_2}{R_1 + R_2} = 5.0\text{ V} \times \frac{2\text{ k}\Omega}{1\text{ k}\Omega + 2\text{ k}\Omega} = 3.33\text{ V}$$

*(Alternatively, a bidirectional 4-channel logic level shifter such as BSS138 may be used).*

### 2.2 Vibration Motor Driver Circuit
A DC vibration motor typically draws **60 mA – 120 mA** during startup and operation, whereas an individual ESP32 GPIO pin has a maximum recommended source current of **20 mA – 40 mA** and produces inductive kickback spikes when switched off.

**Required Transistor Driver Circuit (GPIO 18):**

```
+3.3V / +5V Rail ──────┬───────────┐
                       │           │
                  [Motor (M)]  [1N4007 Flyback Diode] (Cathode to +V)
                       │           │
                       ┴─────┬─────┘
                             │ (Collector)
GPIO 18 ──[ 1 kΩ ]──> (Base) NPN Transistor (2N2222 / S8050)
                             │ (Emitter)
                            GND
```

### 2.3 Battery Measurement Disclaimer
The initial Smart Blind Stick prototype does **not** include an ADC voltage divider or fuel-gauge IC (such as MAX17043) connected to the battery rail. In compliance with project specifications (§13), both the firmware and monitoring dashboard explicitly report:
- `battery_voltage`: `null` (`NOT AVAILABLE`)
- `battery_percentage`: `null` (`NOT AVAILABLE`)

---

## 3. Physical Sensor Placement Guidelines
1. **Front HC-SR04**: Mounted on the upper straight section of the stick, angled slightly downward/forward along the walking path to detect waist-to-knee level obstacles ahead (15° acoustic cone).
2. **Side HC-SR04**: Mounted at a 45°–60° lateral angle to detect protruding side obstacles (door frames, parked vehicles, corridor walls, bollards).
3. **Ergonomics**: Keep the ESP32 and battery enclosure near the handle grip to minimize rotational inertia (swing weight) at the tip of the cane.
