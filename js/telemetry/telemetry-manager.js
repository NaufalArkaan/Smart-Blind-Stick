/**
 * ============================================================================
 * SMART BLIND STICK — TELEMETRY MANAGER, SVG CHART & SUPABASE CLIENT
 * (js/telemetry/telemetry-manager.js)
 * ============================================================================
 */
(function () {
  window.SBS = window.SBS || {};

  const MAX_HISTORY = 36;
  const simHistory = [];
  const liveHistory = [];
  let selectedSchemaFormat = 'SUPABASE_FLAT'; // 'SUPABASE_FLAT' | 'NESTED_IOT'
  let livePollTimer = null;

  /**
   * Build Supabase Flat Telemetry JSON (Spec §15 & §16)
   */
  function buildSupabaseFlatPayload(computed, modeLabel) {
    return {
      device_id: computed.deviceId || 'blindstick-esp32-01',
      source_mode: modeLabel || computed.sourceLabel || 'SIMULATED',
      front_distance: computed.front.validCm,
      side_distance: computed.side.validCm,
      front_sensor_status: computed.front.sensorStatusCode || (computed.front.health === 'HEALTHY' ? 'OK' : 'ERROR'),
      side_sensor_status: computed.side.sensorStatusCode || (computed.side.health === 'HEALTHY' ? 'OK' : 'ERROR'),
      overall_hazard: computed.overallHazard,
      buzzer_status: computed.buzzer.status,
      haptic_status: computed.haptic.status,
      wifi_status: computed.connectivity.wifiStatus,
      uptime_seconds: computed.uptimeSeconds,
      battery_voltage: null,
      battery_percentage: null,
      firmware_version: computed.firmwareVersion || '1.0.0',
      created_at: new Date().toISOString()
    };
  }

  /**
   * Build Structured Nested Telemetry JSON (Master Prompt §12)
   */
  function buildNestedPayload(computed, modeLabel) {
    return {
      device_id: computed.deviceId || 'blindstick-esp32-01',
      timestamp: new Date().toISOString(),
      mode: (modeLabel || computed.sourceLabel) === 'ESP32 LIVE' ? 'live' : 'simulation',
      sensors: {
        front: {
          distance_cm: computed.front.validCm,
          status: computed.front.status,
          health: computed.front.health
        },
        side: {
          distance_cm: computed.side.validCm,
          status: computed.side.status,
          health: computed.side.health
        }
      },
      overall_status: computed.overallHazard,
      feedback: {
        buzzer: Boolean(computed.buzzer.active),
        haptic: Boolean(computed.haptic.active)
      },
      connectivity: {
        wifi: computed.connectivity.wifiStatus === 'CONNECTED',
        backend: computed.connectivity.backendStatus === 'CONNECTED'
      },
      battery: {
        voltage: null,
        percentage: null,
        status: 'NOT AVAILABLE'
      },
      uptime_seconds: computed.uptimeSeconds,
      firmware_version: computed.firmwareVersion || '1.0.0'
    };
  }

  function recordSimulatedSample() {
    if (!window.SBS.Store) return;
    const st = window.SBS.Store.getState();
    const sim = st.sim;
    if (!sim.running || sim.restartStage) return;

    // Only transmit telemetry if Wi-Fi and Backend are connected and not stale
    if (sim.faults.wifiDisconnected || sim.faults.backendDisconnected || sim.faults.telemetryStale) {
      return;
    }

    const comp = sim.computed;
    const sample = {
      id: 'sim-t-' + Date.now(),
      timestampIso: new Date().toISOString(),
      timeLabel: new Date().toLocaleTimeString('id-ID', { hour12: false }),
      mode: 'SIMULATED',
      frontCm: comp.front.validCm,
      sideCm: comp.side.validCm,
      frontHealth: comp.front.health,
      sideHealth: comp.side.health,
      overallHazard: comp.overallHazard,
      buzzerStatus: comp.buzzer.status,
      hapticStatus: comp.haptic.status,
      wifiStatus: comp.connectivity.wifiStatus,
      uptimeSeconds: comp.uptimeSeconds,
      flatJson: buildSupabaseFlatPayload(comp, 'SIMULATED'),
      nestedJson: buildNestedPayload(comp, 'SIMULATED')
    };

    simHistory.push(sample);
    if (simHistory.length > MAX_HISTORY) {
      simHistory.shift();
    }
  }

  function recordLiveSample(rawPayload) {
    if (!window.SBS.Store) return;
    window.SBS.Store.ingestLiveTelemetry(rawPayload);
    const comp = window.SBS.Store.getState().live.computed;

    const sample = {
      id: 'live-t-' + Date.now(),
      timestampIso: rawPayload.created_at || rawPayload.timestamp || new Date().toISOString(),
      timeLabel: new Date().toLocaleTimeString('id-ID', { hour12: false }),
      mode: 'ESP32 LIVE',
      frontCm: comp.front.validCm,
      sideCm: comp.side.validCm,
      frontHealth: comp.front.health,
      sideHealth: comp.side.health,
      overallHazard: comp.overallHazard,
      buzzerStatus: comp.buzzer.status,
      hapticStatus: comp.haptic.status,
      wifiStatus: comp.connectivity.wifiStatus,
      uptimeSeconds: comp.uptimeSeconds,
      flatJson: buildSupabaseFlatPayload(comp, 'ESP32 LIVE'),
      nestedJson: buildNestedPayload(comp, 'ESP32 LIVE')
    };

    liveHistory.push(sample);
    if (liveHistory.length > MAX_HISTORY) {
      liveHistory.shift();
    }
  }

  /**
   * Poll Supabase REST API for latest ESP32 telemetry when configured
   */
  async function pollSupabaseNow() {
    if (!window.SBS.Store) return { ok: false, reason: 'Store not ready' };
    const live = window.SBS.Store.getState().live;
    if (!live.configured || !live.supabaseUrl || !live.supabaseAnonKey) {
      return { ok: false, reason: 'Supabase URL / Anon Key belum dikonfigurasi.' };
    }

    const cleanUrl = live.supabaseUrl.replace(/\/+$/, '');
    const endpoint = `${cleanUrl}/rest/v1/device_telemetry?device_id=eq.${encodeURIComponent(live.deviceId)}&order=created_at.desc&limit=1`;

    try {
      const resp = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'apikey': live.supabaseAnonKey,
          'Authorization': `Bearer ${live.supabaseAnonKey}`,
          'Accept': 'application/json'
        }
      });

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
      }

      const rows = await resp.json();
      if (Array.isArray(rows) && rows.length > 0) {
        recordLiveSample(rows[0]);
        return { ok: true, row: rows[0] };
      } else {
        return { ok: true, row: null, reason: 'Tabel device_telemetry kosong untuk device_id tersebut.' };
      }
    } catch (err) {
      live.lastError = err.message;
      live.connectionState = 'ERROR';
      window.SBS.Store.recomputeAll();
      return { ok: false, reason: err.message };
    }
  }

  /**
   * Render Lightweight SVG Multi-Line Telemetry Chart (No external library dependency)
   */
  function renderChartSvg(samples, thresholds) {
    const width = 760;
    const height = 220;
    const padLeft = 44;
    const padRight = 18;
    const padTop = 16;
    const padBottom = 26;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const maxCm = 400;

    const yForCm = (cm) => {
      const clamped = Math.max(0, Math.min(maxCm, cm));
      return padTop + plotH - (clamped / maxCm) * plotH;
    };

    const yWarn = yForCm(thresholds.warningMaxCm);
    const yDanger = yForCm(thresholds.dangerMaxCm);

    let gridHtml = '';
    [0, 50, 100, 150, 200, 300, 400].forEach((val) => {
      const y = yForCm(val);
      gridHtml += `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="rgba(148,163,184,0.12)" stroke-width="1" />
        <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" fill="#94A3B8" font-size="10" font-family="monospace">${val}</text>
      `;
    });

    // Threshold reference lines
    const thresholdHtml = `
      <rect x="${padLeft}" y="${yDanger}" width="${plotW}" height="${yForCm(0) - yDanger}" fill="rgba(239,68,68,0.06)" />
      <rect x="${padLeft}" y="${yWarn}" width="${plotW}" height="${yDanger - yWarn}" fill="rgba(245,158,11,0.05)" />
      <line x1="${padLeft}" y1="${yWarn}" x2="${width - padRight}" y2="${yWarn}" stroke="#F59E0B" stroke-width="1.2" stroke-dasharray="5,4" />
      <text x="${width - padRight - 4}" y="${yWarn - 4}" text-anchor="end" fill="#F59E0B" font-size="9.5" font-family="monospace">WARNING (${thresholds.warningMaxCm} cm)</text>
      <line x1="${padLeft}" y1="${yDanger}" x2="${width - padRight}" y2="${yDanger}" stroke="#EF4444" stroke-width="1.2" stroke-dasharray="5,4" />
      <text x="${width - padRight - 4}" y="${yDanger - 4}" text-anchor="end" fill="#EF4444" font-size="9.5" font-family="monospace">DANGER (${thresholds.dangerMaxCm} cm)</text>
    `;

    if (!samples || samples.length === 0) {
      return `
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Grafik Telemetry Jarak Sensor">
          ${gridHtml}
          ${thresholdHtml}
          <text x="${width / 2}" y="${height / 2}" text-anchor="middle" fill="#94A3B8" font-size="12">
            Belum ada data telemetry pada mode ini.
          </text>
        </svg>
      `;
    }

    const stepX = samples.length > 1 ? plotW / (samples.length - 1) : plotW;
    const frontPoints = [];
    const sidePoints = [];
    let dotsHtml = '';

    samples.forEach((s, idx) => {
      const x = padLeft + (samples.length === 1 ? plotW / 2 : idx * stepX);
      if (s.frontCm !== null && s.frontCm !== undefined) {
        const yf = yForCm(s.frontCm);
        frontPoints.push(`${x.toFixed(1)},${yf.toFixed(1)}`);
        dotsHtml += `<circle cx="${x.toFixed(1)}" cy="${yf.toFixed(1)}" r="3" fill="#38BDF8"><title>Front: ${s.frontCm} cm (${s.timeLabel})</title></circle>`;
      } else {
        dotsHtml += `<circle cx="${x.toFixed(1)}" cy="${padTop + 8}" r="3.5" fill="#F43F5E"><title>Front Sensor ERROR (${s.timeLabel})</title></circle>`;
      }

      if (s.sideCm !== null && s.sideCm !== undefined) {
        const ys = yForCm(s.sideCm);
        sidePoints.push(`${x.toFixed(1)},${ys.toFixed(1)}`);
        dotsHtml += `<circle cx="${x.toFixed(1)}" cy="${ys.toFixed(1)}" r="3" fill="#22C55E"><title>Side: ${s.sideCm} cm (${s.timeLabel})</title></circle>`;
      } else {
        dotsHtml += `<circle cx="${x.toFixed(1)}" cy="${padTop + 18}" r="3.5" fill="#F97316"><title>Side Sensor ERROR (${s.timeLabel})</title></circle>`;
      }
    });

    const frontLine = frontPoints.length > 1
      ? `<polyline fill="none" stroke="#38BDF8" stroke-width="2.2" points="${frontPoints.join(' ')}" />`
      : '';
    const sideLine = sidePoints.length > 1
      ? `<polyline fill="none" stroke="#22C55E" stroke-width="2.2" points="${sidePoints.join(' ')}" />`
      : '';

    const firstTime = samples[0].timeLabel;
    const lastTime = samples[samples.length - 1].timeLabel;

    return `
      <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Grafik Telemetry Jarak Sensor Front dan Side">
        ${gridHtml}
        ${thresholdHtml}
        ${frontLine}
        ${sideLine}
        ${dotsHtml}
        <text x="${padLeft}" y="${height - 6}" fill="#94A3B8" font-size="10" font-family="monospace">${firstTime}</text>
        <text x="${width - padRight}" y="${height - 6}" text-anchor="end" fill="#94A3B8" font-size="10" font-family="monospace">${lastTime}</text>
      </svg>
    `;
  }

  // Record initial simulated sample and start interval
  setTimeout(recordSimulatedSample, 100);
  setInterval(recordSimulatedSample, window.SBS.Config.timing.telemetryIntervalMs);

  // Poll Supabase in background if configured and in LIVE mode
  livePollTimer = setInterval(() => {
    if (!window.SBS.Store) return;
    const st = window.SBS.Store.getState();
    if (st.mode === 'LIVE' && st.live.configured) {
      pollSupabaseNow();
    }
  }, 3000);

  window.SBS.Telemetry = {
    getSimHistory: () => simHistory.slice(),
    getLiveHistory: () => liveHistory.slice(),
    clearSimHistory: () => {
      simHistory.length = 0;
      recordSimulatedSample();
    },
    getSchemaFormat: () => selectedSchemaFormat,
    setSchemaFormat: (fmt) => {
      selectedSchemaFormat = fmt;
      if (window.SBS.Store) window.SBS.Store.recomputeAll();
    },
    getFormattedPayload: (computed, modeLabel) => {
      const obj = selectedSchemaFormat === 'NESTED_IOT'
        ? buildNestedPayload(computed, modeLabel)
        : buildSupabaseFlatPayload(computed, modeLabel);
      return JSON.stringify(obj, null, 2);
    },
    buildSupabaseFlatPayload,
    buildNestedPayload,
    renderChartSvg,
    pollSupabaseNow,
    recordSimulatedSample
  };
})();
