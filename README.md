# SMART BLIND STICK
**Intelligent Multi-Zone Obstacle Detection, Assistive Feedback & IoT Monitoring System Berbasis ESP32**

Proyek Mata Kuliah **Piranti Cerdas**  
Program Studi Informatika — Fakultas Teknik — Universitas Muhammadiyah Malang

---

## 1. Deskripsi & Tujuan Proyek

**Smart Blind Stick** adalah prototype alat bantu mobilitas berbasis mikrokontroler **ESP32 30P DOIT** yang dirancang untuk memberikan informasi tambahan (*early warning*) mengenai potensi hambatan di area **depan (Front Zone)** dan **samping (Side Zone)** bagi pengguna tunanetra dan *low vision*.

Sistem menggunakan dua sensor ultrasonik **HC-SR04** yang diproses secara lokal (*edge processing*) pada ESP32 untuk mengklasifikasikan tingkat potensi bahaya (`SAFE`, `WARNING`, `DANGER`, `DEGRADED`, `SENSOR ERROR`) dan mengaktifkan feedback adaptif melalui **Buzzer** serta **Motor Vibrasi (Haptic)**. Secara paralel, perangkat terintegrasi dengan **Web Monitoring System** berbasis IoT untuk memantau telemetry jarak, kesehatan komponen, status konektivitas, dan riwayat kejadian.

> **Prinsip Keselamatan Utama (Local Edge Safety):**  
> Seluruh pendeteksian hambatan, validasi sensor, dan pengendalian feedback buzzer/haptic dilakukan **100% secara lokal pada ESP32**. Apabila Wi-Fi atau backend cloud terputus, fungsi peringatan keselamatan tongkat tetap berjalan tanpa gangguan.

---

## 2. Fitur Utama

1. **Dashboard Monitoring Terpadu (`#dashboard`)**: Ringkasan status bahaya utama, jarak sensor Front & Side, status Buzzer & Haptic, konektivitas Wi-Fi/Backend, *data freshness*, uptime, grafik tren jarak, dan ringkasan event.
2. **Interactive Hardware Simulator (`#simulator`)**:
   - Visualisasi SVG Smart Blind Stick lengkap dengan kerucut deteksi ultrasonik Front & Side, posisi obstacle dinamis, gelombang akustik Buzzer, vibrasi Haptic, dan indikator LED.
   - Slider jarak 2–400 cm, input numerik, dan 7 preset cepat (`Clear Path`, `200 cm`, `150 cm`, `100 cm`, `50 cm`, `25 cm`, `10 cm`).
   - Simulasi suara buzzer menggunakan **Web Audio API** (default *muted*, dilengkapi tombol Enable/Disable dan pengatur volume) serta simulasi visual motor vibrasi.
   - **15 Skenario Pengujian Otomatis** dengan kalkulasi status `PASS`/`FAIL` berbasis logika state nyata.
3. **Monitoring Perangkat Live (`#monitoring`)**:
   - Pemisahan tegas antara **SIMULATION MODE (`SIMULATED`)** dan **LIVE DEVICE MODE (`ESP32 LIVE`)**.
   - Integrasi langsung dengan **Supabase PostgreSQL REST API** serta **JSON Telemetry Payload Inspector** (mendukung skema Flat Supabase & Nested IoT).
4. **Diagnostik & Fault Injection (`#diagnostics`)**:
   - Matriks kesehatan 9 komponen sistem (`HEALTHY`, `WARNING`, `FAILED`, `OFFLINE`, `UNKNOWN`, serta status baterai `NOT AVAILABLE` sesuai spesifikasi).
   - **12 Fault Injection Controls**: Front/Side Timeout, Front/Side Disconnected, Invalid Reading, Stuck Sensor, Buzzer Failure, Haptic Failure, Wi-Fi Disconnected, Backend Unavailable, Telemetry Stale, serta simulasi **ESP32 Restart & Startup Self-Test**.
5. **Riwayat Kejadian & Telemetry (`#history`)**: Grafik SVG multi-seri real-time, tabel riwayat telemetry, dan log event dengan filter kategori, severity, sumber data, pencarian teks, serta ekspor JSON.
6. **Arsitektur Sistem (`#architecture`)**: 7 diagram SVG/HTML interaktif (4-Layer Architecture, IoT Flow, Rangkaian Proteksi Voltage Divider Echo 5V→3.3V & Driver NPN Motor, Tabel GPIO, System Flow, Multi-Zone Coverage, dan Freshness State Machine).
7. **Firmware Viewer (`#firmware`)**: Penampil kode sumber modular Arduino C++ ESP32 dan skema SQL Supabase dengan fitur *Copy to Clipboard*.
8. **Dokumentasi, HCD & Keterbatasan (`#documentation`)**: Penjelasan *Human-Centered Design* (HCD) dan transparansi keterbatasan sensor ultrasonik.

---

## 3. Spesifikasi Hardware & Mapping GPIO

| Komponen | Pin ESP32 | Arah | Catatan Proteksi & Rangkaian |
|---|---|---|---|
| **Front HC-SR04 Trigger** | `GPIO 5` | `OUTPUT` | Pulsa trigger 10 µs (3.3V) |
| **Front HC-SR04 Echo** | `GPIO 4` | `INPUT` | **Wajib Voltage Divider (1kΩ / 2kΩ)** dari 5V ke 3.3V |
| **Side HC-SR04 Trigger** | `GPIO 15` | `OUTPUT` | Pulsa trigger 10 µs (3.3V) |
| **Side HC-SR04 Echo** | `GPIO 16` | `INPUT` | **Wajib Voltage Divider (1kΩ / 2kΩ)** dari 5V ke 3.3V |
| **Buzzer Audio** | `GPIO 17` | `OUTPUT` | Pengendalian nada peringatan audio |
| **Motor Vibrasi (Haptic)** | `GPIO 18` | `OUTPUT` | **Wajib Driver Transistor NPN (2N2222) / MOSFET** + Dioda Flyback |
| **Status LED** | `GPIO 19` | `OUTPUT` | Resistor seri 220Ω–330Ω |

