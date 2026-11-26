/**
 * ============================================================================
 * SMART BLIND STICK — CENTRAL APPLICATION STATE & HAZARD ENGINE (js/state/store.js)
 * ============================================================================
 * Manages:
 *  1. Strict separation between SIMULATION MODE and LIVE DEVICE MODE
 *  2. Multi-sensor validation, fault injection, and hazard classification
 *  3. Feedback determination (Buzzer, Haptic, Status LED)
 *  4. Connectivity, Freshness, Uptime, and Recovery state transitions
 * ============================================================================
 */
(function () {
  window.SBS = window.SBS || {};

  const Config = window.SBS.Config;

  const state = {
    activeTab: 'dashboard',
    mode: 'SIMULATED', // 'SIMULATED' or 'LIVE'

    // Simulation State
    sim: {
      running: true,
      autoWalk: false,
      autoWalkPhase: 0,
      restartStage: null, // null | 'BOOTING' | 'SELF_TEST' | 'SENSOR_INIT'
      frontInputCm: 220,
      sideInputCm: 240,
      hapticEnabled: true,
      uptimeSeconds: 0,
      lastTelemetryEpoch: Date.now(),
      activeScenarioId: 1,
      thresholds: {
        warningMaxCm: Config.thresholds.warningMaxCm,
        dangerMaxCm: Config.thresholds.dangerMaxCm
      },
      faults: {
        frontTimeout: false,
        sideTimeout: false,
        frontDisconnected: false,
        sideDisconnected: false,
        frontInvalid: false,
        sideInvalid: false,
        sensorStuck: false,
        buzzerFailure: false,
        hapticFailure: false,
        wifiDisconnected: false,
        backendDisconnected: false,
        telemetryStale: false
      },
      computed: null
    },

    // Live ESP32 Device State (Never populated with fake simulation values!)
    live: {
      configured: false,
      supabaseUrl: localStorage.getItem('sbs_supabase_url') || '',
      supabaseAnonKey: localStorage.getItem('sbs_supabase_key') || '',
      deviceId: localStorage.getItem('sbs_device_id') || Config.project.deviceId,
      connectionState: 'OFFLINE', // 'ONLINE' | 'CONNECTING' | 'RECONNECTING' | 'STALE' | 'OFFLINE' | 'ERROR'
      lastError: null,
      lastReceivedEpoch: null,
      lastPayload: null,
      computed: null
    }
  };

  const subscribers = [];
  let prevComputedSnapshot = null;

  /**
   * Classify a single ultrasonic sensor reading given active faults & thresholds
   */
  function evaluateSensor(zoneName, rawCm, faults, thresholds) {
    const isFront = zoneName === 'FRONT';
    const timeoutFault = isFront ? faults.frontTimeout : faults.sideTimeout;
    const discFault = isFront ? faults.frontDisconnected : faults.sideDisconnected;
    const invalidFault = isFront ? faults.frontInvalid : faults.sideInvalid;
    const stuckFault = faults.sensorStuck;

    if (discFault) {
      return {
        zone: zoneName,
        rawCm: rawCm,
        validCm: null,
        status: 'INVALID',
        sensorStatusCode: 'DISCONNECTED',
        health: 'ERROR',
        errorReason: `Sensor ${zoneName} tidak terhubung (kabel Trigger/Echo lepas).`
      };
    }

    if (timeoutFault) {
      return {
        zone: zoneName,
        rawCm: 0,
        validCm: null,
        status: 'INVALID',
        sensorStatusCode: 'TIMEOUT',
        health: 'ERROR',
        errorReason: `Sensor ${zoneName} Echo Timeout (>25.000 µs). Jarak ditandai NULL (bukan 0 cm / SAFE).`
      };
    }

    if (invalidFault || typeof rawCm !== 'number' || isNaN(rawCm) || rawCm < Config.thresholds.minValidCm || rawCm > Config.thresholds.maxValidCm) {
      return {
        zone: zoneName,
        rawCm: rawCm,
        validCm: null,
        status: 'INVALID',
        sensorStatusCode: 'INVALID_READING',
        health: 'ERROR',
        errorReason: `Pembacaan sensor ${zoneName} di luar batas valid HC-SR04 (1–400 cm).`
      };
    }

    if (stuckFault) {
      return {
        zone: zoneName,
        rawCm: rawCm,
        validCm: null,
        status: 'INVALID',
        sensorStatusCode: 'STUCK',
        health: 'ERROR',
        errorReason: `Pembacaan sensor ${zoneName} membeku (stuck reading fault terdeteksi).`
      };
    }

    // Valid sensor reading: classify against thresholds
    let hazardStatus = 'SAFE';
    if (rawCm <= thresholds.dangerMaxCm) {
      hazardStatus = 'DANGER';
    } else if (rawCm <= thresholds.warningMaxCm) {
      hazardStatus = 'WARNING';
    }

    return {
      zone: zoneName,
      rawCm: Math.round(rawCm),
      validCm: Math.round(rawCm),
      status: hazardStatus,
      sensorStatusCode: 'OK',
      health: 'HEALTHY',
      errorReason: null
    };
  }

  /**
   * Compute full system state from sensor inputs and fault flags
   */
  function computeSimulationState() {
    const sim = state.sim;
    const f = sim.faults;
    const t = sim.thresholds;

    const front = evaluateSensor('FRONT', sim.frontInputCm, f, t);
    const side = evaluateSensor('SIDE', sim.sideInputCm, f, t);

    const frontFailed = front.health !== 'HEALTHY';
    const sideFailed = side.health !== 'HEALTHY';
    const bothFailed = frontFailed && sideFailed;
    const oneFailed = (frontFailed || sideFailed) && !bothFailed;

    let overallHazard = 'SAFE';
    let hazardSource = 'NONE';
    let hazardReason = 'Area depan dan samping aman (> ' + t.warningMaxCm + ' cm).';
    let isDegraded = false;

    if (bothFailed) {
      overallHazard = 'SENSOR ERROR';
      isDegraded = true;
      hazardSource = 'BOTH_SENSORS_FAILED';
      hazardReason = 'CRITICAL: Kedua sensor (Front & Side) gagal! Jangan menganggap area aman.';
    } else if (oneFailed) {
      isDegraded = true;
      const healthySensor = frontFailed ? side : front;
      const failedName = frontFailed ? 'Depan (Front)' : 'Samping (Side)';
      const healthyName = frontFailed ? 'Samping (Side)' : 'Depan (Front)';

      if (healthySensor.status === 'DANGER') {
        overallHazard = 'DANGER';
        hazardSource = healthySensor.zone + ' (+DEGRADED)';
        hazardReason = `BAHAYA pada sensor ${healthyName} (${healthySensor.validCm} cm) & Sensor ${failedName} ERROR (Degraded Mode).`;
      } else if (healthySensor.status === 'WARNING') {
        overallHazard = 'WARNING';
        hazardSource = healthySensor.zone + ' (+DEGRADED)';
        hazardReason = `WASPADA pada sensor ${healthyName} (${healthySensor.validCm} cm) & Sensor ${failedName} ERROR (Degraded Mode).`;
      } else {
        // Healthy sensor is SAFE, but one sensor is ERROR -> Overall MUST be DEGRADED, never SAFE!
        overallHazard = 'DEGRADED';
        hazardSource = (frontFailed ? 'FRONT_ERROR' : 'SIDE_ERROR');
        hazardReason = `DEGRADED MODE: Sensor ${failedName} tidak tersedia! Hanya sensor ${healthyName} yang berfungsi (${healthySensor.validCm} cm).`;
      }
    } else {
      // Both sensors are HEALTHY -> Priority: DANGER > WARNING > SAFE
      if (front.status === 'DANGER' && side.status === 'DANGER') {
        overallHazard = 'DANGER';
        hazardSource = 'FRONT & SIDE';
        hazardReason = `BAHAYA GANDA: Hambatan dekat di Depan (${front.validCm} cm) dan Samping (${side.validCm} cm)!`;
      } else if (front.status === 'DANGER') {
        overallHazard = 'DANGER';
        hazardSource = 'FRONT';
        hazardReason = `BAHAYA DEPAN: Hambatan sangat dekat di jalur depan (${front.validCm} cm ≤ ${t.dangerMaxCm} cm)!`;
      } else if (side.status === 'DANGER') {
        overallHazard = 'DANGER';
        hazardSource = 'SIDE';
        hazardReason = `BAHAYA SAMPING: Hambatan sangat dekat di area samping (${side.validCm} cm ≤ ${t.dangerMaxCm} cm)!`;
      } else if (front.status === 'WARNING' && side.status === 'WARNING') {
        overallHazard = 'WARNING';
        hazardSource = 'FRONT & SIDE';
        hazardReason = `WASPADA GANDA: Hambatan terdeteksi di Depan (${front.validCm} cm) dan Samping (${side.validCm} cm).`;
      } else if (front.status === 'WARNING') {
        overallHazard = 'WARNING';
        hazardSource = 'FRONT';
        hazardReason = `WASPADA DEPAN: Objek terdeteksi pada jarak ${front.validCm} cm di depan.`;
      } else if (side.status === 'WARNING') {
        overallHazard = 'WARNING';
        hazardSource = 'SIDE';
        hazardReason = `WASPADA SAMPING: Objek terdeteksi pada jarak ${side.validCm} cm di samping.`;
      } else {
        overallHazard = 'SAFE';
        hazardSource = 'NONE';
        hazardReason = `JALUR AMAN: Front (${front.validCm} cm) & Side (${side.validCm} cm) berada di atas ambang ${t.warningMaxCm} cm.`;
      }
    }

    // Determine desired feedback pattern
    let desiredBuzzerPattern = 'OFF';
    let desiredHapticPattern = 'OFF';

    if (overallHazard === 'DANGER') {
      desiredBuzzerPattern = 'FAST_BEEP';
      desiredHapticPattern = 'FAST_PULSE';
    } else if (overallHazard === 'WARNING') {
      desiredBuzzerPattern = 'SLOW_BEEP';
      desiredHapticPattern = 'SLOW_PULSE';
    } else if (overallHazard === 'SENSOR ERROR' || overallHazard === 'DEGRADED') {
      desiredBuzzerPattern = 'DIAGNOSTIC_BEEP';
      desiredHapticPattern = 'DIAGNOSTIC_PULSE';
    }

    // Apply actuator fault checks
    const buzzerHealth = f.buzzerFailure ? 'FAILED' : 'HEALTHY';
    const buzzerActive = !f.buzzerFailure && desiredBuzzerPattern !== 'OFF';
    const buzzerStatus = f.buzzerFailure ? 'ERROR' : (buzzerActive ? 'ACTIVE' : 'STANDBY');

    const hapticHealth = f.hapticFailure ? 'FAILED' : 'HEALTHY';
    const hapticActive = sim.hapticEnabled && !f.hapticFailure && desiredHapticPattern !== 'OFF';
    const hapticStatus = f.hapticFailure ? 'ERROR' : (!sim.hapticEnabled ? 'DISABLED' : (hapticActive ? 'ACTIVE' : 'STANDBY'));

    if (f.buzzerFailure || f.hapticFailure) {
      isDegraded = true;
    }

    // Connectivity & Freshness
    const wifiStatus = f.wifiDisconnected ? 'DISCONNECTED' : 'CONNECTED';
    const backendStatus = (f.wifiDisconnected || f.backendDisconnected) ? 'UNAVAILABLE' : 'CONNECTED';

    const now = Date.now();
    if (!f.wifiDisconnected && !f.backendDisconnected && !f.telemetryStale && sim.running) {
      sim.lastTelemetryEpoch = now;
    } else if (f.telemetryStale && (now - sim.lastTelemetryEpoch) < 18000) {
      sim.lastTelemetryEpoch = now - 18000;
    }

    const secSinceTelemetry = Math.max(0, Math.round((now - sim.lastTelemetryEpoch) / 1000));
    let freshnessState = 'FRESH';
    let deviceOnlineState = 'ONLINE';

    if (sim.restartStage) {
      deviceOnlineState = 'CONNECTING';
      freshnessState = 'RESTARTING';
    } else if (f.wifiDisconnected) {
      deviceOnlineState = 'OFFLINE';
      freshnessState = 'OFFLINE';
    } else if (f.backendDisconnected) {
      deviceOnlineState = 'DEGRADED';
      freshnessState = 'BACKEND_ERROR';
    } else if (f.telemetryStale || secSinceTelemetry >= Config.timing.staleThresholdSec) {
      deviceOnlineState = 'STALE DATA';
      freshnessState = 'STALE';
    } else if (isDegraded || overallHazard === 'SENSOR ERROR') {
      deviceOnlineState = 'DEGRADED';
    }

    const computed = {
      sourceLabel: 'SIMULATED',
      deviceId: Config.project.deviceId,
      deviceName: Config.project.deviceName,
      firmwareVersion: Config.project.firmwareVersion,
      restartStage: sim.restartStage,
      front,
      side,
      overallHazard,
      isDegraded,
      hazardSource,
      hazardReason,
      buzzer: {
        health: buzzerHealth,
        status: buzzerStatus,
        pattern: f.buzzerFailure ? 'FAILED' : desiredBuzzerPattern,
        active: buzzerActive
      },
      haptic: {
        enabled: sim.hapticEnabled,
        health: hapticHealth,
        status: hapticStatus,
        pattern: f.hapticFailure ? 'FAILED' : desiredHapticPattern,
        active: hapticActive
      },
      led: {
        status: overallHazard === 'SAFE' ? 'SOLID_GREEN' : (overallHazard === 'WARNING' ? 'BLINK_SLOW' : 'BLINK_FAST')
      },
      connectivity: {
        wifiStatus,
        backendStatus,
        deviceOnlineState,
        freshnessState,
        lastTelemetryIso: new Date(sim.lastTelemetryEpoch).toISOString(),
        secondsSinceLastTelemetry: secSinceTelemetry
      },
      battery: {
        voltage: null,
        percentage: null,
        status: 'NOT AVAILABLE'
      },
      uptimeSeconds: sim.uptimeSeconds
    };

    sim.computed = computed;
    logStateTransitions(computed);
    return computed;
  }

  /**
   * Automatically record events when important state changes occur
   */
  function logStateTransitions(curr) {
    if (!window.SBS.Events) return;
    const prev = prevComputedSnapshot;
    if (!prev) {
      prevComputedSnapshot = JSON.parse(JSON.stringify(curr));
      return;
    }

    // 1. Overall Hazard transition
    if (curr.overallHazard !== prev.overallHazard) {
      let sev = 'INFO';
      if (curr.overallHazard === 'WARNING' || curr.overallHazard === 'DEGRADED') sev = 'WARNING';
      if (curr.overallHazard === 'DANGER') sev = 'DANGER';
      if (curr.overallHazard === 'SENSOR ERROR') sev = 'CRITICAL';
      if (curr.overallHazard === 'SAFE' && (prev.overallHazard === 'SENSOR ERROR' || prev.overallHazard === 'DEGRADED')) {
        sev = 'RECOVERY';
      }

      window.SBS.Events.log({
        category: 'HAZARD',
        severity: sev,
        message: `Status bahaya berubah: ${prev.overallHazard} → ${curr.overallHazard} (${curr.hazardReason})`
      });
    }

    // 2. Front sensor health transition
    if (curr.front.health !== prev.front.health) {
      if (curr.front.health === 'ERROR') {
        window.SBS.Events.log({
          category: 'SENSOR',
          severity: 'CRITICAL',
          message: curr.front.errorReason || 'Front ultrasonic sensor gagal.'
        });
      } else {
        window.SBS.Events.log({
          category: 'RECOVERY',
          severity: 'RECOVERY',
          message: `Sensor Depan (Front HC-SR04) pulih kembali (${curr.front.validCm} cm).`
        });
      }
    }

    // 3. Side sensor health transition
    if (curr.side.health !== prev.side.health) {
      if (curr.side.health === 'ERROR') {
        window.SBS.Events.log({
          category: 'SENSOR',
          severity: 'CRITICAL',
          message: curr.side.errorReason || 'Side ultrasonic sensor gagal.'
        });
      } else {
        window.SBS.Events.log({
          category: 'RECOVERY',
          severity: 'RECOVERY',
          message: `Sensor Samping (Side HC-SR04) pulih kembali (${curr.side.validCm} cm).`
        });
      }
    }

    // 4. Buzzer & Haptic transitions
    if (curr.buzzer.health !== prev.buzzer.health) {
      window.SBS.Events.log({
        category: 'FEEDBACK',
        severity: curr.buzzer.health === 'FAILED' ? 'DANGER' : 'RECOVERY',
        message: curr.buzzer.health === 'FAILED'
          ? 'Buzzer Failure terdeteksi pada GPIO 17! Fallback ke feedback haptic.'
          : 'Komponen Buzzer GPIO 17 kembali normal (HEALTHY).'
      });
    }

    if (curr.haptic.health !== prev.haptic.health) {
      window.SBS.Events.log({
        category: 'FEEDBACK',
        severity: curr.haptic.health === 'FAILED' ? 'WARNING' : 'RECOVERY',
        message: curr.haptic.health === 'FAILED'
          ? 'Haptic Motor Failure pada GPIO 18! Sistem mengandalkan feedback audio buzzer.'
          : 'Motor Vibrasi Haptic GPIO 18 kembali normal (HEALTHY).'
      });
    }

    // 5. Connectivity transitions
    if (curr.connectivity.wifiStatus !== prev.connectivity.wifiStatus) {
      window.SBS.Events.log({
        category: 'CONNECTIVITY',
        severity: curr.connectivity.wifiStatus === 'DISCONNECTED' ? 'WARNING' : 'RECOVERY',
        message: curr.connectivity.wifiStatus === 'DISCONNECTED'
          ? 'Wi-Fi ESP32 terputus! Edge processing & feedback lokal tetap aktif tanpa terblokir.'
          : 'Wi-Fi ESP32 berhasil terhubung kembali (Reconnected).'
      });
    }

    if (curr.connectivity.backendStatus !== prev.connectivity.backendStatus) {
      window.SBS.Events.log({
        category: 'CONNECTIVITY',
        severity: curr.connectivity.backendStatus === 'UNAVAILABLE' ? 'WARNING' : 'RECOVERY',
        message: curr.connectivity.backendStatus === 'UNAVAILABLE'
          ? 'Koneksi ke Backend/Supabase gagal. Telemetry ditandai pending; fungsi lokal aman.'
          : 'Koneksi ke Backend/Supabase pulih kembali.'
      });
    }

    prevComputedSnapshot = JSON.parse(JSON.stringify(curr));
  }

  /**
   * Build Live Mode Computed View (strictly from real telemetry or offline state)
   */
  function computeLiveState() {
    const live = state.live;
    const now = Date.now();
    const hasData = !!live.lastPayload && !!live.lastReceivedEpoch;
    const secSince = hasData ? Math.max(0, Math.round((now - live.lastReceivedEpoch) / 1000)) : null;

    let freshnessState = 'OFFLINE';
    let onlineState = live.connectionState;

    if (hasData) {
      if (secSince < Config.timing.staleThresholdSec) {
        freshnessState = 'FRESH';
        onlineState = 'ONLINE';
      } else if (secSince < Config.timing.offlineThresholdSec) {
        freshnessState = 'STALE';
        onlineState = 'STALE DATA';
      } else {
        freshnessState = 'OFFLINE';
        onlineState = 'OFFLINE';
      }
    }

    const p = live.lastPayload || {};
    const frontDist = p.front_distance !== undefined ? p.front_distance : (p.sensors && p.sensors.front ? p.sensors.front.distance_cm : null);
    const sideDist = p.side_distance !== undefined ? p.side_distance : (p.sensors && p.sensors.side ? p.sensors.side.distance_cm : null);
    const frontStatus = p.front_sensor_status || (p.sensors && p.sensors.front ? p.sensors.front.status : 'UNKNOWN');
    const sideStatus = p.side_sensor_status || (p.sensors && p.sensors.side ? p.sensors.side.status : 'UNKNOWN');
    const overallHazard = hasData ? (p.overall_hazard || p.overall_status || 'UNKNOWN') : 'OFFLINE';

    live.computed = {
      sourceLabel: 'ESP32 LIVE',
      hasData,
      deviceId: p.device_id || live.deviceId,
      deviceName: Config.project.deviceName,
      firmwareVersion: p.firmware_version || Config.project.firmwareVersion,
      front: {
        validCm: frontDist,
        status: hasData ? (frontStatus === 'OK' ? classifyCm(frontDist) : frontStatus) : 'UNKNOWN',
        health: hasData ? (frontStatus === 'OK' || frontStatus === 'SAFE' || frontStatus === 'WARNING' || frontStatus === 'DANGER' ? 'HEALTHY' : 'ERROR') : 'UNKNOWN'
      },
      side: {
        validCm: sideDist,
        status: hasData ? (sideStatus === 'OK' ? classifyCm(sideDist) : sideStatus) : 'UNKNOWN',
        health: hasData ? (sideStatus === 'OK' || sideStatus === 'SAFE' || sideStatus === 'WARNING' || sideStatus === 'DANGER' ? 'HEALTHY' : 'ERROR') : 'UNKNOWN'
      },
      overallHazard: freshnessState === 'STALE' ? 'STALE DATA' : overallHazard,
      hazardReason: !hasData
        ? 'Belum ada paket telemetry nyata dari ESP32. Pastikan perangkat fisik/Wokwi aktif dan mengirim data ke endpoint.'
        : (freshnessState === 'STALE'
          ? `PERINGATAN: Telemetry terakhir diterima ${secSince} detik lalu (LAST KNOWN DATA — STALE).`
          : `Telemetry live diterima dari perangkat ${p.device_id || live.deviceId}.`),
      buzzer: {
        status: hasData ? (p.buzzer_status || (p.feedback && p.feedback.buzzer ? 'ACTIVE' : 'STANDBY')) : 'UNKNOWN',
        health: hasData ? (p.buzzer_status === 'ERROR' ? 'FAILED' : 'HEALTHY') : 'UNKNOWN'
      },
      haptic: {
        status: hasData ? (p.haptic_status || (p.feedback && p.feedback.haptic ? 'ACTIVE' : 'STANDBY')) : 'UNKNOWN',
        health: hasData ? (p.haptic_status === 'ERROR' ? 'FAILED' : 'HEALTHY') : 'UNKNOWN'
      },
      connectivity: {
        wifiStatus: hasData && freshnessState !== 'OFFLINE' ? (p.wifi_status || 'CONNECTED') : 'UNKNOWN',
        backendStatus: live.configured ? (live.lastError ? 'ERROR' : 'CONNECTED') : 'NOT CONFIGURED',
        deviceOnlineState: onlineState,
        freshnessState,
        lastTelemetryIso: hasData ? new Date(live.lastReceivedEpoch).toISOString() : null,
        secondsSinceLastTelemetry: secSince
      },
      battery: {
        voltage: p.battery_voltage || null,
        percentage: p.battery_percentage || null,
        status: (p.battery_voltage || p.battery_percentage) ? `${p.battery_percentage}%` : 'NOT AVAILABLE'
      },
      uptimeSeconds: p.uptime_seconds || 0
    };

    return live.computed;
  }

  function classifyCm(cm) {
    if (cm === null || cm === undefined || isNaN(cm)) return 'INVALID';
    if (cm <= state.sim.thresholds.dangerMaxCm) return 'DANGER';
    if (cm <= state.sim.thresholds.warningMaxCm) return 'WARNING';
    return 'SAFE';
  }

  // Public State Mutations
  function setTab(tabId) {
    state.activeTab = tabId;
    if (window.location.hash !== '#' + tabId) {
      history.replaceState(null, '', '#' + tabId);
    }
    notify();
  }

  function setMode(newMode) {
    if (newMode !== 'SIMULATED' && newMode !== 'LIVE') return;
    if (state.mode === newMode) return;
    state.mode = newMode;

    window.SBS.Events.log({
      category: 'SYSTEM',
      severity: 'INFO',
      mode: newMode,
      message: newMode === 'LIVE'
        ? 'Beralih ke LIVE DEVICE MODE (ESP32 LIVE). Data simulasi dinonaktifkan dari tampilan monitoring utama.'
        : 'Beralih ke SIMULATION MODE (SIMULATED). Menggunakan engine simulator interaktif browser.',
      force: true
    });

    recomputeAll();
  }

  function setFrontDistance(cm) {
    const val = Number(cm);
    state.sim.frontInputCm = val;
    state.sim.activeScenarioId = null;
    recomputeAll();
  }

  function setSideDistance(cm) {
    const val = Number(cm);
    state.sim.sideInputCm = val;
    state.sim.activeScenarioId = null;
    recomputeAll();
  }

  function setThresholds(warningCm, dangerCm) {
    const w = Math.max(20, Math.min(380, Number(warningCm) || 150));
    const d = Math.max(5, Math.min(w - 10, Number(dangerCm) || 50));
    state.sim.thresholds.warningMaxCm = w;
    state.sim.thresholds.dangerMaxCm = d;

    window.SBS.Events.log({
      category: 'SYSTEM',
      severity: 'INFO',
      message: `Konfigurasi threshold diperbarui: WARNING ≤ ${w} cm, DANGER ≤ ${d} cm.`,
      force: true
    });

    recomputeAll();
  }

  function toggleFault(faultId, explicitValue) {
    if (!(faultId in state.sim.faults)) return;
    const nextVal = explicitValue !== undefined ? Boolean(explicitValue) : !state.sim.faults[faultId];
    state.sim.faults[faultId] = nextVal;
    state.sim.activeScenarioId = null;

    const faultMeta = Config.faultCatalog.find((f) => f.id === faultId);
    const title = faultMeta ? faultMeta.title : faultId;

    window.SBS.Events.log({
      category: nextVal ? 'FAULT' : 'RECOVERY',
      severity: nextVal ? 'WARNING' : 'RECOVERY',
      message: nextVal
        ? `Fault Injection Diaktifkan: ${title}`
        : `Fault Injection Dibersihkan (Recovered): ${title}`,
      force: true
    });

    recomputeAll();
  }

  function clearAllFaults() {
    Object.keys(state.sim.faults).forEach((k) => {
      state.sim.faults[k] = false;
    });
    state.sim.lastTelemetryEpoch = Date.now();

    window.SBS.Events.log({
      category: 'RECOVERY',
      severity: 'RECOVERY',
      message: 'Seluruh Fault Injection di-reset. Semua sensor, aktuator, dan koneksi pulih ke HEALTHY.',
      force: true
    });

    recomputeAll();
  }

  function triggerDeviceRestart() {
    state.sim.restartStage = 'BOOTING';
    state.sim.uptimeSeconds = 0;

    window.SBS.Events.log({
      category: 'SYSTEM',
      severity: 'WARNING',
      message: 'ESP32 Restart dipicu: Memulai ulang mikrokontroler & menjalankan Startup Self-Test...',
      force: true
    });
    recomputeAll();

    setTimeout(() => {
      state.sim.restartStage = 'SELF_TEST';
      recomputeAll();
    }, 600);

    setTimeout(() => {
      state.sim.restartStage = 'SENSOR_INIT';
      recomputeAll();
    }, 1200);

    setTimeout(() => {
      state.sim.restartStage = null;
      Object.keys(state.sim.faults).forEach((k) => {
        state.sim.faults[k] = false;
      });
      state.sim.lastTelemetryEpoch = Date.now();
      window.SBS.Events.log({
        category: 'RECOVERY',
        severity: 'RECOVERY',
        message: 'ESP32 Startup Self-Test SELESAI: GPIO 4, 5, 15, 16, 17, 18, 19 terverifikasi HEALTHY.',
        force: true
      });
      recomputeAll();
    }, 1800);
  }

  function applyTestScenario(scenarioId) {
    const sc = Config.testScenarios.find((s) => s.id === Number(scenarioId));
    if (!sc) return null;

    if (state.mode !== 'SIMULATED') {
      state.mode = 'SIMULATED';
    }

    state.sim.frontInputCm = sc.setup.frontCm;
    state.sim.sideInputCm = sc.setup.sideCm;
    Object.keys(state.sim.faults).forEach((k) => {
      state.sim.faults[k] = Boolean(sc.setup.faults && sc.setup.faults[k]);
    });

    if (sc.setup.triggerRestart) {
      state.sim.uptimeSeconds = 0;
    }

    state.sim.activeScenarioId = sc.id;
    recomputeAll();

    const passed = sc.verify(state.sim.computed);

    window.SBS.Events.log({
      category: 'SYSTEM',
      severity: passed ? 'INFO' : 'WARNING',
      message: `Menjalankan Skenario Uji #${sc.id} (${sc.name}) → Hasil: ${passed ? 'PASS' : 'FAIL'}`,
      force: true
    });

    return { scenario: sc, passed, state: state.sim.computed };
  }

  function resetSimulation() {
    state.sim.running = true;
    state.sim.autoWalk = false;
    state.sim.frontInputCm = 220;
    state.sim.sideInputCm = 240;
    state.sim.thresholds.warningMaxCm = Config.thresholds.warningMaxCm;
    state.sim.thresholds.dangerMaxCm = Config.thresholds.dangerMaxCm;
    Object.keys(state.sim.faults).forEach((k) => {
      state.sim.faults[k] = false;
    });
    state.sim.activeScenarioId = 1;
    state.sim.lastTelemetryEpoch = Date.now();

    window.SBS.Events.log({
      category: 'SYSTEM',
      severity: 'INFO',
      message: 'Simulator di-reset ke kondisi default (Front: 220 cm, Side: 240 cm, Semua Komponen Healthy).',
      force: true
    });

    recomputeAll();
  }

  function setSimulationRunning(isRunning) {
    state.sim.running = Boolean(isRunning);
    if (!state.sim.running) {
      state.sim.autoWalk = false;
    }
    window.SBS.Events.log({
      category: 'SYSTEM',
      severity: 'INFO',
      message: state.sim.running ? 'Simulasi dijalankan (Start Simulation).' : 'Simulasi dijeda (Stop Simulation).',
      force: true
    });
    recomputeAll();
  }

  function toggleAutoWalk() {
    state.sim.autoWalk = !state.sim.autoWalk;
    if (state.sim.autoWalk && !state.sim.running) {
      state.sim.running = true;
    }
    window.SBS.Events.log({
      category: 'SYSTEM',
      severity: 'INFO',
      message: state.sim.autoWalk
        ? 'Mode Dynamic Auto-Walk diaktifkan: Posisi hambatan bergerak secara dinamis.'
        : 'Mode Dynamic Auto-Walk dihentikan.',
      force: true
    });
    recomputeAll();
  }

  function setHapticEnabled(enabled) {
    state.sim.hapticEnabled = Boolean(enabled);
    recomputeAll();
  }

  function ingestLiveTelemetry(payload) {
    state.live.lastPayload = payload;
    state.live.lastReceivedEpoch = Date.now();
    state.live.connectionState = 'ONLINE';
    state.live.lastError = null;
    recomputeAll();
  }

  function configureSupabase(url, anonKey, deviceId) {
    state.live.supabaseUrl = (url || '').trim();
    state.live.supabaseAnonKey = (anonKey || '').trim();
    state.live.deviceId = (deviceId || Config.project.deviceId).trim();
    state.live.configured = Boolean(state.live.supabaseUrl && state.live.supabaseAnonKey);

    localStorage.setItem('sbs_supabase_url', state.live.supabaseUrl);
    localStorage.setItem('sbs_supabase_key', state.live.supabaseAnonKey);
    localStorage.setItem('sbs_device_id', state.live.deviceId);

    window.SBS.Events.log({
      category: 'CONNECTIVITY',
      severity: 'INFO',
      mode: 'LIVE',
      message: state.live.configured
        ? `Konfigurasi endpoint Supabase disimpan untuk perangkat ${state.live.deviceId}.`
        : 'Konfigurasi endpoint Supabase dihapus.',
      force: true
    });

    recomputeAll();
  }

  function recomputeAll() {
    computeSimulationState();
    computeLiveState();
    notify();
  }

  function getActiveComputed() {
    return state.mode === 'LIVE' ? state.live.computed : state.sim.computed;
  }

  function subscribe(fn) {
    subscribers.push(fn);
  }

  function notify() {
    subscribers.forEach((fn) => {
      try {
        fn(state);
      } catch (err) {
        console.error('Store subscriber error:', err);
      }
    });
  }

  // Initialize state and start 1-second tick loop
  computeSimulationState();
  computeLiveState();

  setInterval(() => {
    if (state.sim.running && !state.sim.restartStage) {
      state.sim.uptimeSeconds += 1;

      if (state.sim.autoWalk) {
        state.sim.autoWalkPhase += 0.35;
        const frontWave = Math.round(145 + 125 * Math.sin(state.sim.autoWalkPhase));
        const sideWave = Math.round(160 + 110 * Math.cos(state.sim.autoWalkPhase * 0.75));
        state.sim.frontInputCm = Math.max(12, Math.min(360, frontWave));
        state.sim.sideInputCm = Math.max(15, Math.min(360, sideWave));
      }
    }
    recomputeAll();
  }, 1000);

  window.SBS.Store = {
    getState: () => state,
    getActiveComputed,
    setTab,
    setMode,
    setFrontDistance,
    setSideDistance,
    setThresholds,
    toggleFault,
    clearAllFaults,
    triggerDeviceRestart,
    applyTestScenario,
    resetSimulation,
    setSimulationRunning,
    toggleAutoWalk,
    setHapticEnabled,
    ingestLiveTelemetry,
    configureSupabase,
    recomputeAll,
    subscribe
  };
})();
