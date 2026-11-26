# Setup & Execution Guide — Smart Blind Stick

## 1. Running the Web Monitoring & Simulator Application

Because the frontend is built with pure HTML5, CSS3, and modular Vanilla JavaScript without build dependencies, you can run it in two ways:

### Option A: Using a Local HTTP Server / VS Code Live Server (Recommended)
1. Open the workspace folder `Smart Blind Stick` in **VS Code**.
2. Right-click `index.html` and select **"Open with Live Server"**, OR run any local static server in the terminal:
   ```powershell
   python -m http.server 8080
   ```
3. Open `http://localhost:8080` in Chrome, Edge, or Firefox.

### Option B: Direct File Execution
- Double-click `index.html` in Windows Explorer. All scripts use the `window.SBS` namespace pattern so every interactive feature (Simulator, Web Audio API, Fault Injection, 15 Test Scenarios, Telemetry Charts, and Firmware Viewer) works even on the `file://` protocol.

---

## 2. Flashing the ESP32 Firmware (Arduino IDE)

1. Install **Arduino IDE 2.x**.
2. In **File → Preferences → Additional Boards Manager URLs**, add:
   ```text
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
3. Open **Boards Manager**, install **esp32 by Espressif Systems**, and select board **"DOIT ESP32 DEVKIT V1"**.
4. Open `firmware/smart_blind_stick.ino` in Arduino IDE (all `.h` header files in `firmware/` will open as tabs automatically).
5. Edit `firmware/config.h` to set your Wi-Fi and Supabase credentials:
   ```cpp
   #define WIFI_SSID          "Your_WiFi_Name"
   #define WIFI_PASSWORD      "Your_WiFi_Password"
   #define SUPABASE_URL       "https://your-project.supabase.co"
   #define SUPABASE_ANON_KEY  "your-public-anon-key"
   ```
6. Verify your physical wiring against `docs/gpio_mapping.md` (ensure the **1kΩ / 2kΩ voltage divider** is installed on both HC-SR04 Echo pins GPIO 4 and GPIO 16!).
7. Click **Upload** and open **Serial Monitor** at `115200 baud`.

---

## 3. Running the Wokwi Hardware Simulation

1. Use the Wokwi project files in `firmware/` (`smart_blind_stick.ino`, header files, and `diagram.json`).
2. Or visit the reference Wokwi ESP32 simulation and paste the contents of `firmware/smart_blind_stick.ino` and `firmware/diagram.json`.
3. Click each HC-SR04 sensor in Wokwi while the simulation is running to adjust the obstacle distance slider and observe the Serial Monitor output, Buzzer tone, and LED indicators.

---

## 4. Configuring Supabase Cloud Backend for Live Mode

1. Create a free project at [https://supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard, paste the contents of `firmware/supabase_schema.sql`, and click **Run**.
3. Copy your **Project URL** and **`anon` `public` API key** from **Project Settings → API**.
4. Open the Smart Blind Stick website, navigate to **3. Monitoring Perangkat**, paste the Project URL and Anon Key, and click **Simpan Konfigurasi**.
5. Switch the top header toggle to **LIVE DEVICE MODE** to monitor real incoming telemetry from your ESP32.
