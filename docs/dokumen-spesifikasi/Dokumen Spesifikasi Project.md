# PENGEMBANGAN PROYEK: SMART BLIND STICK
## Sistem Deteksi Hambatan Multi-Zona, Feedback Adaptif, dan Monitoring IoT Berbasis ESP32

## 1. PERAN AI AGENT

Bertindak sebagai Senior Frontend Developer, Embedded System Engineer, IoT Engineer, UI/UX Designer, System Architect, serta Human-Centered Assistive Technology Designer.

Tugas utama adalah membangun sebuah proyek Smart Blind Stick yang terdiri dari:

1. Prototype hardware berbasis ESP32.
2. Simulator hardware interaktif berbasis website.
3. Sistem monitoring perangkat berbasis IoT.
4. Dashboard website untuk monitoring data sensor dan kondisi perangkat.
5. Firmware ESP32 untuk implementasi hardware nyata.
6. Sistem error handling dan device diagnostics.
7. Dokumentasi teknis dan dokumentasi proyek.

Proyek ini merupakan proyek akademik mata kuliah Piranti Cerdas.

Nama proyek:

**SMART BLIND STICK**

Subjudul:

**Intelligent Multi-Zone Obstacle Detection, Assistive Feedback & IoT Monitoring System**

Tujuan utama proyek adalah mengembangkan prototype alat bantu mobilitas yang dapat mendeteksi hambatan dari area depan dan samping, memberikan feedback kepada pengguna melalui buzzer dan motor vibrasi, serta mengirimkan informasi kondisi perangkat ke website monitoring.

PENTING:

Jangan hanya membuat landing page atau UI statis.

Bangun website yang benar-benar memiliki interaksi, simulator sensor, logika deteksi, monitoring data, error handling, dan integrasi yang terstruktur.

---

# 2. KONSEP DAN TUJUAN PROYEK

Smart Blind Stick merupakan prototype alat bantu mobilitas berbasis ESP32 yang dirancang untuk memberikan informasi tambahan mengenai potensi hambatan di sekitar pengguna tunanetra atau low vision.

Sistem menggunakan dua sensor ultrasonik:

- Sensor Front: mendeteksi hambatan pada area depan.
- Sensor Side: mendeteksi hambatan pada area samping.

ESP32 melakukan pemrosesan sensor secara lokal, menentukan tingkat potensi bahaya, dan mengendalikan feedback melalui buzzer serta motor vibrasi.

Selain fungsi hardware, perangkat memiliki integrasi website monitoring yang digunakan untuk:

- Memantau data jarak sensor.
- Memantau tingkat bahaya.
- Memantau status sensor.
- Memantau status perangkat.
- Melihat kondisi koneksi.
- Menampilkan riwayat kejadian.
- Melihat kondisi error.
- Melakukan simulasi hardware tanpa perangkat fisik.

Website bukan sistem utama untuk memberikan peringatan kepada pengguna tongkat.

Semua deteksi hambatan dan feedback utama harus tetap dilakukan secara lokal pada ESP32 agar tetap berfungsi meskipun internet terputus.

---

# 3. TEKNOLOGI YANG DIGUNAKAN

Gunakan teknologi berikut.

## Frontend

- HTML5
- CSS3
- Vanilla JavaScript

Hindari penggunaan framework frontend yang kompleks seperti React, Next.js, Vue, atau Angular.

Website harus dapat dijalankan secara sederhana melalui:

- Membuka file index.html, jika memungkinkan.
- VS Code Live Server.
- Browser modern.

## Hardware

- ESP32 30P DOIT
- ESP32-DevKitC Expansion Board
- HC-SR04
- Buzzer
- Motor vibrasi, jika tersedia
- LED indikator opsional
- Breadboard
- Jumper wires

## Firmware

- Arduino IDE
- ESP32 Arduino Core
- Wi-Fi
- HTTP/HTTPS communication
- JSON telemetry

## Backend / IoT

Gunakan Supabase sebagai pilihan utama untuk:

- Database
- REST API
- Realtime data, jika dibutuhkan
- Penyimpanan telemetry
- Penyimpanan event

