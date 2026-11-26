/**
 * ============================================================================
 * SMART BLIND STICK — CENTRAL CONFIGURATION & TEST SCENARIOS (js/config.js)
 * ============================================================================
 * Sources:
 *  - docs/dokumen-spesifikasi/Dokumen Spesifikasi Project.md
 *  - docs/proposal/Proposal.md
 * ============================================================================
 */
(function () {
  window.SBS = window.SBS || {};

  const Config = {
    project: {
      name: 'SMART BLIND STICK',
      subtitle: 'Intelligent Multi-Zone Obstacle Detection, Assistive Feedback & IoT Monitoring System',
      course: 'Piranti Cerdas — Program Studi Informatika, Universitas Muhammadiyah Malang',
      deviceId: 'blindstick-esp32-01',
      deviceName: 'Smart Blind Stick Prototype #1',
      firmwareVersion: '1.0.0',
      hardwareTarget: 'ESP32 30P DOIT + Expansion Board'
    },

    // GPIO Pin Mapping (Spec §21 & Proposal §3.9)
    gpio: [
      { component: 'Front HC-SR04 Trigger', pin: 'GPIO 5', gpioNum: 5, direction: 'OUTPUT', logic: '3.3V Digital', safety: '10 µs trigger pulse' },
      { component: 'Front HC-SR04 Echo', pin: 'GPIO 4', gpioNum: 4, direction: 'INPUT', logic: '5V -> 3.3V', safety: 'Wajib Voltage Divider (1kΩ / 2kΩ) atau Level Shifter' },
      { component: 'Side HC-SR04 Trigger', pin: 'GPIO 15', gpioNum: 15, direction: 'OUTPUT', logic: '3.3V Digital', safety: '10 µs trigger pulse' },
      { component: 'Side HC-SR04 Echo', pin: 'GPIO 16', gpioNum: 16, direction: 'INPUT', logic: '5V -> 3.3V', safety: 'Wajib Voltage Divider (1kΩ / 2kΩ) atau Level Shifter' },
      { component: 'Buzzer Audio', pin: 'GPIO 17', gpioNum: 17, direction: 'OUTPUT', logic: '3.3V PWM/Digital', safety: 'Gunakan transistor jika arus > 20 mA' },
      { component: 'Vibration Motor (Haptic)', pin: 'GPIO 18', gpioNum: 18, direction: 'OUTPUT', logic: '3.3V Digital/PWM', safety: 'Wajib NPN Transistor / MOSFET Driver + Flyback Diode' },
      { component: 'Status LED Indicator', pin: 'GPIO 19', gpioNum: 19, direction: 'OUTPUT', logic: '3.3V Digital', safety: 'Resistor seri 220Ω–330Ω' }
    ],

    // Default Configurable Thresholds (Spec §9 & Proposal §3.10)
    thresholds: {
      warningMaxCm: 150, // SAFE: > 150 cm, WARNING: 51 - 150 cm
      dangerMaxCm: 50,   // DANGER: 1 - 50 cm
      minValidCm: 1,     // Valid lower bound
      maxValidCm: 400    // Valid HC-SR04 upper bound
    },

    // Distance Presets for Front & Side Controls (Spec §8)
    distancePresets: [
      { label: 'Clear Path', value: 260 },
      { label: '200 cm', value: 200 },
      { label: '150 cm', value: 150 },
      { label: '100 cm', value: 100 },
      { label: '50 cm', value: 50 },
      { label: '25 cm', value: 25 },
      { label: '10 cm', value: 10 }
    ],

    // Timing & Freshness Settings
    timing: {
      telemetryIntervalMs: 2500,
      staleThresholdSec: 15,
      offlineThresholdSec: 30
    },

    // Fault Injection Definitions (Spec §12 & Master Prompt §7.5)
    faultCatalog: [
      {
        id: 'frontTimeout',
        title: 'Front Sensor Timeout',
        category: 'Sensor Front',
        desc: 'Echo pulse tidak kembali (pulseIn = 0 / >25ms). Jarak menjadi NULL (bukan 0 cm atau SAFE).',
        impact: 'Front status = ERROR, Sistem masuk DEGRADED MODE, Side sensor tetap aktif.'
      },
      {
        id: 'sideTimeout',
        title: 'Side Sensor Timeout',
        category: 'Sensor Side',
        desc: 'Echo pulse sensor samping timeout. Area samping tidak terpantau.',
        impact: 'Side status = ERROR, Sistem masuk DEGRADED MODE, Front sensor tetap aktif.'
      },
      {
        id: 'frontDisconnected',
        title: 'Front Sensor Disconnected',
        category: 'Sensor Front',
        desc: 'Kabel VCC/Trig/Echo sensor depan terlepas pada breadboard.',
        impact: 'Front health = ERROR, coverage depan hilang, memicu peringatan diagnostik.'
      },
      {
        id: 'sideDisconnected',
        title: 'Side Sensor Disconnected',
        category: 'Sensor Side',
        desc: 'Kabel sensor samping terlepas atau gagal inisialisasi.',
        impact: 'Side health = ERROR, coverage samping hilang, sistem DEGRADED.'
      },
      {
        id: 'frontInvalid',
        title: 'Front Invalid Reading (Out of Range)',
        category: 'Validasi Data',
        desc: 'Sensor depan mengirim nilai tidak valid (< 1 cm, > 400 cm, atau NaN).',
        impact: 'Data ditolak oleh validator, status sensor INVALID/ERROR.'
      },
      {
        id: 'sideInvalid',
        title: 'Side Invalid Reading (Out of Range)',
        category: 'Validasi Data',
        desc: 'Sensor samping mengirim nilai di luar batas spesifikasi HC-SR04.',
        impact: 'Data ditolak oleh validator, status sensor INVALID/ERROR.'
      },
      {
        id: 'sensorStuck',
        title: 'Sensor Stuck / Frozen Reading',
        category: 'Validasi Data',
        desc: 'Pembacaan sensor membeku (stuck) dan tidak merespons perubahan fisik.',
        impact: 'Health monitor mendeteksi pembacaan statis abnormal dan menandai sensor WARNING/ERROR.'
      },
      {
        id: 'buzzerFailure',
        title: 'Buzzer Hardware Failure',
        category: 'Feedback',
        desc: 'Komponen buzzer putus atau rangkaian GPIO 17 gagal.',
        impact: 'Audio status = FAILED. Sistem melakukan fallback penuh ke Haptic Vibration.'
      },
      {
        id: 'hapticFailure',
        title: 'Haptic Motor Failure',
        category: 'Feedback',
        desc: 'Motor vibrasi atau driver transistor GPIO 18 mengalami kegagalan.',
        impact: 'Haptic status = FAILED. Feedback audio buzzer tetap beroperasi.'
      },
      {
        id: 'wifiDisconnected',
        title: 'Wi-Fi Disconnected',
        category: 'Konektivitas IoT',
        desc: 'ESP32 kehilangan sinyal Wi-Fi. Reconnect berjalan non-blocking.',
        impact: 'Deteksi sensor & feedback lokal TETAP BERJALAN 100%. Telemetry tertunda (OFFLINE).'
      },
      {
        id: 'backendDisconnected',
        title: 'Backend / Supabase Unavailable',
        category: 'Konektivitas IoT',
        desc: 'Wi-Fi terhubung tetapi REST API / Database tidak merespons (HTTP 503/Timeout).',
        impact: 'Edge processing lokal tidak terganggu. Status backend = ERROR/UNAVAILABLE.'
      },
      {
        id: 'telemetryStale',
        title: 'Telemetry Stale (Delayed Data)',
        category: 'Monitoring',
        desc: 'Tidak ada paket telemetry baru selama > 15 detik.',
        impact: 'Dashboard menandai data sebagai STALE / LAST KNOWN DATA agar tidak menyesatkan.'
      }
    ],

    // 15 Official Test Scenarios (Spec §25 & Proposal §4.4)
    testScenarios: [
      {
        id: 1,
        name: '1. Jalur Terbuka (Clear Path)',
        desc: 'Tidak ada hambatan di area depan maupun samping (> 150 cm).',
        setup: { frontCm: 260, sideCm: 250, faults: {} },
        expectedText: 'Overall: SAFE | Front: SAFE | Side: SAFE | Buzzer: OFF | Haptic: OFF',
        verify: (st) => st.overallHazard === 'SAFE' && st.front.status === 'SAFE' && st.side.status === 'SAFE' && !st.buzzer.active && !st.haptic.active
      },
      {
        id: 2,
        name: '2. Objek Mendekat dari Depan (100 cm)',
        desc: 'Objek berada pada jarak waspada (WARNING: 51–150 cm) di depan.',
        setup: { frontCm: 100, sideCm: 240, faults: {} },
        expectedText: 'Overall: WARNING | Sumber: FRONT | Buzzer: SLOW BEEP | Haptic: SLOW PULSE',
        verify: (st) => st.overallHazard === 'WARNING' && st.front.status === 'WARNING' && st.side.status === 'SAFE' && st.buzzer.pattern === 'SLOW_BEEP'
      },
      {
        id: 3,
        name: '3. Objek Sangat Dekat (25 cm)',
        desc: 'Objek berada di zona bahaya kritis (DANGER: 1–50 cm) di depan.',
        setup: { frontCm: 25, sideCm: 220, faults: {} },
        expectedText: 'Overall: DANGER | Sumber: FRONT | Buzzer: FAST BEEP | Haptic: FAST PULSE',
        verify: (st) => st.overallHazard === 'DANGER' && st.front.status === 'DANGER' && st.buzzer.pattern === 'FAST_BEEP' && st.haptic.pattern === 'FAST_PULSE'
      },
      {
        id: 4,
        name: '4. Objek Depan dan Samping Simultan',
        desc: 'Objek depan 110 cm (WARNING) dan objek samping 35 cm (DANGER).',
        setup: { frontCm: 110, sideCm: 35, faults: {} },
        expectedText: 'Overall: DANGER (Prioritas tertinggi) | Front: WARNING | Side: DANGER',
        verify: (st) => st.overallHazard === 'DANGER' && st.front.status === 'WARNING' && st.side.status === 'DANGER'
      },
      {
        id: 5,
        name: '5. Objek Samping (Side Warning 95 cm)',
        desc: 'Jalur depan aman (250 cm), terdapat hambatan di samping (95 cm).',
        setup: { frontCm: 250, sideCm: 95, faults: {} },
        expectedText: 'Overall: WARNING | Sumber: SIDE | Front: SAFE | Side: WARNING',
        verify: (st) => st.overallHazard === 'WARNING' && st.front.status === 'SAFE' && st.side.status === 'WARNING'
      },
      {
        id: 6,
        name: '6. Sensor Depan Error (Timeout)',
        desc: 'Sensor depan mengalami timeout, sensor samping normal (220 cm).',
        setup: { frontCm: 200, sideCm: 220, faults: { frontTimeout: true } },
        expectedText: 'Overall: DEGRADED (Bukan SAFE!) | Front: ERROR/NULL | Side: SAFE (Tetap aktif)',
        verify: (st) => st.overallHazard === 'DEGRADED' && st.front.health === 'ERROR' && st.front.validCm === null && st.side.health === 'HEALTHY'
      },
      {
        id: 7,
        name: '7. Sensor Samping Error (Timeout)',
        desc: 'Sensor samping mengalami timeout, sensor depan mendeteksi objek 120 cm.',
        setup: { frontCm: 120, sideCm: 200, faults: { sideTimeout: true } },
        expectedText: 'Overall: WARNING (Mode DEGRADED) | Front: WARNING | Side: ERROR/NULL',
        verify: (st) => st.overallHazard === 'WARNING' && st.isDegraded === true && st.front.status === 'WARNING' && st.side.health === 'ERROR'
      },
      {
        id: 8,
        name: '8. Kedua Sensor Error (Critical Failure)',
        desc: 'Sensor depan dan samping mengalami kegagalan secara bersamaan.',
        setup: { frontCm: 200, sideCm: 200, faults: { frontTimeout: true, sideDisconnected: true } },
        expectedText: 'Overall: SENSOR ERROR | Pola Feedback: DIAGNOSTIC ALERT (Bukan SAFE)',
        verify: (st) => st.overallHazard === 'SENSOR ERROR' && st.front.health === 'ERROR' && st.side.health === 'ERROR' && st.buzzer.pattern === 'DIAGNOSTIC_BEEP'
      },
      {
        id: 9,
        name: '9. Buzzer Failure pada Kondisi Bahaya',
        desc: 'Objek dekat (40 cm), tetapi komponen buzzer mengalami kerusakan.',
        setup: { frontCm: 40, sideCm: 200, faults: { buzzerFailure: true } },
        expectedText: 'Overall: DANGER | Buzzer: FAILED | Fallback Haptic: FAST PULSE (Aktif)',
        verify: (st) => st.overallHazard === 'DANGER' && st.buzzer.health === 'FAILED' && !st.buzzer.active && st.haptic.active
      },
      {
        id: 10,
        name: '10. Haptic Failure pada Kondisi Waspada',
        desc: 'Objek 90 cm, tetapi motor vibrasi mengalami kegagalan.',
        setup: { frontCm: 90, sideCm: 200, faults: { hapticFailure: true } },
        expectedText: 'Overall: WARNING | Haptic: FAILED | Fallback Buzzer: SLOW BEEP (Aktif)',
        verify: (st) => st.overallHazard === 'WARNING' && st.haptic.health === 'FAILED' && !st.haptic.active && st.buzzer.active
      },
      {
        id: 11,
        name: '11. Wi-Fi Disconnected (Local Safety Test)',
        desc: 'Koneksi Wi-Fi terputus saat ada objek bahaya (30 cm) di depan.',
        setup: { frontCm: 30, sideCm: 180, faults: { wifiDisconnected: true } },
        expectedText: 'Local Detection: DANGER & Feedback AKTIF | Wi-Fi: DISCONNECTED',
        verify: (st) => st.overallHazard === 'DANGER' && st.buzzer.active && st.connectivity.wifiStatus === 'DISCONNECTED'
      },
      {
        id: 12,
        name: '12. Backend Disconnected',
        desc: 'Wi-Fi terhubung namun server Supabase/API tidak dapat diakses.',
        setup: { frontCm: 115, sideCm: 210, faults: { backendDisconnected: true } },
        expectedText: 'Local Detection: WARNING & Feedback AKTIF | Backend: UNAVAILABLE',
        verify: (st) => st.overallHazard === 'WARNING' && st.buzzer.active && st.connectivity.backendStatus === 'UNAVAILABLE'
      },
      {
        id: 13,
        name: '13. Device Restart & Self-Test',
        desc: 'ESP32 melakukan reboot, inisialisasi GPIO, dan self-test sensor.',
        setup: { frontCm: 210, sideCm: 210, faults: {}, triggerRestart: true },
        expectedText: 'Uptime di-reset, Self-Test dijalankan, semua sensor HEALTHY & SAFE',
        verify: (st) => st.overallHazard === 'SAFE' && st.front.health === 'HEALTHY' && st.side.health === 'HEALTHY' && st.uptimeSeconds < 30
      },
      {
        id: 14,
        name: '14. Sensor Recovery dari Kondisi Error',
        desc: 'Sensor yang sebelumnya timeout berhasil pulih dan kembali membaca jarak valid.',
        setup: { frontCm: 140, sideCm: 220, faults: {} },
        expectedText: 'Front Sensor: HEALTHY (WARNING 140 cm) | Degraded Mode Cleared',
        verify: (st) => st.front.health === 'HEALTHY' && st.side.health === 'HEALTHY' && !st.isDegraded && st.overallHazard === 'WARNING'
      },
      {
        id: 15,
        name: '15. Internet & Telemetry Recovery',
        desc: 'Koneksi Wi-Fi dan Backend kembali pulih setelah gangguan jaringan.',
        setup: { frontCm: 230, sideCm: 240, faults: {} },
        expectedText: 'Wi-Fi: CONNECTED | Backend: CONNECTED | Freshness: FRESH (ONLINE)',
        verify: (st) => st.connectivity.wifiStatus === 'CONNECTED' && st.connectivity.backendStatus === 'CONNECTED' && st.connectivity.freshnessState === 'FRESH'
      }
    ]
  };

  window.SBS.Config = Config;
})();
