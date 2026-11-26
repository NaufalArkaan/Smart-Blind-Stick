# PROPOSAL PROYEK PIRANTI CERDAS

# SMART BLIND STICK
## Sistem Deteksi Hambatan Multi-Zona, Feedback Adaptif, dan Monitoring IoT Berbasis ESP32

**Disusun untuk memenuhi tugas Mata Kuliah Piranti Cerdas**

Program Studi Informatika  
Fakultas Teknik  
Universitas Muhammadiyah Malang

---

# ABSTRAK

Mobilitas mandiri merupakan salah satu aspek penting dalam kehidupan sehari-hari, termasuk bagi individu tunanetra dan low vision. Dalam aktivitas mobilitas, keterbatasan informasi visual dapat menyebabkan pengguna menghadapi kesulitan dalam mengenali hambatan yang berada di sekitar jalur berjalan. Tongkat putih konvensional berperan sebagai alat bantu mobilitas melalui mekanisme kontak fisik dengan lingkungan, tetapi memiliki keterbatasan dalam memberikan informasi awal mengenai objek yang belum berada dalam jangkauan kontak. Oleh karena itu, pengembangan teknologi pendamping berbasis sensor menjadi salah satu alternatif untuk memberikan informasi tambahan mengenai potensi hambatan.

Proyek Smart Blind Stick dikembangkan sebagai prototype piranti cerdas berbasis ESP32 yang menggunakan dua sensor ultrasonik untuk mendeteksi hambatan pada area depan dan samping. Data jarak yang diperoleh diproses secara lokal oleh ESP32 untuk menentukan tingkat potensi bahaya berdasarkan kategori aman, waspada, dan bahaya. Sistem kemudian memberikan feedback kepada pengguna melalui buzzer dan motor vibrasi sebagai alternatif penyampaian informasi. Selain fungsi deteksi, sistem dirancang memiliki mekanisme error handling terhadap pembacaan sensor tidak valid, timeout, gangguan komponen, serta kondisi perangkat yang mengalami penurunan fungsi.

Proyek ini juga mengintegrasikan perangkat dengan web monitoring system melalui konektivitas Wi-Fi. Website digunakan untuk menampilkan telemetry sensor, status bahaya, kondisi kesehatan perangkat, status konektivitas, dan histori kejadian. Integrasi tersebut memungkinkan perangkat dikembangkan menjadi sistem assistive technology berbasis Internet of Things (IoT) yang mendukung pemantauan dan evaluasi perangkat. Fungsi utama pendeteksian hambatan dan feedback tetap diproses secara lokal pada ESP32 agar tidak bergantung pada koneksi internet. Pengembangan dilakukan melalui perancangan sistem, simulasi, implementasi hardware dan software, serta pengujian fungsi dan penanganan kegagalan.

Proyek ini diharapkan menghasilkan prototype Smart Blind Stick yang tidak hanya menerapkan konsep embedded system dan IoT, tetapi juga mempertimbangkan reliability, aksesibilitas, keterbatasan teknologi, dan kebutuhan pengguna.

**Kata kunci:** Smart Blind Stick, ESP32, Sensor Ultrasonik, Assistive Technology, Internet of Things, Web Monitoring, Error Handling.

---

# BAB I — PENDAHULUAN

## 1.1 Latar Belakang

Mobilitas mandiri merupakan kebutuhan penting bagi setiap individu dalam menjalankan aktivitas sehari-hari, seperti berjalan menuju tempat kerja, beraktivitas di lingkungan pendidikan, menggunakan fasilitas umum, dan berinteraksi dengan lingkungan sosial. Bagi individu tunanetra maupun low vision, mobilitas dapat menghadirkan tantangan tambahan karena informasi visual mengenai kondisi lingkungan tidak dapat diperoleh secara optimal. Pengguna perlu mengandalkan kombinasi keterampilan orientasi dan mobilitas, informasi suara, sentuhan, serta alat bantu untuk mengenali kondisi jalur yang dilalui.

Tongkat putih konvensional merupakan alat bantu mobilitas yang umum digunakan untuk membantu pengguna mengenali permukaan dan hambatan melalui kontak fisik. Namun, metode pendeteksian yang bergantung pada jangkauan tongkat dan kontak langsung memiliki keterbatasan dalam memberikan informasi awal mengenai objek tertentu, terutama ketika objek berada di luar jangkauan kontak atau muncul dari arah yang tidak terpantau secara optimal. Kondisi lingkungan seperti jalur ramai, permukaan tidak rata, benda yang menonjol, serta perubahan posisi hambatan dapat meningkatkan kompleksitas mobilitas pengguna.

Perkembangan teknologi embedded system dan Internet of Things memberikan peluang untuk mengembangkan perangkat bantu yang mampu memperoleh informasi lingkungan secara otomatis menggunakan sensor. Mikrokontroler seperti ESP32 memiliki kemampuan untuk memproses data sensor, mengendalikan aktuator, serta mengintegrasikan berbagai fungsi dalam perangkat yang relatif kecil. Sensor ultrasonik dapat digunakan untuk memperkirakan jarak objek berdasarkan waktu perjalanan gelombang suara, sehingga berpotensi digunakan sebagai mekanisme pendeteksian hambatan pada perangkat bantu mobilitas.