Jangan membuat backend yang kompleks jika fitur yang diperlukan dapat dilakukan dengan arsitektur yang lebih sederhana.

---

# 4. ARSITEKTUR SISTEM

Buat arsitektur yang terdiri dari empat layer.

## LAYER 1 — HARDWARE

Komponen fisik:

- ESP32
- Front HC-SR04
- Side HC-SR04
- Buzzer
- Motor vibrasi
- Battery

## LAYER 2 — EDGE PROCESSING

ESP32 melakukan:

- Pembacaan sensor.
- Validasi data sensor.
- Pengukuran jarak.
- Klasifikasi hazard.
- Pengendalian buzzer.
- Pengendalian motor vibrasi.
- Error detection.
- Device health monitoring.

## LAYER 3 — IOT COMMUNICATION

ESP32 menggunakan Wi-Fi untuk mengirim:

- Distance telemetry
- Sensor status
- Hazard status
- Buzzer status
- Haptic status
- Device uptime
- Connectivity status
- Event logs

## LAYER 4 — WEB MONITORING SOFTWARE

Website menampilkan:

- Live device status
- Sensor monitoring
- Hazard monitoring
- Device health
- Event history
- Telemetry history
- Connection status
- Diagnostic information

Buat diagram arsitektur visual yang menarik dan mudah dipahami.

---

# 5. DESAIN WEBSITE

Buat website dengan desain modern, profesional, dan berorientasi pada teknologi assistive device.

Tema visual:

- Dark navy
- Dark slate
- Cyan sebagai accent
- Hijau untuk SAFE
- Kuning/oranye untuk WARNING
- Merah untuk DANGER
- Abu-abu untuk offline atau unavailable

Gunakan warna:

- Background: #0B1220
- Panel: #111C2E
- Secondary Panel: #17243A
- Accent Cyan: #38BDF8
- Safe Green: #22C55E
- Warning Amber: #F59E0B
- Danger Red: #EF4444
- Text: #F8FAFC
- Muted: #94A3B8

Gunakan:

- Typography modern dan mudah dibaca.
- Card dengan radius yang konsisten.
- Border tipis.
- Layout dashboard profesional.
- Animasi seperlunya.
- Responsive design.
- Navigasi yang jelas.
- Accessible contrast.

Jangan menggunakan animasi berlebihan.

Jangan menggunakan warna sebagai satu-satunya indikator status. Semua status wajib memiliki label tekstual dan/atau ikon.

---

# 6. STRUKTUR NAVIGASI WEBSITE

Buat navigasi utama:

1. Dashboard
2. Simulator
3. Monitoring Perangkat
4. Diagnostik
5. Riwayat
6. Arsitektur Sistem
7. Firmware
8. Dokumentasi

## DASHBOARD

Dashboard utama menampilkan:

- Nama proyek.
- Deskripsi singkat.
- Status sistem.
- Status device.
- Front distance.
- Side distance.
- Overall hazard.
- Status buzzer.
- Status haptic.
- Status konektivitas.
- Last telemetry.
- Ringkasan event.

## SIMULATOR

Simulator digunakan untuk menguji sistem tanpa ESP32 fisik.

## MONITORING PERANGKAT

Monitoring digunakan untuk melihat telemetry dari ESP32 fisik.

## DIAGNOSTIK

Menampilkan health status dan fault injection.

## RIWAYAT

Menampilkan telemetry dan event history.

## ARSITEKTUR

Menampilkan diagram hardware, data flow, dan IoT architecture.

## FIRMWARE

Menampilkan firmware Arduino ESP32.

## DOKUMENTASI

Menampilkan:

- Tujuan proyek
- Manfaat
- Hardware
- Software
- Cara kerja
- Error handling
- Keterbatasan
- Test scenarios

---

# 7. SIMULATOR HARDWARE INTERAKTIF

Buat simulator hardware yang dapat digunakan untuk mendemonstrasikan cara kerja Smart Blind Stick.

Simulator harus menampilkan visualisasi tongkat yang terdiri dari:

- Body tongkat.
- Front ultrasonic sensor.
- Side ultrasonic sensor.
- ESP32.
- Buzzer.
- Motor vibrasi.
- Battery.
- Kabel atau koneksi visual.

Gunakan SVG, CSS, atau HTML untuk visualisasi.

Tidak perlu menggunakan gambar eksternal.

Visualisasi harus terlihat modern, teknis, dan jelas.

## Zona sensor

Tampilkan dua zona:

- Front Detection Zone
- Side Detection Zone

Ketika jarak objek berubah:

- Obstacle visual berubah posisi.
- Distance label berubah.
- Zona sensor berubah sesuai status.
- Status SAFE/WARNING/DANGER diperbarui.
- Feedback buzzer diperbarui.
- Feedback haptic diperbarui.

---

# 8. KONTROL SIMULASI SENSOR

## FRONT SENSOR

Sediakan:

- Slider jarak 2–400 cm.
- Input angka.
- Preset:
  - Clear Path
  - 200 cm
  - 150 cm
  - 100 cm
  - 50 cm
  - 25 cm
  - 10 cm

## SIDE SENSOR

Sediakan:

- Slider jarak 2–400 cm.
- Input angka.
- Preset:
  - Clear Path
  - 200 cm
  - 150 cm
  - 100 cm
  - 50 cm
  - 25 cm
  - 10 cm

Perubahan kontrol harus langsung memperbarui simulator.

Sediakan tombol:

- Start Simulation
- Stop Simulation
- Reset Simulation

---

# 9. HAZARD CLASSIFICATION

Gunakan threshold awal berikut:

- SAFE: lebih dari 150 cm.
- WARNING: lebih dari 50 cm sampai 150 cm.
- DANGER: 1 cm sampai 50 cm.
- INVALID: timeout, sensor error, atau data tidak valid.

Threshold harus dapat dikonfigurasi.

Setiap sensor memiliki status masing-masing.

Overall hazard menggunakan prioritas:

DANGER > WARNING > SAFE

Jika front sensor DANGER:

Overall hazard minimal DANGER.

Jika side sensor DANGER:

Overall hazard minimal DANGER.

Jika salah satu sensor ERROR:

- Jangan menganggap sensor tersebut SAFE.
- Tandai monitoring DEGRADED.
- Jelaskan area sensor yang tidak tersedia.

Jika kedua sensor gagal:

- Status sistem SENSOR ERROR.
- Jangan tampilkan status SAFE.

---

# 10. AUDIO FEEDBACK

Implementasikan simulasi buzzer menggunakan Web Audio API apabila browser mendukungnya.

Audio hanya boleh aktif setelah user melakukan interaksi.

## SAFE

Buzzer OFF.

## WARNING

Beep pendek dengan interval lambat.

## DANGER

Beep lebih cepat dan konsisten.

## SENSOR ERROR

Pola error berbeda dari pola obstacle.

Sediakan:

- Enable Audio
- Disable Audio
- Volume
- Status Audio

Jika audio browser tidak didukung, tampilkan informasi dengan graceful fallback.

Jangan mengandalkan suara saja untuk menyampaikan status.

---

# 11. HAPTIC FEEDBACK

Motor vibrasi merupakan komponen hardware.

Website hanya mensimulasikan status motor.

## SAFE

Motor OFF.

## WARNING

Pulse lambat.

## DANGER

Pulse cepat.

## SENSOR ERROR

Pola diagnostik berbeda.

Sediakan:

- Haptic simulation toggle
- Visual vibration indicator
- Status motor
- Pattern indicator

Tampilkan disclaimer:

"Vibrasi pada website merupakan simulasi. Feedback haptic nyata memerlukan motor vibrasi yang terhubung ke ESP32."

---

# 12. FAULT INJECTION & ERROR HANDLING

Buat panel:

**FAULT INJECTION & DIAGNOSTICS**

Pengguna dapat mensimulasikan:

- Front sensor timeout
- Side sensor timeout
- Front sensor disconnected
- Side sensor disconnected
- Invalid sensor reading
- Buzzer failure
- Haptic failure
- Wi-Fi disconnected
- Backend disconnected
- ESP32 restart
- Sensor recovery