---

## 4. Struktur File Proyek

```text
Smart Blind Stick/
├── index.html                        # Aplikasi utama (8 View SPA + Deep-link hash routing)
├── pages/                            # Halaman entry point langsung per modul
│   ├── dashboard.html
│   ├── simulator.html
│   ├── monitoring.html
│   ├── diagnostics.html
│   ├── events.html
│   └── documentation.html
├── css/
│   ├── base.css                      # Design tokens (#0B1220, #111C2E, #38BDF8, dll.) & reset
│   ├── layout.css                    # App shell, header, 8-tab navigation, responsive grid
│   ├── components.css                # Cards, accessible status badges, buttons, sliders, tables
│   └── pages.css                     # SVG simulator animations, fault grid, test cards, charts
├── js/
│   ├── config.js                     # Central configuration, GPIO table, thresholds, 15 test scenarios
│   ├── app.js                        # Main UI controller & DOM event bindings
│   ├── state/
│   │   └── store.js                  # Reactive state store, multi-sensor hazard & error engine
│   ├── events/
│   │   └── event-logger.js           # Deduplicated event history logger & filter engine
│   ├── simulator/
│   │   ├── feedback-engine.js        # Web Audio API buzzer synthesizer & haptic state driver
│   │   └── stick-visualizer.js       # Dynamic SVG Smart Blind Stick & obstacle zone renderer
│   ├── telemetry/
│   │   └── telemetry-manager.js      # JSON serializer, SVG chart renderer, Supabase REST client
│   └── components/
│       └── firmware-sources.js       # Embedded firmware & SQL sources for in-app code viewer
├── firmware/
│   ├── smart_blind_stick.ino         # Main non-blocking ESP32 Arduino sketch
│   ├── config.h                      # Pin definitions, thresholds, timeouts, Wi-Fi/Supabase config
│   ├── sensor_manager.h              # HC-SR04 trigger/echo acquisition & timeout validation
│   ├── hazard_manager.h              # Multi-zone priority & degraded mode classifier
│   ├── feedback_manager.h            # Non-blocking buzzer, haptic, and status LED state machine
│   ├── health_manager.h              # Sensor health & recovery tracking
│   ├── telemetry_manager.h           # Non-blocking Wi-Fi reconnect & HTTPS REST telemetry sender
│   ├── supabase_schema.sql           # PostgreSQL tables (devices, device_telemetry, device_events) & RLS
│   └── diagram.json                  # Wokwi ESP32 hardware simulation circuit configuration
├── docs/
│   ├── dokumen-spesifikasi/          # Dokumen Spesifikasi Proyek (Sumber utama requirement)
│   ├── proposal/                     # Proposal Proyek Piranti Cerdas (MD & PDF)
│   ├── architecture.md               # Audit requirement & arsitektur 4-layer
│   ├── hardware.md                   # BOM, perhitungan Voltage Divider Echo, & driver motor
│   ├── gpio_mapping.md               # Referensi lengkap pinout ESP32 30P DOIT
│   ├── telemetry.md                  # Skema JSON telemetry, tabel database, & aturan freshness
│   ├── testing.md                    # 15 skenario uji & daftar periksa verifikasi
│   └── setup.md                      # Panduan menjalankan website, Arduino IDE, Wokwi, & Supabase
└── README.md
```

---

## 5. Cara Menjalankan Proyek

1. **Menjalankan Website & Simulator**:
   - Buka folder proyek di VS Code dan jalankan **Live Server** pada `index.html`, atau jalankan `python -m http.server 8080` lalu buka `http://localhost:8080`.
   - Atau klik ganda `index.html` secara langsung di browser modern (Chrome/Edge/Firefox).
2. **Menguji Simulator & 15 Skenario**:
   - Buka tab **2. Simulator Interaktif**, geser slider jarak Front/Side atau klik preset jarak (`Clear Path`, `150 cm`, `50 cm`, `25 cm`, dll.).
   - Klik **Enable Audio** untuk mendengarkan perbedaan pola beep `WARNING`, `DANGER`, dan `SENSOR ERROR`.
   - Klik **Jalankan & Verifikasi Semua 15 Skenario** untuk memvalidasi seluruh skenario pengujian secara otomatis.
3. **Menguji Fault Injection**:
   - Buka tab **4. Diagnostik & Fault Injection**, aktifkan fault seperti *Front Sensor Timeout*, *Buzzer Failure*, atau *Wi-Fi Disconnected*, dan amati perubahan status `DEGRADED` / `SENSOR ERROR` serta pencatatan pada Event History.

---

## 6. Keterbatasan & Catatan Keselamatan

- **Keterbatasan Deteksi Fisik**: Dua sensor ultrasonik HC-SR04 memiliki sudut deteksi terbatas (~15°) dan **tidak dirancang untuk mendeteksi lubang, tangga turun (*drop-off*), permukaan air, objek sangat tipis, atau rintangan menggantung di atas kepala (*overhead obstacles*)**.
- **Alat Pendamping**: Prototype ini merupakan alat bantu tambahan (*assistive companion*), **bukan pengganti tongkat putih konvensional** maupun pelatihan Orientasi dan Mobilitas (O&M).
- **Status Validasi**: Prototype akademik ini belum tervalidasi secara klinis. Pengujian pada pengguna sesungguhnya wajib mengikuti prosedur keselamatan dan pendampingan.