Berdasarkan permasalahan tersebut, proyek Smart Blind Stick dikembangkan sebagai prototype alat bantu berbasis ESP32 dengan pendekatan deteksi multi-zona. Sistem menggunakan dua sensor ultrasonik yang ditempatkan untuk memantau area depan dan samping. Data jarak yang diperoleh kemudian dianalisis berdasarkan ambang batas tertentu untuk menentukan status aman, waspada, dan bahaya. Informasi tersebut diterjemahkan menjadi feedback melalui buzzer, dengan dukungan pengembangan motor vibrasi agar pengguna memiliki alternatif informasi tanpa harus selalu mengandalkan suara.

Selain aspek deteksi, keandalan sistem menjadi perhatian utama dalam pengembangan. Sensor dapat mengalami timeout, menghasilkan nilai tidak valid, atau memberikan pembacaan yang fluktuatif. Apabila kondisi tersebut langsung dianggap sebagai kondisi aman, maka sistem berpotensi memberikan informasi yang menyesatkan. Oleh karena itu, Smart Blind Stick dirancang untuk memiliki mekanisme error handling yang dapat mengidentifikasi gangguan sensor, membedakan data valid dan tidak valid, serta memberikan peringatan ketika kemampuan deteksi perangkat mengalami penurunan.

Perancangan sistem juga mempertimbangkan karakteristik pengguna tunanetra dan low vision. Pengguna memiliki kondisi penglihatan, kebiasaan mobilitas, dan kebutuhan yang beragam. Feedback yang terlalu sering, keras, atau tidak konsisten dapat mengganggu pengguna dalam memahami informasi lingkungan. Suara lingkungan juga dapat menjadi sumber informasi penting bagi pengguna, sehingga mekanisme audio feedback perlu dirancang agar tidak mengurangi kesadaran terhadap kondisi sekitar. Oleh karena itu, pendekatan human-centered design menjadi salah satu dasar pengembangan prototype ini.

Selain pengembangan fungsi perangkat secara langsung, aspek monitoring juga menjadi kebutuhan dalam sistem piranti cerdas. Perangkat yang digunakan sebagai alat bantu dapat mengalami gangguan pada sensor, baterai, konektivitas, maupun komponen feedback. Ketika kondisi perangkat tidak diketahui, proses identifikasi gangguan dan pemeliharaan dapat menjadi lebih sulit. Integrasi Smart Blind Stick dengan web monitoring system memungkinkan data sensor, status perangkat, kondisi error, serta histori aktivitas dipantau melalui antarmuka website. Sistem monitoring tersebut diharapkan mendukung evaluasi dan pemeliharaan perangkat serta memberikan informasi kondisi sistem secara terstruktur.

Integrasi website dilakukan menggunakan konektivitas Wi-Fi pada ESP32, dengan backend dan database sebagai media penyimpanan telemetry. Data yang dikirimkan dapat mencakup jarak sensor, status bahaya, status komponen, uptime, serta kondisi konektivitas. Website akan menampilkan informasi tersebut melalui dashboard monitoring. Meskipun perangkat terintegrasi dengan sistem online, fungsi utama pendeteksian hambatan dan pemberian peringatan tetap dilakukan secara lokal pada ESP32 agar tidak bergantung pada koneksi internet.

Dengan demikian, pengembangan Smart Blind Stick diharapkan tidak hanya menjadi implementasi pembelajaran ESP32, sensor ultrasonik, dan aktuator, tetapi juga menghasilkan prototype yang memiliki tujuan sosial, mempertimbangkan keterbatasan teknologi, serta menerapkan prinsip reliability, error handling, dan monitoring pada perangkat cerdas.

---

## 1.2 Rumusan Masalah

Berdasarkan latar belakang tersebut, rumusan masalah dalam proyek ini adalah:

1. Bagaimana merancang prototype Smart Blind Stick berbasis ESP32 yang mampu mendeteksi hambatan pada area depan dan samping?
2. Bagaimana mengolah data jarak dari sensor ultrasonik menjadi tingkat peringatan yang mudah dipahami pengguna?
3. Bagaimana mengimplementasikan feedback audio dan haptic sebagai mekanisme penyampaian informasi mengenai potensi hambatan?
4. Bagaimana menerapkan error handling terhadap timeout, pembacaan sensor tidak valid, dan kegagalan komponen feedback?
5. Bagaimana mempertimbangkan karakteristik serta keterbatasan pengguna tunanetra dan low vision dalam perancangan sistem?
6. Bagaimana mengevaluasi fungsi, respons, dan keterbatasan prototype melalui simulasi dan pengujian perangkat keras?
7. Bagaimana mengintegrasikan Smart Blind Stick dengan web monitoring system untuk menampilkan data sensor dan status perangkat?
8. Bagaimana sistem monitoring menangani kondisi device offline, telemetry yang terlambat, dan gangguan konektivitas agar informasi perangkat tidak ditampilkan secara menyesatkan?

---

## 1.3 Tujuan Proyek

Tujuan pengembangan Smart Blind Stick adalah:

1. Mengembangkan prototype alat bantu mobilitas berbasis ESP32.
2. Mengintegrasikan dua sensor ultrasonik untuk pemantauan area depan dan samping.
3. Mengimplementasikan klasifikasi potensi bahaya berdasarkan jarak objek.
4. Mengembangkan feedback audio menggunakan buzzer.
5. Mengeksplorasi feedback haptic menggunakan motor vibrasi.
6. Menerapkan error handling pada kondisi sensor dan sistem yang tidak normal.
7. Mengembangkan simulasi untuk menguji skenario normal, bahaya, dan kegagalan sistem.
8. Menerapkan prinsip human-centered design pada desain interaksi perangkat.
9. Mengevaluasi kemampuan dan keterbatasan prototype sebagai teknologi pendamping mobilitas.
10. Mengintegrasikan perangkat Smart Blind Stick dengan website monitoring melalui konektivitas Wi-Fi.
11. Menampilkan telemetry perangkat berupa jarak sensor, tingkat bahaya, status sensor, dan status perangkat pada dashboard website.
12. Mengimplementasikan mekanisme monitoring konektivitas, deteksi device offline, dan pencatatan event sistem.
13. Mengembangkan sistem monitoring yang dapat digunakan untuk simulasi maupun monitoring perangkat ESP32 secara nyata dengan identifikasi sumber data yang jelas.