## FRONT SENSOR ERROR

Jika front sensor gagal:

- Front status ERROR.
- Distance unavailable.
- Front zone tidak boleh dianggap aman.
- Dashboard menunjukkan peringatan.
- Side sensor tetap beroperasi jika normal.
- Sistem masuk DEGRADED MODE.

## SIDE SENSOR ERROR

Jika side sensor gagal:

- Side status ERROR.
- Side zone unavailable.
- Front tetap beroperasi jika normal.
- Status DEGRADED.

## BUZZER FAILURE

- Audio status FAILED.
- Haptic masih berfungsi jika tersedia.
- Event error dicatat.

## HAPTIC FAILURE

- Haptic status FAILED.
- Buzzer tetap berfungsi jika tersedia.
- Event error dicatat.

## WIFI FAILURE

- Sensor tetap bekerja.
- Buzzer tetap bekerja.
- Haptic tetap bekerja.
- Telemetry tidak dapat dikirim.
- Device monitoring menunjukkan disconnected/offline.
- ESP32 mencoba reconnect tanpa menghentikan sensor loop.

## BACKEND FAILURE

- Fungsi lokal tetap berjalan.
- Telemetry retry.
- Jangan freeze sensor processing.
- Dashboard menampilkan status backend unavailable.

## ESP32 RESTART

- Reset simulasi perangkat.
- Tampilkan startup.
- Self-test.
- Sensor initialization.
- Recovery event.

Sediakan tombol:

- Trigger Fault
- Clear Fault
- Clear All Faults
- Run Self-Test

---

# 13. DEVICE HEALTH MONITORING

Buat panel Device Health.

Tampilkan:

- Front sensor health
- Side sensor health
- Buzzer health
- Haptic health
- Wi-Fi
- Backend
- Device uptime
- Last telemetry
- Battery status jika tersedia

Status:

- HEALTHY
- DEGRADED
- ERROR
- OFFLINE
- UNKNOWN

Jangan membuat battery percentage palsu.

Jika hardware belum memiliki battery measurement circuit:

- Battery voltage: NOT AVAILABLE
- Battery percentage: NOT AVAILABLE

---

# 14. IOT WEB MONITORING SYSTEM

Sistem harus memiliki dua mode.

## MODE 1 — SIMULATION

Menggunakan data simulasi website.

## MODE 2 — LIVE DEVICE

Menggunakan data nyata yang dikirim oleh ESP32.

Source data wajib terlihat jelas:

- SIMULATED
- ESP32 LIVE

Jangan pernah mencampur data simulasi dengan telemetry hardware tanpa label.

## MONITORING DASHBOARD

Tampilkan:

### Device Status

- Device Name
- Device ID
- ONLINE
- OFFLINE
- CONNECTING
- RECONNECTING
- DEGRADED
- ERROR

### Sensor Monitoring

- Front distance
- Side distance
- Sensor health
- Hazard status
- Timestamp

### Overall Hazard

- SAFE
- WARNING
- DANGER
- DEGRADED
- SENSOR ERROR

### Device Health

- Sensor
- Buzzer
- Haptic
- Wi-Fi
- Backend
- Uptime
- Battery jika tersedia

### Telemetry

- Last received data
- Last successful connection
- Data freshness
- History

---

# 15. IOT COMMUNICATION

Gunakan komunikasi ESP32 ke backend menggunakan HTTPS REST API sebagai baseline.

Realtime dashboard dapat menggunakan Supabase Realtime jika sesuai.

Arsitektur:

ESP32
↓ Wi-Fi
↓ HTTPS API
↓ Backend / Supabase
↓ Database
↓ Website Monitoring

ESP32 harus tetap mendeteksi obstacle dan menjalankan feedback tanpa internet.

Jangan memindahkan fungsi hazard detection ke backend.

## Telemetry JSON

Gunakan format konsisten:

