# GPIO Pin Mapping Reference — Smart Blind Stick

## 1. ESP32 30P DOIT Pin Assignment Table

This mapping follows `Dokumen Spesifikasi Project.md` (§21) and `Proposal.md` (§3.9):

| Component | Pin Function | ESP32 GPIO | Direction | Logic Level | Electrical Protection / Notes |
|---|---|---:|---|---|---|
| **Front HC-SR04** | Trigger (`FRONT_TRIG`) | **GPIO 5** | `OUTPUT` | 3.3V (accepted by HC-SR04 as HIGH) | 10 µs trigger pulse |
| **Front HC-SR04** | Echo (`FRONT_ECHO`) | **GPIO 4** | `INPUT` | 5V → **3.3V** | **Requires 1kΩ / 2kΩ voltage divider** or level shifter |
| **Side HC-SR04** | Trigger (`SIDE_TRIG`) | **GPIO 15** | `OUTPUT` | 3.3V | Safe boot strapping pin when used as output |
| **Side HC-SR04** | Echo (`SIDE_ECHO`) | **GPIO 16** | `INPUT` | 5V → **3.3V** | **Requires 1kΩ / 2kΩ voltage divider** (UART2 RX pin) |
| **Buzzer** | Control (`BUZZER_PIN`) | **GPIO 17** | `OUTPUT` | 3.3V PWM / Digital | Use transistor if buzzer current > 20 mA |
| **Vibration Motor** | Control (`VIBRATION_PIN`) | **GPIO 18** | `OUTPUT` | 3.3V Digital/PWM | **Requires NPN transistor / MOSFET driver + flyback diode** |
| **Status LED** | Indicator (`LED_PIN`) | **GPIO 19** | `OUTPUT` | 3.3V Digital | Connect in series with 220Ω–330Ω current-limiting resistor |

---

## 2. Power & Ground Connections

| Rail / Pin | Connected To | Notes |
|---|---|---|
| **ESP32 `VIN` (5V)** | Front HC-SR04 `VCC`, Side HC-SR04 `VCC` | HC-SR04 requires 5V supply for reliable ultrasonic emission |
| **ESP32 `3V3`** | Logic Level Shifter `LV` (if used) | Regulated 3.3V rail |
| **ESP32 `GND`** | Front HC-SR04 `GND`, Side HC-SR04 `GND`, Buzzer `GND`, Motor Driver Emitter, LED Cathode, Voltage Divider `R2` Ground | **All grounds must share a common reference** |

---

## 3. Why These Pins Were Selected
- **GPIO 5, 4, 15, 16, 17, 18, 19** are all located on the right-hand header of the standard 30-pin DOIT ESP32 DevKit v1 board, making breadboard and expansion board wiring clean and compact.
- None of these pins conflict with the internal SPI Flash (GPIO 6–11).
- None of these pins use ADC2 channels that conflict with Wi-Fi operation, because ultrasonic pulse timing uses digital I/O (`pulseIn` / hardware timer) rather than analog ADC reads.