---

## 1.4 Manfaat Proyek

### A. Manfaat bagi pengguna

- Memberikan informasi tambahan mengenai hambatan di area deteksi.
- Membantu pengguna memperoleh indikasi potensi hambatan sebelum terjadi kontak.
- Menyediakan pola feedback yang berbeda berdasarkan tingkat potensi bahaya.
- Memberikan opsi feedback haptic untuk mengurangi ketergantungan pada suara.
- Memberikan informasi ketika sensor mengalami gangguan sehingga pengguna mengetahui kemampuan perangkat sedang menurun.

### B. Manfaat akademik

- Mengimplementasikan materi Piranti Cerdas.
- Mempelajari integrasi ESP32, sensor ultrasonik, dan aktuator.
- Menerapkan pemrosesan data sensor.
- Mempelajari sistem embedded dengan mekanisme error handling.
- Mengembangkan pendekatan human-centered engineering.
- Mempelajari integrasi embedded device dengan backend dan web monitoring.

### C. Manfaat sosial

- Mengeksplorasi solusi teknologi yang berorientasi pada inklusivitas.
- Meningkatkan kesadaran mengenai kebutuhan aksesibilitas.
- Mendorong pengembangan assistive technology berbiaya relatif terjangkau.
- Menjadi dasar pengembangan teknologi pendamping bagi individu dengan gangguan penglihatan.

### D. Manfaat monitoring dan maintenance

- Memudahkan pemantauan status perangkat tanpa harus melihat rangkaian secara langsung.
- Mempermudah identifikasi sensor yang mengalami gangguan.
- Menyediakan histori kejadian untuk evaluasi.
- Membantu analisis performa perangkat.
- Memudahkan pengembangan prototype menjadi sistem IoT yang lebih kompleks.
- Menjadi dasar pengembangan monitoring multi-device di masa depan.

---

## 1.5 Batasan Masalah

Proyek ini memiliki batasan sebagai berikut:

1. Prototype menggunakan mikrokontroler ESP32.
2. Sistem menggunakan dua sensor ultrasonik sebagai pendeteksi hambatan.
3. Area deteksi dibatasi oleh posisi dan arah pemasangan sensor.
4. Feedback utama menggunakan buzzer.
5. Motor vibrasi merupakan pengembangan tambahan apabila komponen tersedia.
6. Sistem menggunakan klasifikasi tingkat bahaya berbasis ambang jarak.
7. Prototype tidak menggunakan machine learning atau computer vision.
8. Prototype tidak menjamin seluruh jenis hambatan dapat terdeteksi.
9. Prototype tidak secara otomatis mendeteksi seluruh kondisi tangga, lubang, permukaan turun, maupun overhead obstacle.
10. Sistem belum dinyatakan sebagai alat medis atau perangkat keselamatan yang tervalidasi.
11. Pengujian awal dilakukan melalui simulasi dan pengujian teknis perangkat.
12. Pengujian pengguna sesungguhnya memerlukan persetujuan, pendampingan, prosedur keselamatan, dan evaluasi yang sesuai.
13. Website monitoring memerlukan konektivitas Wi-Fi dan layanan backend agar dapat menerima telemetry dari perangkat.
14. Website berfungsi sebagai monitoring dan diagnostik, bukan sistem utama yang menentukan peringatan keselamatan.
15. Apabila koneksi internet atau backend terputus, fungsi deteksi hambatan dan feedback lokal pada ESP32 tetap berjalan.
16. Data monitoring bergantung pada telemetry terakhir yang berhasil dikirim. Data lama tidak boleh dianggap sebagai data sensor terkini.
17. Integrasi monitoring awal difokuskan pada satu perangkat ESP32, tetapi struktur sistem dirancang agar dapat dikembangkan untuk monitoring beberapa perangkat.
18. Prototype website pada tahap awal dapat menggunakan mode simulasi dan mode live device, dengan sumber data yang dibedakan secara jelas.

---

# BAB II — LANDASAN KONSEP DAN DESAIN SISTEM

## 2.1 Smart Blind Stick

Smart Blind Stick merupakan pengembangan konsep tongkat bantu mobilitas yang mengintegrasikan teknologi elektronik untuk memberikan informasi tambahan mengenai kondisi lingkungan. Sistem ini menggunakan sensor sebagai sumber data lingkungan, mikrokontroler sebagai pusat pemrosesan, serta aktuator sebagai mekanisme penyampaian informasi.

Dalam proyek ini, fungsi utama Smart Blind Stick adalah mendeteksi potensi hambatan berdasarkan jarak dan memberikan feedback yang sesuai. Sistem tidak mengambil alih keputusan navigasi pengguna, melainkan memberikan informasi tambahan untuk membantu pengguna lebih menyadari potensi hambatan pada area yang dipantau.

---

## 2.2 ESP32

ESP32 merupakan mikrokontroler yang digunakan sebagai pusat kendali sistem. ESP32 menerima sinyal dari sensor ultrasonik, mengolah data jarak, menentukan kondisi peringatan, dan mengendalikan aktuator.