{
  "device_id": "blindstick-esp32-01",
  "front_distance": 85,
  "side_distance": 130,
  "front_sensor_status": "OK",
  "side_sensor_status": "OK",
  "overall_hazard": "WARNING",
  "buzzer_status": "ACTIVE",
  "haptic_status": "ACTIVE",
  "wifi_status": "CONNECTED",
  "uptime_seconds": 3600,
  "battery_voltage": null,
  "battery_percentage": null
}

Tambahkan timestamp dan event jika diperlukan.

Pastikan invalid readings dikirim sebagai null atau status invalid yang jelas.

---

# 16. DATABASE

Gunakan Supabase jika implementasi cloud dibutuhkan.

Rancang struktur database yang mendukung:

## devices

- id
- device_name
- device_identifier
- created_at

## device_telemetry

- id
- device_id
- front_distance
- side_distance
- front_sensor_status
- side_sensor_status
- overall_hazard
- buzzer_status
- haptic_status
- wifi_status
- battery_voltage
- battery_percentage
- uptime_seconds
- created_at

## device_events

- id
- device_id
- event_type
- severity
- message
- metadata
- created_at

Tambahkan foreign key dan index yang relevan.

Jangan menyimpan data terlalu sering tanpa kebutuhan.

Gunakan interval telemetry yang masuk akal dan event-driven updates untuk kejadian penting.

---

# 17. KEAMANAN

Perhatikan:

- Jangan expose service-role key.
- Jangan menyimpan credential administrator di firmware.
- Jangan menaruh privileged key di frontend.
- Gunakan Row Level Security.
- Batasi write permission.
- Pisahkan akses website dan akses perangkat.
- Hindari anonymous unrestricted write.
- Minimalkan data yang dikirim.
- Dokumentasikan keterbatasan keamanan prototype.

Jika autentikasi perangkat belum sempurna:

Jelaskan risiko dan keterbatasannya secara transparan.

---

# 18. OFFLINE HANDLING

## WIFI DISCONNECTED

- Sensor tetap beroperasi.
- Buzzer tetap beroperasi.
- Haptic tetap beroperasi.
- Telemetry ditandai gagal.
- Reconnection dilakukan secara berkala.
- Sensor loop tidak boleh berhenti karena Wi-Fi reconnect.

## BACKEND DISCONNECTED

- Local detection tetap berjalan.
- Telemetry retry.
- Hindari retry berlebihan.
- Dashboard menunjukkan backend unavailable.

## STALE DATA

Jika telemetry tidak diterima selama periode tertentu:

- Device OFFLINE atau STALE.
- Tampilkan last update time.
- Data lama diberi label LAST KNOWN DATA.
- Jangan tampilkan data lama seolah-olah realtime.

## RECOVERY

Ketika device reconnect:

- Status kembali ONLINE.
- Reconnect event dicatat.
- Telemetry diperbarui.

---

# 19. EVENT HISTORY

Buat event log.

Event:

- System startup
- Simulation started
- Simulation stopped
- Sensor reading changed
- SAFE
- WARNING
- DANGER
- Front sensor timeout
- Side sensor timeout
- Sensor recovered
- Buzzer failure
- Haptic failure
- Wi-Fi disconnect
- Wi-Fi reconnect
- Backend unavailable
- Backend recovered
- Device restart

Setiap event memiliki:

- Timestamp
- Event category
- Severity
- Source device
- Message

Sediakan:

- Clear history
- Filter event
- Filter severity
- Scrollable list

---

# 20. HUMAN-CENTERED DESIGN

Buat panel:

**DESAIN BERORIENTASI PADA PENGGUNA**

Jelaskan bahwa pengguna tunanetra dan low vision memiliki kondisi yang beragam.

Pertimbangkan:

- Perbedaan kemampuan visual.
- Kebutuhan auditory awareness.
- Suara lingkungan yang penting bagi navigasi.
- Kelelahan akibat alert yang berlebihan.
- Pola feedback yang mudah dipelajari.
- Kenyamanan dan berat perangkat.
- Posisi sensor.
- Kebutuhan penggunaan tongkat konvensional.
- Ketergantungan pada alat.
- Keterbatasan sensor.
- Privasi dan keamanan.

Jangan membuat klaim bahwa perangkat telah meningkatkan keselamatan pengguna secara terukur tanpa pengujian.

---

# 21. HARDWARE ARCHITECTURE

Tampilkan diagram hardware.

HC-SR04 FRONT
↓
ESP32
↑
HC-SR04 SIDE

ESP32 outputs:

- Buzzer
- Vibration Motor
- Status LED

Tampilkan wiring table.

| Komponen | GPIO |
|---|---|
| Front TRIG | GPIO 5 |
| Front ECHO | GPIO 4 |
| Side TRIG | GPIO 15 |
| Side ECHO | GPIO 16 |
| Buzzer | GPIO 17 |
| Vibration Control | GPIO 18 |
| LED | GPIO 19 |

Ini merupakan usulan pin mapping yang perlu disesuaikan dengan hardware aktual.

Tampilkan catatan:

"HC-SR04 Echo umumnya menghasilkan sinyal 5V, sedangkan GPIO ESP32 menggunakan logic 3,3V. Gunakan voltage divider atau level shifter sebelum menghubungkan Echo ke ESP32."

Jangan mengklaim wiring simulation otomatis membuktikan keamanan hardware.

---

# 22. FIRMWARE ESP32

Buat firmware Arduino C++ yang sesuai dengan ESP32.

Firmware harus memiliki:

- GPIO configuration
- Sensor reading
- Timeout handling
- Invalid data detection
- Front monitoring
- Side monitoring
- Hazard classification
- Buzzer control
- Haptic motor support
- Serial debugging
- Wi-Fi connection
- Telemetry transmission
- Device health
- Sensor recovery
- Offline handling
- Reconnection logic
- Startup self-test

Utamakan loop sensor yang tidak terganggu oleh komunikasi jaringan.

Jangan gunakan blocking reconnect yang menghentikan fungsi deteksi.

Gunakan pendekatan non-blocking atau asynchronous/separated scheduling apabila sesuai.

Firmware harus membedakan:

- Obstacle not detected
- Sensor timeout
- Sensor unavailable
- Invalid reading
- Device degraded

Jangan pernah mengartikan distance 0 sebagai SAFE.

---

# 23. SYSTEM FLOW

Visualisasikan flow:

START
↓
ESP32 Initialization
↓
Self-Test
↓
Read Front Sensor
↓
Read Side Sensor
↓
Validate Data
↓
Classify Hazard
↓
Select Feedback
↓
Buzzer/Haptic
↓
Prepare Telemetry
↓
Send Telemetry if Network Available
↓
Update Diagnostics
↓
Repeat

Network failure:

Continue Local Detection
↓
Queue/Retry Telemetry if Appropriate
↓
Reconnect without Blocking Sensor Processing

---

# 24. LIMITATIONS

Buat panel keterbatasan yang jujur.

Sistem dapat memiliki keterbatasan dalam mendeteksi:

- Lubang
- Tangga turun
- Permukaan drop-off
- Overhead obstacles
- Objek tipis
- Objek dengan sudut tertentu
- Permukaan penyerap suara
- Objek yang sulit memantulkan ultrasonik
- Objek bergerak
- Interferensi antarsensor

Jelaskan bahwa:

- Sensor memiliki blind spot.
- Posisi pemasangan memengaruhi deteksi.
- Ultrasonic sensor tidak menjamin semua objek terdeteksi.
- Website tidak meningkatkan kemampuan deteksi hardware.
- Monitoring internet bukan fungsi keselamatan utama.
- Prototype belum tervalidasi klinis.
- Alat bukan pengganti tongkat putih konvensional.
- Alat bukan pengganti orientasi dan mobilitas.
- Pengujian pengguna nyata harus dilakukan secara aman dan terstruktur.

---

# 25. TEST SCENARIOS

Buat selector skenario:

1. Jalur terbuka
2. Objek mendekat dari depan
3. Objek sangat dekat
4. Objek depan dan samping
5. Objek samping
6. Sensor depan error
7. Sensor samping error
8. Kedua sensor error
9. Buzzer failure
10. Haptic failure
11. Wi-Fi disconnected
12. Backend disconnected
13. Device restart
14. Sensor recovery
15. Internet recovery