Peran ESP32 dalam sistem meliputi:

- Mengatur trigger sensor ultrasonik.
- Membaca sinyal echo.
- Menghitung estimasi jarak.
- Memvalidasi data sensor.
- Mengklasifikasikan kondisi bahaya.
- Mengontrol buzzer.
- Mengontrol motor vibrasi apabila tersedia.
- Menampilkan informasi diagnostik melalui Serial Monitor.
- Mengelola konektivitas Wi-Fi.
- Mengirimkan telemetry ke backend.

---

## 2.3 Sensor Ultrasonik HC-SR04

HC-SR04 merupakan sensor jarak yang menggunakan gelombang ultrasonik untuk memperkirakan jarak objek. Sensor mengirimkan gelombang suara melalui transmitter dan menerima pantulan melalui receiver. Waktu perjalanan gelombang digunakan untuk menghitung estimasi jarak.

Dalam proyek ini, dua sensor digunakan.

### Sensor Front

Memantau area depan pengguna dan mendeteksi hambatan yang berada pada arah jalur berjalan sesuai sudut pemasangan sensor.

### Sensor Side

Memantau area samping sebagai tambahan informasi lingkungan dan potensi hambatan dari arah samping.

Penggunaan dua sensor bertujuan meningkatkan area pemantauan dibandingkan penggunaan satu sensor, tetapi tidak berarti seluruh lingkungan pengguna telah terdeteksi.

---

## 2.4 Buzzer

Buzzer berfungsi sebagai mekanisme feedback audio.

Pola buzzer dirancang berdasarkan tingkat bahaya:

- SAFE: buzzer tidak aktif.
- WARNING: bunyi berkala dengan interval lebih lambat.
- DANGER: bunyi berkala dengan interval lebih cepat.
- SENSOR ERROR: pola berbeda dari peringatan objek.

Pola feedback perlu diuji agar pengguna dapat membedakan setiap kondisi dengan mudah dan tidak mengalami kelebihan informasi suara.

---

## 2.5 Haptic Feedback

Haptic feedback merupakan mekanisme penyampaian informasi melalui getaran.

Dalam pengembangan Smart Blind Stick, motor vibrasi dapat digunakan sebagai alternatif atau pelengkap buzzer. Feedback haptic berpotensi memberikan informasi tanpa menambah suara yang dapat mengganggu persepsi suara lingkungan.

Implementasi motor vibrasi memerlukan rangkaian driver yang sesuai. GPIO ESP32 tidak boleh langsung digunakan untuk memberikan daya motor apabila arus motor melebihi kemampuan pin.

---

## 2.6 Human-Centered Design

Human-centered design merupakan pendekatan desain yang memperhatikan kebutuhan, kemampuan, pengalaman, serta keterbatasan manusia yang menggunakan suatu sistem.

Dalam Smart Blind Stick, pertimbangan human-centered design meliputi:

### Perbedaan kondisi penglihatan

Pengguna tunanetra dan low vision memiliki kondisi penglihatan yang beragam. Sistem perlu dirancang agar feedback tetap bermakna bagi pengguna dengan kondisi yang berbeda.

### Ketergantungan pada informasi suara

Lingkungan suara dapat membantu pengguna mengetahui aktivitas sekitar. Peringatan buzzer yang terlalu sering atau terlalu keras berpotensi mengganggu informasi suara lain.

### Kemudahan memahami feedback

Pola peringatan harus konsisten, sederhana, dan mudah dipelajari.

### Kenyamanan perangkat

Berat, keseimbangan, ukuran komponen, dan penempatan sensor berpengaruh terhadap kenyamanan penggunaan.

### Kesadaran keterbatasan alat

Pengguna harus memahami bahwa sistem hanya mendeteksi area tertentu dan tidak menjamin semua hambatan dapat teridentifikasi.

---

## 2.7 Internet of Things (IoT)

Internet of Things merupakan konsep integrasi perangkat fisik dengan jaringan komunikasi sehingga perangkat dapat mengirimkan dan menerima data untuk kebutuhan monitoring, pengelolaan, maupun interaksi jarak jauh.

Dalam proyek Smart Blind Stick, konsep IoT digunakan untuk menghubungkan ESP32 dengan web monitoring system melalui konektivitas Wi-Fi. Integrasi ini memungkinkan data yang dihasilkan perangkat, seperti jarak sensor, status deteksi bahaya, kondisi sensor, serta status konektivitas, dikirimkan ke sistem monitoring.

Data tersebut dapat ditampilkan melalui dashboard website sehingga kondisi perangkat dapat diamati tanpa harus mengakses perangkat secara langsung.

Implementasi IoT pada Smart Blind Stick difokuskan pada monitoring dan diagnostik. Fungsi utama pendeteksian hambatan dan pengendalian feedback tetap dilakukan secara lokal oleh ESP32. Pendekatan ini bertujuan mengurangi ketergantungan sistem terhadap konektivitas internet dalam menjalankan fungsi utama alat bantu.

---

## 2.8 Web Monitoring System

Web monitoring system merupakan antarmuka perangkat lunak yang digunakan untuk menampilkan informasi kondisi perangkat, data sensor, status operasional, dan histori kejadian.

Pada Smart Blind Stick, website berperan sebagai sarana monitoring tambahan yang terintegrasi dengan perangkat ESP32.

Dashboard monitoring dirancang untuk menampilkan informasi seperti:

- Jarak sensor depan dan samping.
- Tingkat bahaya.
- Status sensor.
- Status buzzer.
- Status motor vibrasi.
- Konektivitas Wi-Fi.
- Waktu terakhir perangkat mengirimkan data.
- Riwayat event.

Sistem monitoring dilengkapi dengan mekanisme identifikasi data yang sudah tidak diperbarui. Apabila perangkat tidak mengirimkan telemetry dalam periode tertentu, website menampilkan status offline atau stale data. Hal ini penting agar data terakhir yang diterima tidak disalahartikan sebagai kondisi perangkat saat ini.

---

## 2.9 Edge Processing dan Local Safety

Edge processing merupakan pendekatan pemrosesan data yang dilakukan langsung pada perangkat atau dekat dengan sumber data, tanpa harus selalu mengirimkan data ke server untuk diproses.

Dalam Smart Blind Stick, ESP32 melakukan pengukuran jarak, validasi data sensor, klasifikasi potensi bahaya, dan pengendalian feedback secara lokal.

Website monitoring hanya menerima informasi hasil pemrosesan dan status perangkat.

Pendekatan ini dipilih agar fungsi deteksi hambatan dan pemberian peringatan tetap berjalan meskipun perangkat kehilangan koneksi Wi-Fi atau layanan monitoring tidak dapat diakses.

Dengan demikian, sistem monitoring berfungsi sebagai layer observasi dan diagnostik, sedangkan fungsi utama assistive feedback tetap berada pada perangkat fisik.

---

# BAB III — METODOLOGI PENGEMBANGAN

## 3.1 Tahapan Pengembangan

Pengembangan Smart Blind Stick dilakukan melalui tahapan berikut:

### Tahap 1 — Identifikasi Kebutuhan

Mengidentifikasi permasalahan mobilitas, kebutuhan informasi tambahan, dan risiko yang mungkin muncul pada pengguna.

### Tahap 2 — Perancangan Arsitektur

Menentukan komponen utama, mapping GPIO, posisi sensor, mekanisme feedback, serta arsitektur komunikasi perangkat dan website.

### Tahap 3 — Perancangan Simulasi

Membangun prototype rangkaian dan logika sensor menggunakan simulator seperti Wokwi.

### Tahap 4 — Implementasi Firmware

Mengembangkan program ESP32 untuk pembacaan sensor, validasi data, klasifikasi jarak, feedback, error handling, dan konektivitas IoT.

### Tahap 5 — Pengembangan Website

Membangun website monitoring yang menyediakan dashboard, simulator, monitoring perangkat, diagnostik, dan event history.

### Tahap 6 — Implementasi Hardware

Merakit perangkat dengan ESP32, expansion board, sensor, buzzer, dan komponen tambahan.

### Tahap 7 — Integrasi IoT

Menghubungkan ESP32 dengan backend untuk mengirimkan telemetry dan event.

### Tahap 8 — Pengujian Fungsi

Melakukan pengujian kondisi normal, perubahan jarak, sensor timeout, konektivitas, dan kegagalan feedback.

### Tahap 9 — Evaluasi

Mengevaluasi respons sistem, ketepatan klasifikasi, kestabilan pembacaan, error handling, dan keterbatasan prototype.

---

## 3.2 Arsitektur Sistem

Sistem terdiri dari tiga bagian utama.

### Input

- Front Ultrasonic Sensor
- Side Ultrasonic Sensor

### Processing

- ESP32
- Validasi pembacaan
- Pengolahan jarak
- Hazard classification
- Error detection
- IoT communication

### Output

- Buzzer
- Vibration Motor
- Status LED (opsional)
- Web Monitoring
- Serial Monitor untuk debugging

---

## 3.3 Diagram Arsitektur Hardware

```text
         FRONT HC-SR04
               |
               |
         SIDE HC-SR04
               |
               v
             ESP32
    ┌─────────────────────┐
    │ Sensor Data         │
    │ Validation         │
    │ Distance Analysis  │
    │ Hazard Detection  │
    │ Error Handling    │
    │ Device Monitoring │
    └─────────────────────┘
         |           |
         v           v
      BUZZER      VIBRATION
      AUDIO        HAPTIC
         |
         v
     USER FEEDBACK
```

---

## 3.4 Arsitektur Integrasi Hardware dan Web Monitoring

Smart Blind Stick dikembangkan dengan arsitektur yang terdiri dari perangkat keras, embedded processing, komunikasi IoT, backend, database, dan web monitoring interface.

Perangkat keras menggunakan ESP32 sebagai mikrokontroler utama yang menerima data dari sensor ultrasonik depan dan samping. ESP32 melakukan pemrosesan data jarak dan menentukan kondisi bahaya secara lokal. Hasil pemrosesan digunakan untuk mengendalikan buzzer dan motor vibrasi.

Secara paralel, ESP32 menggunakan konektivitas Wi-Fi untuk mengirimkan telemetry ke backend. Backend bertugas menerima, menyimpan, dan menyediakan data perangkat kepada website monitoring. Website menampilkan informasi dalam bentuk dashboard, status perangkat, visualisasi sensor, dan event history.

Arsitektur ini memisahkan fungsi utama perangkat dengan fungsi monitoring. Ketika koneksi internet tidak tersedia, sistem deteksi dan feedback lokal tetap bekerja, sedangkan website menampilkan status perangkat offline dan informasi telemetry terakhir yang diterima.

### Diagram arsitektur