Untuk setiap skenario tampilkan:

- Scenario description
- Sensor values
- Expected result
- Actual simulation state
- Test status

Status PASS/FAIL harus dihitung berdasarkan logic simulasi, bukan hardcoded dekoratif.

---

# 26. DIAGRAM DAN VISUALISASI

Website wajib memiliki:

1. Hardware architecture diagram
2. IoT architecture diagram
3. System flow diagram
4. Front sensor zone
5. Side sensor zone
6. Device monitoring diagram
7. Data flow diagram

Diagram harus dibuat dengan SVG/CSS/HTML dan tidak memerlukan external image.

---

# 27. README

Buat README.md yang mencakup:

- Deskripsi proyek
- Tujuan
- Fitur
- Hardware
- Software
- Struktur file
- Cara menjalankan website
- Cara menjalankan simulasi
- Cara konfigurasi ESP32
- Cara konfigurasi Supabase
- Cara menghubungkan perangkat
- Cara menggunakan monitoring
- Cara menguji fault injection
- Limitations
- Safety notes

---

# 28. IMPLEMENTATION RULES

1. Implementasikan project lengkap, bukan sekadar mockup.
2. Jangan berhenti pada UI.
3. Semua tombol harus memiliki fungsi.
4. Sensor slider harus bekerja.
5. Hazard classification harus bekerja.
6. Fault injection harus memengaruhi sistem.
7. Event log harus bekerja.
8. Simulator harus bekerja tanpa hardware.
9. Website harus memiliki mode SIMULATION.
10. Website harus memiliki mode LIVE DEVICE.
11. Mode LIVE DEVICE hanya menampilkan telemetry nyata.
12. Source data harus selalu jelas.
13. Data stale tidak boleh dianggap realtime.
14. Website tidak boleh mengendalikan safety-critical detection.
15. ESP32 tetap menjalankan fungsi lokal saat offline.
16. Gunakan struktur code yang rapi dan maintainable.
17. Jangan menambahkan fitur tidak relevan di luar scope.
18. Hindari data palsu yang seolah-olah berasal dari hardware.
19. Implementasikan responsive design.
20. Periksa error JavaScript.
21. Periksa semua interaksi.
22. Buat dokumentasi.

---

# 29. FINAL DELIVERABLES

Hasil akhir project harus mencakup:

- Website Smart Blind Stick
- Dashboard
- Hardware simulator
- Front sensor simulation
- Side sensor simulation
- Hazard classification
- Buzzer simulation
- Haptic simulation
- Fault injection
- Diagnostics
- Device monitoring
- Live telemetry interface
- Device health
- Event history
- Telemetry history
- IoT architecture
- Database schema
- ESP32 firmware
- Wi-Fi integration
- Backend integration
- Offline handling
- Reconnection handling
- README
- Testing scenarios

---

# 30. PRIORITAS PENGEMBANGAN

Jika project terlalu besar untuk diselesaikan sekaligus, implementasikan secara bertahap tetapi jangan menghilangkan fitur dari scope.

PRIORITAS 1:
- Website layout
- Hardware simulator
- Sensor controls
- Hazard classification
- Buzzer simulation
- Haptic simulation

PRIORITAS 2:
- Fault injection
- Error handling
- Diagnostics
- Test scenarios

PRIORITAS 3:
- Monitoring dashboard
- Telemetry interface
- Device status

PRIORITAS 4:
- Supabase integration
- Database
- ESP32 Wi-Fi
- Live telemetry

PRIORITAS 5:
- Testing
- Documentation
- Architecture diagrams
- Refinement

Pastikan semua fitur memiliki struktur dan tempat di project sejak awal.

Mulai dengan memeriksa project folder saat ini.

Jika folder kosong, buat seluruh struktur project.

Jika project sudah ada, analisis terlebih dahulu dan jangan merusak file yang sudah dibuat.

Setelah itu, implementasikan project Smart Blind Stick secara lengkap dan bertahap hingga dapat dijalankan.