```text
        SMART BLIND STICK
   ┌─────────────────────────┐
   │ Front Ultrasonic Sensor │
   │ Side Ultrasonic Sensor  │
   └────────────┬────────────┘
                |
                v
         ┌───────────────┐
         │     ESP32     │
         │ Edge Processing│
         │ Hazard Logic  │
         │ Error Handling│
         └───────┬───────┘
                 |
       ┌─────────┴──────────┐
       |                    |
       v                    v
 LOCAL FEEDBACK        IoT TELEMETRY
 Buzzer/Haptic             Wi-Fi
       |                    |
       v                    v
    USER             BACKEND / API
                          |
                          v
                       DATABASE
                          |
                          v
                   WEB MONITORING
```

---

## 3.5 Rancangan Web Monitoring

Web monitoring system menyediakan beberapa fitur utama.

### A. Device Overview

Menampilkan identitas perangkat, status online/offline, uptime, waktu terakhir telemetry, dan kondisi sistem.

### B. Live Sensor Monitoring

Menampilkan nilai jarak sensor front dan side secara numerik dan visual.

### C. Hazard Monitoring

Menampilkan status SAFE, WARNING, DANGER, DEGRADED, dan SENSOR ERROR berdasarkan telemetry perangkat.

### D. Device Health

Menampilkan kondisi sensor, buzzer, haptic, Wi-Fi, dan status koneksi backend.

### E. Event History

Menampilkan riwayat obstacle detection, perubahan tingkat bahaya, sensor timeout, recovery, koneksi terputus, dan restart perangkat.

### F. Telemetry History

Menampilkan data pengukuran yang telah diterima backend untuk kebutuhan evaluasi sistem.

---

## 3.6 Arsitektur Data

Alur data sistem:

1. Sensor ultrasonik membaca jarak objek.
2. ESP32 memvalidasi hasil pengukuran.
3. ESP32 mengklasifikasikan tingkat bahaya.
4. ESP32 mengaktifkan feedback lokal.
5. ESP32 membentuk data telemetry.
6. Data dikirim melalui Wi-Fi.
7. Backend menerima telemetry.
8. Data disimpan pada database.
9. Website membaca data monitoring.
10. Dashboard memperbarui status perangkat dan sensor.

---

## 3.7 Integrasi Backend dan Database

Backend digunakan sebagai perantara penyimpanan dan distribusi data antara ESP32 dan website monitoring. Pada prototype, layanan backend dapat menggunakan platform cloud database yang menyediakan REST API dan dukungan realtime.

Database dirancang untuk menyimpan identitas perangkat, telemetry sensor, status kesehatan perangkat, serta event sistem. Struktur data dibuat agar dapat mendukung pengembangan monitoring satu maupun beberapa perangkat.

Komunikasi perangkat harus menggunakan mekanisme autentikasi yang sesuai. Credential dengan hak akses administrator tidak boleh disimpan di firmware ESP32 maupun frontend website. Akses database perlu dibatasi menggunakan kebijakan keamanan agar data hanya dapat dibaca atau ditulis oleh pihak yang memiliki izin.

---

## 3.8 Offline Handling dan Device Reliability

Sistem monitoring memiliki mekanisme untuk menangani gangguan konektivitas.

Apabila ESP32 kehilangan koneksi Wi-Fi, fungsi deteksi dan feedback tetap berjalan secara lokal. Perangkat akan melakukan upaya koneksi ulang tanpa menghentikan proses pembacaan sensor.

Apabila website tidak menerima telemetry dalam periode yang telah ditentukan, status perangkat ditampilkan sebagai offline atau stale. Dashboard mempertahankan informasi terakhir yang diterima, tetapi menandainya sebagai data historis sementara.

Pendekatan tersebut bertujuan mencegah pengguna monitoring mengambil kesimpulan berdasarkan data yang tidak lagi menggambarkan kondisi perangkat saat ini.

---

## 3.9 Rancangan GPIO

| Komponen | GPIO |
|---|---|
| Front Trigger | GPIO 5 |
| Front Echo | GPIO 4 |
| Side Trigger | GPIO 15 |
| Side Echo | GPIO 16 |
| Buzzer | GPIO 17 |
| Motor Vibrasi | GPIO 18 |
| LED | GPIO 19 |

Mapping merupakan konfigurasi usulan dan dapat disesuaikan pada tahap perakitan.

Catatan hardware:

HC-SR04 Echo umumnya menghasilkan sinyal 5V, sedangkan GPIO ESP32 menggunakan logic 3,3V. Gunakan voltage divider atau level shifter sebelum menghubungkan Echo ke ESP32.

---

## 3.10 Klasifikasi Tingkat Bahaya

Threshold awal yang digunakan dalam prototype:

| Status | Jarak | Tindakan |
|---|---|---|
| SAFE | > 150 cm | Tidak ada alert |
| WARNING | > 50–150 cm | Alert interval lambat |
| DANGER | 1–50 cm | Alert interval cepat |
| INVALID | Data tidak valid | Diagnostic alert |

Threshold merupakan nilai awal simulasi dan harus disesuaikan melalui pengujian.

---

## 3.11 Error Handling

Error handling merupakan bagian penting dalam sistem piranti cerdas untuk mencegah kegagalan perangkat menghasilkan informasi yang salah.

### A. Sensor Timeout

Apabila sensor tidak memberikan sinyal echo dalam waktu tertentu:

- Data ditandai invalid.
- Sensor dinyatakan tidak tersedia.
- Sistem tidak menganggap area tersebut aman.
- Pengguna mendapatkan peringatan gangguan.

### B. Invalid Distance

Pembacaan di luar batas kemampuan sensor:

- Ditolak sebagai data valid.
- Tidak digunakan untuk menentukan kondisi aman.
- Dicatat sebagai diagnostik.

### C. Sensor Failure

Apabila salah satu sensor gagal:

- Sensor lain tetap beroperasi jika memungkinkan.
- Sistem masuk ke degraded mode.
- Pengguna mendapatkan informasi bahwa coverage berkurang.

### D. Buzzer Failure

Apabila feedback audio tidak tersedia:

- Status audio ditandai gagal.
- Haptic dapat tetap digunakan apabila tersedia.
- Sistem memberikan informasi diagnostik.

### E. Haptic Failure

Apabila motor vibrasi gagal:

- Feedback audio tetap digunakan.
- Status haptic ditandai gagal.

### F. System Restart

Saat ESP32 restart:

- Sistem menjalankan initialization.
- Sensor diperiksa kembali.
- Status error diperbarui.
- Sistem tidak langsung menganggap perangkat dalam kondisi normal sebelum pemeriksaan selesai.

### G. Wi-Fi Failure

Apabila Wi-Fi terputus:

- Sensor tetap bekerja.
- Buzzer tetap bekerja.
- Haptic tetap bekerja.
- Telemetry ditandai gagal.
- ESP32 mencoba reconnect tanpa menghentikan sensor loop.

### H. Backend Failure

Apabila backend tidak tersedia:

- Fungsi lokal tetap berjalan.
- Telemetry retry dilakukan secara terkendali.
- Dashboard menunjukkan backend unavailable.

---

# BAB IV — RANCANGAN IMPLEMENTASI DAN PENGUJIAN

## 4.1 Daftar Komponen

| No | Komponen | Jumlah | Fungsi |
|---:|---|---:|---|
| 1 | ESP32 30P DOIT | 1 | Mikrokontroler |
| 2 | ESP32-DevKitC Expansion Board | 1 | Board ekspansi |
| 3 | HC-SR04 | 2 | Sensor jarak |
| 4 | Buzzer | 1 | Audio feedback |
| 5 | Breadboard | 1 | Prototyping |
| 6 | Jumper wires | Secukupnya | Wiring |
| 7 | Motor vibrasi | 1 (opsional) | Haptic feedback |
| 8 | Battery pack | 1 (pengembangan) | Power portable |
| 9 | Voltage divider / level shifter | 2 jalur Echo | Proteksi GPIO |

---

## 4.2 Rancangan Feedback

| Kondisi | Buzzer | Motor Vibrasi |
|---|---|---|
| SAFE | OFF | OFF |
| WARNING | Bunyi interval lambat | Getaran interval lambat |
| DANGER | Bunyi interval cepat | Getaran cepat |
| SENSOR ERROR | Pola error khusus | Pola error khusus |

Feedback harus konsisten dan mudah dibedakan.

---

## 4.3 Rancangan Monitoring Software

Website monitoring memiliki fitur:

| Fitur | Deskripsi |
|---|---|
| Dashboard | Ringkasan kondisi sistem |
| Live Sensor | Data sensor front dan side |
| Hazard Status | Kondisi SAFE/WARNING/DANGER |
| Device Health | Status sensor dan feedback |
| Connectivity | Wi-Fi/backend/device online |
| Event History | Riwayat kejadian |
| Telemetry History | Riwayat data sensor |
| Simulator | Simulasi sensor dan obstacle |
| Fault Injection | Simulasi kegagalan |
| Firmware View | Melihat program ESP32 |
| Documentation | Informasi teknis proyek |

---

## 4.4 Pengujian Prototype

Prototype akan diuji melalui beberapa skenario.

| Skenario | Kondisi | Ekspektasi |
|---|---|---|
| 1 | Tidak ada objek dekat | SAFE |
| 2 | Objek 150 cm | WARNING |
| 3 | Objek 100 cm | WARNING |
| 4 | Objek 50 cm | DANGER |
| 5 | Objek 25 cm | DANGER |
| 6 | Objek depan dekat, samping jauh | Front warning |
| 7 | Objek samping dekat, depan jauh | Side warning |
| 8 | Sensor timeout | SENSOR ERROR |
| 9 | Sensor kembali normal | Recovery |
| 10 | Buzzer gagal | Feedback degraded |
| 11 | Haptic gagal | Feedback degraded |
| 12 | Kedua sensor error | Critical degraded mode |
| 13 | Wi-Fi disconnect | Local system tetap berfungsi |
| 14 | Backend disconnect | Local system tetap berfungsi |
| 15 | Telemetry stale | Website menunjukkan stale/offline |
| 16 | ESP32 restart | Self-test dan status restart |
| 17 | Device reconnect | Monitoring kembali online |

---

## 4.5 Pengujian Monitoring IoT

| No | Pengujian | Kondisi | Expected Result |
|---:|---|---|---|
| 1 | Live telemetry | ESP32 mengirim data | Dashboard diperbarui |
| 2 | Danger event | Sensor mendeteksi objek dekat | Dashboard menunjukkan DANGER |
| 3 | Sensor error | Sensor timeout | Status ERROR tampil |
| 4 | Wi-Fi disconnect | ESP32 kehilangan Wi-Fi | Status koneksi berubah |
| 5 | Backend disconnect | Server tidak tersedia | Local alert tetap berfungsi |
| 6 | Stale telemetry | Data tidak masuk lagi | Status OFFLINE/STALE |
| 7 | Reconnection | Wi-Fi kembali | Status ONLINE kembali |
| 8 | ESP32 restart | Perangkat restart | Uptime reset dan event restart |
| 9 | Simulation mode | Data simulasi dikirim | Ditandai SIMULATED |
| 10 | Live mode | ESP32 fisik terhubung | Ditandai ESP32 LIVE |

---

## 4.6 Parameter Evaluasi

Parameter yang akan diamati:

### 1. Akurasi pengukuran jarak

Membandingkan jarak sensor dengan jarak referensi.

### 2. Respons sistem

Mengamati waktu dari perubahan jarak sampai perubahan status feedback.

### 3. Konsistensi klasifikasi

Memastikan jarak pada rentang tertentu menghasilkan status yang sesuai.

### 4. False alert

Mengamati apakah sistem memberikan peringatan pada kondisi yang seharusnya tidak memicu alert.

### 5. Missed detection

Mengamati kondisi ketika objek seharusnya terdeteksi tetapi sistem tidak memberikan peringatan.

### 6. Error handling

Memastikan kondisi sensor gagal tidak diinterpretasikan sebagai kondisi aman.

### 7. Feedback usability

Mengamati apakah pola feedback dapat dibedakan dengan mudah pada pengujian yang sesuai.

### 8. Monitoring reliability

Mengamati kestabilan pengiriman telemetry dan ketepatan status online/offline.

### 9. Data freshness

Memastikan website dapat membedakan data terbaru dan data yang sudah stale.

---

# BAB V — RENCANA PENGEMBANGAN

## 5.1 Tahapan Pengembangan

| Tahap | Kegiatan | Output |
|---|---|---|
| 1 | Analisis kebutuhan | Identifikasi kebutuhan dan risiko |
| 2 | Desain sistem | Arsitektur dan GPIO mapping |
| 3 | Simulasi | Prototype Wokwi |
| 4 | Firmware | Program ESP32 |
| 5 | Simulator website | Interactive hardware simulation |
| 6 | Hardware assembly | Rangkaian fisik |
| 7 | Monitoring software | Dashboard monitoring |
| 8 | Integrasi IoT | Telemetry backend |
| 9 | Functional testing | Hasil pengujian sensor |
| 10 | Error testing | Hasil pengujian failure scenarios |
| 11 | Evaluation | Evaluasi performa sistem |
| 12 | Documentation | Laporan dan dokumentasi |

---

## 5.2 Rencana Pengembangan Lanjutan

Fitur yang dapat dikembangkan di masa depan:

- Haptic feedback yang lebih ergonomis.
- Deteksi tangga atau permukaan turun menggunakan sensor tambahan.
- Deteksi overhead obstacle.
- Sensor water detection.
- Low battery warning.
- GPS untuk lokasi.
- Voice feedback.
- Adaptive alert.
- Data logging.
- Sensor fusion.
- Kalibrasi sesuai lingkungan.
- Monitoring multi-device.
- Notifikasi kondisi perangkat.
- Evaluasi usability bersama pengguna dan ahli orientasi mobilitas.

Fitur tersebut tidak semuanya menjadi scope prototype awal.

---

# BAB VI — PENUTUP

## 6.1 Kesimpulan

Smart Blind Stick merupakan proyek piranti cerdas yang mengintegrasikan ESP32, sensor ultrasonik, dan mekanisme feedback untuk mengeksplorasi pengembangan alat bantu mobilitas bagi individu tunanetra dan low vision.

Proyek ini dirancang tidak hanya untuk mendeteksi hambatan, tetapi juga memperhatikan pengolahan data sensor, klasifikasi potensi bahaya, feedback yang mudah dipahami, serta mekanisme error handling ketika komponen mengalami gangguan. Pendekatan multi-zone diharapkan memberikan informasi tambahan dari area depan dan samping sesuai cakupan sensor.

Integrasi dengan web monitoring system memperluas fungsi prototype dengan menyediakan pemantauan data sensor, status bahaya, kesehatan perangkat, konektivitas, serta histori kejadian. Melalui konektivitas IoT, perangkat dapat mengirimkan telemetry kepada backend untuk ditampilkan pada dashboard website. Fungsi utama deteksi dan feedback tetap diproses secara lokal pada ESP32 agar tidak bergantung pada koneksi internet.

Dengan mempertimbangkan keterbatasan sensor ultrasonik dan karakteristik pengguna, prototype ini diharapkan dapat menjadi dasar pembelajaran dan eksplorasi assistive technology yang lebih inklusif. Pengembangan selanjutnya memerlukan pengujian teknis lebih lanjut, evaluasi ergonomi, serta validasi penggunaan yang sesuai sebelum digunakan dalam lingkungan nyata.

## 6.2 Harapan

Melalui proyek ini, diharapkan mahasiswa mampu mengembangkan sistem piranti cerdas yang tidak hanya berorientasi pada implementasi teknologi, tetapi juga pada reliability, usability, safety, accessibility, dan kontribusi sosial.

Smart Blind Stick diharapkan menjadi contoh penerapan embedded system dan IoT yang berangkat dari permasalahan nyata serta memiliki ruang pengembangan untuk meningkatkan kualitas dan manfaat teknologi bagi masyarakat.

---

# REFERENSI PROTOTYPE AWAL

1. GitHub — Smart Blind Stick ESP32 Project  
   https://github.com/NVElakkiya-2802/Smart-BlindStick-ESP32

2. Wokwi — Smart Blind Stick Using ESP32 Simulation  
   https://wokwi.com/projects/406115487254651905

Referensi tersebut digunakan sebagai inspirasi rancangan awal prototype, bukan sebagai bukti validasi keselamatan atau usability sistem.