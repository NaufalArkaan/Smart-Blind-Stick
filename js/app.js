/**
 * ============================================================================
 * SMART BLIND STICK — MAIN UI CONTROLLER & DOM BINDINGS (js/app.js)
 * ============================================================================
 */
(function () {
  window.SBS = window.SBS || {};

  const Config = window.SBS.Config;
  const Store = window.SBS.Store;
  const Events = window.SBS.Events;
  const Feedback = window.SBS.Feedback;
  const Telemetry = window.SBS.Telemetry;
  const Visualizer = window.SBS.Visualizer;
  const FirmwareSources = window.SBS.FirmwareSources;

  let activeFirmwareFile = 'smart_blind_stick.ino';
  let eventFilters = {
    category: 'ALL',
    severity: 'ALL',
    mode: 'ALL',
    search: ''
  };

  function badgeClassForStatus(st) {
    const s = String(st || '').toUpperCase();
    if (s === 'SAFE' || s === 'HEALTHY' || s === 'ONLINE' || s === 'CONNECTED' || s === 'FRESH' || s === 'OK' || s === 'PASS') {
      return 'badge-safe';
    }
    if (s === 'WARNING' || s === 'CONNECTING' || s === 'RECONNECTING' || s === 'SLOW_BEEP' || s === 'SLOW_PULSE') {
      return 'badge-warning';
    }
    if (s === 'DANGER' || s === 'CRITICAL' || s === 'FAST_BEEP' || s === 'FAST_PULSE') {
      return 'badge-danger';
    }
    if (s === 'DEGRADED' || s === 'DIAGNOSTIC_BEEP' || s === 'DIAGNOSTIC_PULSE') {
      return 'badge-degraded';
    }
    if (s === 'SENSOR ERROR' || s === 'ERROR' || s === 'FAILED' || s === 'INVALID' || s === 'TIMEOUT' || s === 'DISCONNECTED' || s === 'UNAVAILABLE' || s === 'FAIL') {
      return 'badge-error';
    }
    if (s === 'STALE' || s === 'STALE DATA') {
      return 'badge-stale';
    }
    if (s === 'SIMULATED') {
      return 'badge-simulated';
    }
    return 'badge-offline';
  }

  function heroClassForHazard(hazard) {
    const h = String(hazard || '').toUpperCase();
    if (h === 'SAFE') return 'state-safe';
    if (h === 'WARNING') return 'state-warning';
    if (h === 'DANGER') return 'state-danger';
    if (h === 'DEGRADED') return 'state-degraded';
    if (h === 'SENSOR ERROR' || h === 'ERROR') return 'state-error';
    return 'state-offline';
  }

  function iconForHazard(hazard) {
    const h = String(hazard || '').toUpperCase();
    if (h === 'SAFE') return '✓';
    if (h === 'WARNING') return '⚠';
    if (h === 'DANGER') return '⛔';
    if (h === 'DEGRADED') return '⚡';
    if (h === 'SENSOR ERROR') return '✖';
    return '●';
  }

  function formatUptime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function setElText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setElHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function renderStatusBadge(label) {
    const cls = badgeClassForStatus(label);
    return `<span class="status-badge ${cls}"><span class="status-dot"></span>${label}</span>`;
  }

  /**
   * Render Preset Buttons for Front & Side Sensors
   */
  function initPresetButtons() {
    const frontContainer = document.getElementById('front-presets');
    const sideContainer = document.getElementById('side-presets');

    if (frontContainer) {
      frontContainer.innerHTML = Config.distancePresets.map((p) =>
        `<button type="button" class="preset-btn" data-zone="front" data-cm="${p.value}">${p.label}</button>`
      ).join('');
    }
    if (sideContainer) {
      sideContainer.innerHTML = Config.distancePresets.map((p) =>
        `<button type="button" class="preset-btn" data-zone="side" data-cm="${p.value}">${p.label}</button>`
      ).join('');
    }

    document.querySelectorAll('.preset-btn[data-zone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const zone = btn.getAttribute('data-zone');
        const cm = Number(btn.getAttribute('data-cm'));
        if (zone === 'front') Store.setFrontDistance(cm);
        if (zone === 'side') Store.setSideDistance(cm);
      });
    });
  }

  /**
   * Render Fault Injection Cards (Simulator & Diagnostics views)
   */
  function renderFaultGrids(simState) {
    const containers = [
      document.getElementById('sim-fault-grid'),
      document.getElementById('diag-fault-grid')
    ];

    const html = Config.faultCatalog.map((f) => {
      const isActive = Boolean(simState.faults[f.id]);
      return `
        <div class="fault-card ${isActive ? 'fault-active' : ''}">
          <div>
            <div class="fault-card-top">
              <span class="fault-title">${f.title}</span>
              ${renderStatusBadge(isActive ? 'ACTIVE FAULT' : 'NORMAL')}
            </div>
            <p class="fault-desc">${f.desc}</p>
            <p class="fault-desc" style="color: var(--accent-cyan); margin-top: 0.35rem;">
              <strong>Dampak:</strong> ${f.impact}
            </p>
          </div>
          <div class="flex items-center justify-between gap-2 mt-2">
            <span class="text-muted" style="font-size:0.72rem; font-family:var(--font-mono);">${f.category}</span>
            <button
              type="button"
              class="btn btn-sm ${isActive ? 'btn-success' : 'btn-danger'} js-fault-toggle"
              data-fault-id="${f.id}"
            >
              ${isActive ? 'Clear / Recover Fault' : 'Trigger Fault'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    containers.forEach((c) => {
      if (!c) return;
      c.innerHTML = html;
      c.querySelectorAll('.js-fault-toggle').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fid = btn.getAttribute('data-fault-id');
          Store.toggleFault(fid);
        });
      });
    });
  }

  /**
   * Render 15 Test Scenarios Selector & Live Verification Status
   */
  function renderTestScenarios(simState) {
    const container = document.getElementById('test-scenarios-grid');
    if (!container) return;

    const comp = simState.computed;
    let passCount = 0;

    const cardsHtml = Config.testScenarios.map((sc) => {
      const isSelected = simState.activeScenarioId === sc.id;
      const matchesCurrent = sc.verify(comp);
      if (isSelected && matchesCurrent) passCount++;

      const statusBadge = isSelected
        ? renderStatusBadge(matchesCurrent ? 'PASS' : 'FAIL')
        : `<span class="status-badge badge-offline">READY TO RUN</span>`;

      return `
        <div class="scenario-card ${isSelected ? 'active-scenario' : ''}">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="font-semibold text-primary" style="font-size:0.86rem;">${sc.name}</span>
              ${statusBadge}
            </div>
            <p style="font-size:0.77rem; color:var(--text-secondary); margin-bottom:0.5rem;">${sc.desc}</p>
            <div class="scenario-meta">
              <div><strong>Input:</strong> Front ${sc.setup.frontCm}cm | Side ${sc.setup.sideCm}cm</div>
              <div style="margin-top:0.2rem;"><strong>Expected:</strong> ${sc.expectedText}</div>
              ${isSelected ? `
                <div style="margin-top:0.25rem; color:var(--accent-cyan);">
                  <strong>Actual State:</strong> Overall=${comp.overallHazard}, Front=${comp.front.health === 'HEALTHY' ? comp.front.validCm + 'cm (' + comp.front.status + ')' : 'ERROR'}, Side=${comp.side.health === 'HEALTHY' ? comp.side.validCm + 'cm (' + comp.side.status + ')' : 'ERROR'}
                </div>
              ` : ''}
            </div>
          </div>
          <button type="button" class="btn btn-sm ${isSelected ? 'btn-primary' : ''} js-run-scenario" data-scenario-id="${sc.id}">
            ${isSelected ? '✓ Skenario Aktif (Jalankan Ulang)' : '▶ Jalankan Skenario #' + sc.id}
          </button>
        </div>
      `;
    }).join('');

    container.innerHTML = cardsHtml;
    container.querySelectorAll('.js-run-scenario').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = Number(btn.getAttribute('data-scenario-id'));
        Store.applyTestScenario(sid);
      });
    });
  }

  /**
   * Run All 15 Automated Verification Tests sequentially and display report
   */
  function runAllAutomatedScenarioTests() {
    const results = [];
    Config.testScenarios.forEach((sc) => {
      const res = Store.applyTestScenario(sc.id);
      results.push({
        id: sc.id,
        name: sc.name,
        passed: res ? res.passed : false,
        hazard: res ? res.state.overallHazard : 'UNKNOWN'
      });
    });

    // Restore Scenario 1 (Clear Path) or keep last and show summary banner
    const passedTotal = results.filter((r) => r.passed).length;
    const summaryEl = document.getElementById('automated-test-summary');
    if (summaryEl) {
      summaryEl.classList.remove('hidden');
      summaryEl.innerHTML = `
        <div class="callout ${passedTotal === results.length ? 'callout-safe' : 'callout-warning'} mb-4">
          <div class="w-full">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <strong class="text-primary">Hasil Automated Test Suite (15 Skenario Spesifikasi): ${passedTotal} / ${results.length} PASSED</strong>
              ${renderStatusBadge(passedTotal === results.length ? 'ALL 15 TESTS PASS' : 'PARTIAL')}
            </div>
            <div class="mt-2" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:0.35rem; font-size:0.75rem; font-family:var(--font-mono);">
              ${results.map((r) => `
                <div>${r.passed ? '✅' : '❌'} #${r.id}: ${r.passed ? 'PASS' : 'FAIL'} (${r.hazard})</div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }
  }

  /**
   * Render Event History Tables (Dashboard recent events & History full view)
   */
  function renderEventViews() {
    const allEvents = Events.getEvents();
    const filteredEvents = Events.getEvents(eventFilters);

    setElText('nav-event-count', String(allEvents.length));
    setElText('history-event-count', `${filteredEvents.length} dari ${allEvents.length} event`);

    // 1. Dashboard Recent Events (Top 6)
    const dashBody = document.getElementById('dash-recent-events-body');
    if (dashBody) {
      const recent = allEvents.slice(0, 6);
      dashBody.innerHTML = recent.map((e) => `
        <tr>
          <td class="font-mono" style="font-size:0.75rem; white-space:nowrap;">${e.timeFormatted}</td>
          <td>${renderStatusBadge(e.mode)}</td>
          <td><span class="font-mono font-semibold" style="font-size:0.74rem;">${e.category}</span></td>
          <td>${renderStatusBadge(e.severity)}</td>
          <td class="text-primary">${e.message}</td>
        </tr>
      `).join('');
    }

    // 2. Full Event History Table (#history)
    const fullBody = document.getElementById('full-events-table-body');
    if (fullBody) {
      if (filteredEvents.length === 0) {
        fullBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:1.5rem; color:var(--text-muted);">Tidak ada event yang cocok dengan filter saat ini.</td></tr>`;
      } else {
        fullBody.innerHTML = filteredEvents.map((e) => `
          <tr>
            <td class="font-mono" style="font-size:0.75rem; white-space:nowrap;">${e.timeFormatted}</td>
            <td>${renderStatusBadge(e.mode)}</td>
            <td class="font-mono" style="font-size:0.75rem;">${e.source}</td>
            <td><span class="font-mono font-semibold" style="font-size:0.75rem;">${e.category}</span></td>
            <td>${renderStatusBadge(e.severity)}</td>
            <td class="text-primary">${e.message}</td>
          </tr>
        `).join('');
      }
    }
  }

  /**
   * Render Firmware Viewer Tab
   */
  function renderFirmwareViewer() {
    const tabsEl = document.getElementById('firmware-file-tabs');
    const codeEl = document.getElementById('firmware-code-content');
    const titleEl = document.getElementById('firmware-active-filename');
    if (!tabsEl || !codeEl) return;

    const files = Object.keys(FirmwareSources);
    tabsEl.innerHTML = files.map((fname) => `
      <button type="button" class="code-tab-btn ${fname === activeFirmwareFile ? 'active' : ''}" data-fname="${fname}">
        ${fname}
      </button>
    `).join('');

    tabsEl.querySelectorAll('.code-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFirmwareFile = btn.getAttribute('data-fname');
        renderFirmwareViewer();
      });
    });

    if (titleEl) titleEl.textContent = `firmware/${activeFirmwareFile}`;
    codeEl.textContent = FirmwareSources[activeFirmwareFile] || '';
  }

  /**
   * Master UI Render Function triggered on every Store state change
   */
  function renderApp(state) {
    const activeMode = state.mode; // 'SIMULATED' | 'LIVE'
    const comp = Store.getActiveComputed();
    const sim = state.sim;
    const simComp = sim.computed;
    const live = state.live;
    const liveComp = live.computed;

    // 1. Navigation Tabs & Active View Section
    document.querySelectorAll('.nav-tab[data-tab]').forEach((tab) => {
      const tid = tab.getAttribute('data-tab');
      tab.classList.toggle('active', tid === state.activeTab);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'view-' + state.activeTab);
    });

    // 2. Top Header Mode Switcher & Global Status Pills
    const btnModeSim = document.getElementById('btn-mode-sim');
    const btnModeLive = document.getElementById('btn-mode-live');
    if (btnModeSim) btnModeSim.className = `mode-btn ${activeMode === 'SIMULATED' ? 'active-sim' : ''}`;
    if (btnModeLive) btnModeLive.className = `mode-btn ${activeMode === 'LIVE' ? 'active-live' : ''}`;

    setElHtml('header-source-badge', renderStatusBadge(comp.sourceLabel));
    setElHtml('header-hazard-badge', renderStatusBadge(comp.overallHazard));
    setElHtml('header-device-badge', renderStatusBadge(comp.connectivity.deviceOnlineState));
    setElText('header-uptime', formatUptime(comp.uptimeSeconds));

    // Mode Context Notice Banner
    const bannerEl = document.getElementById('mode-context-text');
    if (bannerEl) {
      if (activeMode === 'SIMULATED') {
        bannerEl.innerHTML = `<strong>MODE AKTIF: SIMULATION MODE (SIMULATED)</strong> — Seluruh data jarak, feedback, dan fault dihasilkan oleh simulator browser interaktif. Tidak diklaim sebagai hardware ESP32 fisik.`;
      } else {
        bannerEl.innerHTML = `<strong>MODE AKTIF: LIVE DEVICE MODE (ESP32 LIVE)</strong> — Dashboard hanya menampilkan telemetry nyata dari ESP32 melalui REST API / Supabase. Data simulator dipisahkan sepenuhnya.`;
      }
    }

    // 3. DASHBOARD VIEW (#dashboard)
    const dashHero = document.getElementById('dash-hazard-hero');
    if (dashHero) {
      dashHero.className = `hazard-hero ${heroClassForHazard(comp.overallHazard)}`;
    }
    setElText('dash-hazard-icon', iconForHazard(comp.overallHazard));
    setElText('dash-hazard-status', comp.overallHazard);
    setElText('dash-hazard-reason', comp.hazardReason);
    setElHtml('dash-source-badge', renderStatusBadge(comp.sourceLabel));
    setElHtml('dash-online-badge', renderStatusBadge(comp.connectivity.deviceOnlineState));

    // Dashboard Front Sensor Card
    setElText('dash-front-cm', comp.front.validCm !== null && comp.front.validCm !== undefined ? String(comp.front.validCm) : 'NULL');
    setElHtml('dash-front-status', renderStatusBadge(comp.front.status));
    setElHtml('dash-front-health', renderStatusBadge(comp.front.health));
    const dashFrontBar = document.getElementById('dash-front-bar');
    if (dashFrontBar) {
      const pct = comp.front.validCm !== null ? Math.min(100, (comp.front.validCm / 400) * 100) : 100;
      dashFrontBar.style.width = `${pct}%`;
      dashFrontBar.style.backgroundColor = comp.front.health !== 'HEALTHY' ? 'var(--status-error)'
        : (comp.front.status === 'DANGER' ? 'var(--status-danger)'
          : (comp.front.status === 'WARNING' ? 'var(--status-warning)' : 'var(--status-safe)'));
    }

    // Dashboard Side Sensor Card
    setElText('dash-side-cm', comp.side.validCm !== null && comp.side.validCm !== undefined ? String(comp.side.validCm) : 'NULL');
    setElHtml('dash-side-status', renderStatusBadge(comp.side.status));
    setElHtml('dash-side-health', renderStatusBadge(comp.side.health));
    const dashSideBar = document.getElementById('dash-side-bar');
    if (dashSideBar) {
      const pct = comp.side.validCm !== null ? Math.min(100, (comp.side.validCm / 400) * 100) : 100;
      dashSideBar.style.width = `${pct}%`;
      dashSideBar.style.backgroundColor = comp.side.health !== 'HEALTHY' ? 'var(--status-error)'
        : (comp.side.status === 'DANGER' ? 'var(--status-danger)'
          : (comp.side.status === 'WARNING' ? 'var(--status-warning)' : 'var(--status-safe)'));
    }

    // Dashboard Feedback & Connectivity Cards
    setElHtml('dash-buzzer-status', renderStatusBadge(comp.buzzer.status));
    setElText('dash-buzzer-pattern', comp.buzzer.pattern || 'STANDBY');
    setElHtml('dash-buzzer-health', renderStatusBadge(comp.buzzer.health));

    setElHtml('dash-haptic-status', renderStatusBadge(comp.haptic.status));
    setElText('dash-haptic-pattern', comp.haptic.pattern || 'STANDBY');
    setElHtml('dash-haptic-health', renderStatusBadge(comp.haptic.health));

    setElHtml('dash-wifi-status', renderStatusBadge(comp.connectivity.wifiStatus));
    setElHtml('dash-backend-status', renderStatusBadge(comp.connectivity.backendStatus));
    setElHtml('dash-freshness-status', renderStatusBadge(comp.connectivity.freshnessState));
    setElText('dash-last-telemetry', comp.connectivity.secondsSinceLastTelemetry !== null
      ? `${comp.connectivity.secondsSinceLastTelemetry} detik lalu`
      : 'Belum ada data');
    setElText('dash-uptime', formatUptime(comp.uptimeSeconds));
    setElHtml('dash-battery-status', renderStatusBadge(comp.battery.status));

    // 4. INTERACTIVE SIMULATOR VIEW (#simulator)
    const simHero = document.getElementById('sim-hazard-hero');
    if (simHero) {
      simHero.className = `hazard-hero ${heroClassForHazard(simComp.overallHazard)}`;
    }
    setElText('sim-hazard-icon', iconForHazard(simComp.overallHazard));
    setElText('sim-hazard-status', simComp.overallHazard);
    setElText('sim-hazard-reason', simComp.hazardReason);

    // Render SVG Stick Canvas
    setElHtml('sim-svg-stage', Visualizer.renderSimulatorSvg(sim));

    // Sync Front & Side Sliders and Numeric Inputs
    const frontSlider = document.getElementById('front-distance-slider');
    const frontNum = document.getElementById('front-distance-input');
    if (frontSlider && document.activeElement !== frontSlider) {
      frontSlider.value = Math.max(2, Math.min(400, sim.frontInputCm));
    }
    if (frontNum && document.activeElement !== frontNum) {
      frontNum.value = sim.frontInputCm;
    }

    const sideSlider = document.getElementById('side-distance-slider');
    const sideNum = document.getElementById('side-distance-input');
    if (sideSlider && document.activeElement !== sideSlider) {
      sideSlider.value = Math.max(2, Math.min(400, sim.sideInputCm));
    }
    if (sideNum && document.activeElement !== sideNum) {
      sideNum.value = sim.sideInputCm;
    }

    // Highlight matching presets
    document.querySelectorAll('.preset-btn[data-zone="front"]').forEach((b) => {
      b.classList.toggle('active', Number(b.getAttribute('data-cm')) === sim.frontInputCm);
    });
    document.querySelectorAll('.preset-btn[data-zone="side"]').forEach((b) => {
      b.classList.toggle('active', Number(b.getAttribute('data-cm')) === sim.sideInputCm);
    });

    setElText('sim-front-readout', simComp.front.validCm !== null ? `${simComp.front.validCm} cm` : `NULL (${simComp.front.sensorStatusCode})`);
    setElHtml('sim-front-badge', renderStatusBadge(simComp.front.status));
    setElText('sim-side-readout', simComp.side.validCm !== null ? `${simComp.side.validCm} cm` : `NULL (${simComp.side.sensorStatusCode})`);
    setElHtml('sim-side-badge', renderStatusBadge(simComp.side.status));

    // Playback & Auto-walk button states
    const btnStartSim = document.getElementById('btn-sim-start');
    const btnStopSim = document.getElementById('btn-sim-stop');
    const btnAutoWalk = document.getElementById('btn-sim-autowalk');
    if (btnStartSim) btnStartSim.disabled = sim.running;
    if (btnStopSim) btnStopSim.disabled = !sim.running;
    if (btnAutoWalk) {
      btnAutoWalk.textContent = sim.autoWalk ? '⏸ Stop Auto-Walk Scenario' : '🚶 Dynamic Auto-Walk';
      btnAutoWalk.className = `btn btn-sm ${sim.autoWalk ? 'btn-warning' : ''}`;
    }

    // Audio & Haptic Feedback Controls in Simulator
    const audioOn = Feedback.isAudioEnabled();
    setElHtml('sim-audio-browser-badge', renderStatusBadge(Feedback.isSupported() ? (audioOn ? 'AUDIO ENABLED' : 'MUTED (SAFE DEFAULT)') : 'UNSUPPORTED'));
    setElHtml('sim-buzzer-hw-badge', renderStatusBadge(simComp.buzzer.status));
    setElText('sim-buzzer-pattern-label', simComp.buzzer.pattern);

    const btnToggleAudio = document.getElementById('btn-toggle-audio');
    const btnHeaderAudio = document.getElementById('btn-header-audio');
    if (btnToggleAudio) {
      btnToggleAudio.textContent = audioOn ? '🔇 Disable Audio (Mute)' : '🔊 Enable Audio (Web Audio API)';
      btnToggleAudio.className = `btn btn-sm ${audioOn ? 'btn-warning' : 'btn-primary'}`;
    }
    if (btnHeaderAudio) {
      btnHeaderAudio.textContent = audioOn ? '🔊 Audio: ON' : '🔇 Audio: Muted';
      btnHeaderAudio.className = `btn btn-sm ${audioOn ? 'btn-success' : ''}`;
    }

    setElHtml('sim-haptic-hw-badge', renderStatusBadge(simComp.haptic.status));
    setElText('sim-haptic-pattern-label', simComp.haptic.pattern);
    const btnToggleHaptic = document.getElementById('btn-toggle-haptic');
    if (btnToggleHaptic) {
      btnToggleHaptic.textContent = sim.hapticEnabled ? '📴 Disable Haptic Sim' : '📳 Enable Haptic Sim';
    }

    // 5. LIVE MONITORING VIEW (#monitoring)
    setElHtml('mon-active-mode-badge', renderStatusBadge(activeMode === 'LIVE' ? 'ESP32 LIVE' : 'SIMULATED'));
    setElHtml('mon-live-state-badge', renderStatusBadge(liveComp.connectivity.deviceOnlineState));
    setElHtml('mon-live-freshness-badge', renderStatusBadge(liveComp.connectivity.freshnessState));
    setElText('mon-live-device-id', liveComp.deviceId);
    setElText('mon-live-last-seen', liveComp.connectivity.lastTelemetryIso
      ? `${new Date(liveComp.connectivity.lastTelemetryIso).toLocaleTimeString('id-ID')} (${liveComp.connectivity.secondsSinceLastTelemetry}s lalu)`
      : 'Belum ada paket diterima');
    setElText('mon-live-front-cm', liveComp.front.validCm !== null && liveComp.front.validCm !== undefined ? `${liveComp.front.validCm} cm` : 'N/A (WAITING)');
    setElHtml('mon-live-front-status', renderStatusBadge(liveComp.front.status));
    setElText('mon-live-side-cm', liveComp.side.validCm !== null && liveComp.side.validCm !== undefined ? `${liveComp.side.validCm} cm` : 'N/A (WAITING)');
    setElHtml('mon-live-side-status', renderStatusBadge(liveComp.side.status));
    setElHtml('mon-live-hazard-badge', renderStatusBadge(liveComp.overallHazard));
    setElText('mon-live-hazard-reason', liveComp.hazardReason);
    setElText('mon-live-uptime', formatUptime(liveComp.uptimeSeconds));
    setElHtml('mon-live-battery', renderStatusBadge(liveComp.battery.status));

    // Telemetry JSON Inspector
    const jsonPre = document.getElementById('telemetry-json-inspector');
    if (jsonPre) {
      jsonPre.textContent = Telemetry.getFormattedPayload(comp, comp.sourceLabel);
    }

    // 6. DIAGNOSTICS & FAULT INJECTION VIEW (#diagnostics)
    const healthRows = [
      { name: 'Front Ultrasonic Sensor (HC-SR04)', pin: 'GPIO 5 (TRIG) / GPIO 4 (ECHO)', health: comp.front.health, status: comp.front.status, detail: comp.front.errorReason || `Valid reading: ${comp.front.validCm !== null ? comp.front.validCm + ' cm' : 'N/A'}` },
      { name: 'Side Ultrasonic Sensor (HC-SR04)', pin: 'GPIO 15 (TRIG) / GPIO 16 (ECHO)', health: comp.side.health, status: comp.side.status, detail: comp.side.errorReason || `Valid reading: ${comp.side.validCm !== null ? comp.side.validCm + ' cm' : 'N/A'}` },
      { name: 'Buzzer Audio Actuator', pin: 'GPIO 17', health: comp.buzzer.health, status: comp.buzzer.status, detail: comp.buzzer.health === 'FAILED' ? 'Rangkaian Buzzer gagal! Fallback ke Haptic Motor.' : `Pattern: ${comp.buzzer.pattern || 'STANDBY'}` },
      { name: 'Haptic Vibration Motor + NPN Driver', pin: 'GPIO 18', health: comp.haptic.health, status: comp.haptic.status, detail: comp.haptic.health === 'FAILED' ? 'Motor vibrasi gagal! Fallback ke Buzzer Audio.' : `Pattern: ${comp.haptic.pattern || 'STANDBY'}` },
      { name: 'Status LED Indicator', pin: 'GPIO 19', health: 'HEALTHY', status: comp.led ? comp.led.status : 'ACTIVE', detail: 'Indikator visual status lokal ESP32' },
      { name: 'ESP32 Wi-Fi Subsystem (802.11 b/g/n)', pin: 'On-Chip RF', health: comp.connectivity.wifiStatus === 'CONNECTED' ? 'HEALTHY' : (comp.connectivity.wifiStatus === 'DISCONNECTED' ? 'WARNING' : 'UNKNOWN'), status: comp.connectivity.wifiStatus, detail: comp.connectivity.wifiStatus === 'CONNECTED' ? 'Terhubung ke Access Point' : 'Offline — Deteksi sensor lokal tetap aktif 100%' },
      { name: 'Supabase / Cloud REST Backend', pin: 'HTTPS / PostgREST', health: comp.connectivity.backendStatus === 'CONNECTED' ? 'HEALTHY' : 'WARNING', status: comp.connectivity.backendStatus, detail: comp.connectivity.backendStatus === 'CONNECTED' ? 'Endpoint siap menerima telemetry' : 'Backend tidak terjangkau; edge safety tidak terpengaruh' },
      { name: 'Telemetry Data Freshness', pin: 'Watchdog Timer', health: comp.connectivity.freshnessState === 'FRESH' ? 'HEALTHY' : (comp.connectivity.freshnessState === 'STALE' ? 'WARNING' : 'OFFLINE'), status: comp.connectivity.freshnessState, detail: comp.connectivity.secondsSinceLastTelemetry !== null ? `Last update: ${comp.connectivity.secondsSinceLastTelemetry}s ago` : 'No live packet received' },
      { name: 'Battery Measurement ADC Circuit', pin: 'Not Installed', health: 'UNKNOWN', status: 'NOT AVAILABLE', detail: 'Hardware prototype belum memiliki rangkaian sensor tegangan baterai (Sesuai Spesifikasi §13)' }
    ];

    const diagTableBody = document.getElementById('diag-health-table-body');
    if (diagTableBody) {
      diagTableBody.innerHTML = healthRows.map((r) => `
        <tr>
          <td class="font-semibold text-primary">${r.name}</td>
          <td class="font-mono" style="font-size:0.76rem; color:var(--accent-cyan);">${r.pin}</td>
          <td>${renderStatusBadge(r.health)}</td>
          <td>${renderStatusBadge(r.status)}</td>
          <td>${r.detail}</td>
        </tr>
      `).join('');
    }

    renderFaultGrids(sim);
    renderTestScenarios(sim);

    // 7. TELEMETRY CHART & HISTORY TABLE (#history)
    const activeSamples = activeMode === 'LIVE' ? Telemetry.getLiveHistory() : Telemetry.getSimHistory();
    setElHtml('telemetry-chart-container', Telemetry.renderChartSvg(activeSamples, sim.thresholds));
    setElHtml('dash-mini-chart-container', Telemetry.renderChartSvg(activeSamples, sim.thresholds));

    const telTableBody = document.getElementById('telemetry-history-table-body');
    if (telTableBody) {
      const reversed = activeSamples.slice().reverse();
      if (reversed.length === 0) {
        telTableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:1.25rem; color:var(--text-muted);">Belum ada sampel telemetry pada mode ${activeMode}.</td></tr>`;
      } else {
        telTableBody.innerHTML = reversed.slice(0, 15).map((s) => `
          <tr>
            <td class="font-mono" style="font-size:0.75rem;">${s.timeLabel}</td>
            <td>${renderStatusBadge(s.mode)}</td>
            <td class="font-mono font-bold">${s.frontCm !== null ? s.frontCm + ' cm' : 'NULL (ERR)'}</td>
            <td class="font-mono font-bold">${s.sideCm !== null ? s.sideCm + ' cm' : 'NULL (ERR)'}</td>
            <td>${renderStatusBadge(s.overallHazard)}</td>
            <td>${renderStatusBadge(s.buzzerStatus)}</td>
            <td>${renderStatusBadge(s.hapticStatus)}</td>
            <td class="font-mono">${formatUptime(s.uptimeSeconds)}</td>
          </tr>
        `).join('');
      }
    }

    renderEventViews();
  }

  /**
   * Initialize All Event Listeners on DOMContentLoaded
   */
  function initApp() {
    initPresetButtons();
    renderFirmwareViewer();

    // Check URL hash for deep-linking (#simulator, #diagnostics, etc.)
    const initialHash = (window.location.hash || '').replace('#', '');
    const validTabs = ['dashboard', 'simulator', 'monitoring', 'diagnostics', 'history', 'architecture', 'firmware', 'documentation'];
    if (validTabs.includes(initialHash)) {
      Store.setTab(initialHash);
    }

    // Navigation Tabs
    document.querySelectorAll('.nav-tab[data-tab], .js-goto-tab[data-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        const target = el.getAttribute('data-tab');
        if (target) Store.setTab(target);
      });
    });

    // Mode Switcher Buttons
    const btnModeSim = document.getElementById('btn-mode-sim');
    const btnModeLive = document.getElementById('btn-mode-live');
    if (btnModeSim) btnModeSim.addEventListener('click', () => Store.setMode('SIMULATED'));
    if (btnModeLive) btnModeLive.addEventListener('click', () => Store.setMode('LIVE'));

    // Front & Side Sliders and Numeric Inputs
    const frontSlider = document.getElementById('front-distance-slider');
    const frontInput = document.getElementById('front-distance-input');
    if (frontSlider) {
      frontSlider.addEventListener('input', (e) => Store.setFrontDistance(e.target.value));
    }
    if (frontInput) {
      frontInput.addEventListener('change', (e) => Store.setFrontDistance(e.target.value));
    }

    const sideSlider = document.getElementById('side-distance-slider');
    const sideInput = document.getElementById('side-distance-input');
    if (sideSlider) {
      sideSlider.addEventListener('input', (e) => Store.setSideDistance(e.target.value));
    }
    if (sideInput) {
      sideInput.addEventListener('change', (e) => Store.setSideDistance(e.target.value));
    }

    // Simulation Playback Controls
    const btnSimStart = document.getElementById('btn-sim-start');
    const btnSimStop = document.getElementById('btn-sim-stop');
    const btnSimReset = document.getElementById('btn-sim-reset');
    const btnSimAutoWalk = document.getElementById('btn-sim-autowalk');

    if (btnSimStart) btnSimStart.addEventListener('click', () => Store.setSimulationRunning(true));
    if (btnSimStop) btnSimStop.addEventListener('click', () => Store.setSimulationRunning(false));
    if (btnSimReset) btnSimReset.addEventListener('click', () => Store.resetSimulation());
    if (btnSimAutoWalk) btnSimAutoWalk.addEventListener('click', () => Store.toggleAutoWalk());

    // Threshold Configuration Form
    const btnApplyThresholds = document.getElementById('btn-apply-thresholds');
    if (btnApplyThresholds) {
      btnApplyThresholds.addEventListener('click', () => {
        const w = document.getElementById('input-thresh-warning').value;
        const d = document.getElementById('input-thresh-danger').value;
        Store.setThresholds(w, d);
      });
    }

    // Audio & Haptic Controls
    const btnToggleAudio = document.getElementById('btn-toggle-audio');
    const btnHeaderAudio = document.getElementById('btn-header-audio');
    const btnTestAudio = document.getElementById('btn-test-audio');
    const sliderVolume = document.getElementById('audio-volume-slider');

    if (btnToggleAudio) {
      btnToggleAudio.addEventListener('click', () => Feedback.setAudioEnabled(!Feedback.isAudioEnabled()));
    }
    if (btnHeaderAudio) {
      btnHeaderAudio.addEventListener('click', () => Feedback.setAudioEnabled(!Feedback.isAudioEnabled()));
    }
    if (btnTestAudio) {
      btnTestAudio.addEventListener('click', () => Feedback.testBeep());
    }
    if (sliderVolume) {
      sliderVolume.addEventListener('input', (e) => Feedback.setVolume(Number(e.target.value) / 100));
    }

    const btnToggleHaptic = document.getElementById('btn-toggle-haptic');
    if (btnToggleHaptic) {
      btnToggleHaptic.addEventListener('click', () => {
        const cur = Store.getState().sim.hapticEnabled;
        Store.setHapticEnabled(!cur);
      });
    }

    // Fault Injection Action Buttons (Clear All, Restart ESP32, Self-Test)
    document.querySelectorAll('.js-clear-all-faults').forEach((btn) => {
      btn.addEventListener('click', () => Store.clearAllFaults());
    });
    document.querySelectorAll('.js-trigger-restart').forEach((btn) => {
      btn.addEventListener('click', () => Store.triggerDeviceRestart());
    });
    const btnRunAllScenarios = document.getElementById('btn-run-all-scenarios');
    if (btnRunAllScenarios) {
      btnRunAllScenarios.addEventListener('click', runAllAutomatedScenarioTests);
    }

    // Telemetry Schema Toggle (Supabase Flat vs Nested IoT)
    const btnSchemaFlat = document.getElementById('btn-schema-flat');
    const btnSchemaNested = document.getElementById('btn-schema-nested');
    if (btnSchemaFlat) {
      btnSchemaFlat.addEventListener('click', () => {
        Telemetry.setSchemaFormat('SUPABASE_FLAT');
        btnSchemaFlat.classList.add('btn-primary');
        if (btnSchemaNested) btnSchemaNested.classList.remove('btn-primary');
      });
    }
    if (btnSchemaNested) {
      btnSchemaNested.addEventListener('click', () => {
        Telemetry.setSchemaFormat('NESTED_IOT');
        btnSchemaNested.classList.add('btn-primary');
        if (btnSchemaFlat) btnSchemaFlat.classList.remove('btn-primary');
      });
    }

    // Supabase Live Configuration Form
    const st = Store.getState();
    const inpSupaUrl = document.getElementById('input-supabase-url');
    const inpSupaKey = document.getElementById('input-supabase-key');
    const inpDeviceId = document.getElementById('input-live-device-id');
    if (inpSupaUrl) inpSupaUrl.value = st.live.supabaseUrl;
    if (inpSupaKey) inpSupaKey.value = st.live.supabaseAnonKey;
    if (inpDeviceId) inpDeviceId.value = st.live.deviceId;

    const btnSaveSupabase = document.getElementById('btn-save-supabase');
    const btnPollSupabase = document.getElementById('btn-poll-supabase');
    const supaStatusMsg = document.getElementById('supabase-config-msg');

    if (btnSaveSupabase) {
      btnSaveSupabase.addEventListener('click', () => {
        Store.configureSupabase(
          inpSupaUrl ? inpSupaUrl.value : '',
          inpSupaKey ? inpSupaKey.value : '',
          inpDeviceId ? inpDeviceId.value : ''
        );
        if (supaStatusMsg) {
          supaStatusMsg.textContent = '✓ Konfigurasi Supabase berhasil disimpan di browser.';
          supaStatusMsg.className = 'text-safe mt-2';
        }
      });
    }

    if (btnPollSupabase) {
      btnPollSupabase.addEventListener('click', async () => {
        if (supaStatusMsg) {
          supaStatusMsg.textContent = 'Mengambil telemetry terbaru dari Supabase REST API...';
          supaStatusMsg.className = 'text-cyan mt-2';
        }
        const res = await Telemetry.pollSupabaseNow();
        if (supaStatusMsg) {
          supaStatusMsg.textContent = res.ok
            ? (res.row ? '✓ Paket telemetry live berhasil diterima!' : `Terhubung, namun: ${res.reason}`)
            : `✖ Gagal mengakses endpoint: ${res.reason}`;
          supaStatusMsg.className = (res.ok ? 'text-safe' : 'text-danger') + ' mt-2';
        }
      });
    }

    // Event History Filters & Clear
    const selCat = document.getElementById('filter-event-category');
    const selSev = document.getElementById('filter-event-severity');
    const selMode = document.getElementById('filter-event-mode');
    const inpSearch = document.getElementById('filter-event-search');
    const btnClearEvents = document.getElementById('btn-clear-events');
    const btnExportEvents = document.getElementById('btn-export-events');

    if (selCat) selCat.addEventListener('change', (e) => { eventFilters.category = e.target.value; renderEventViews(); });
    if (selSev) selSev.addEventListener('change', (e) => { eventFilters.severity = e.target.value; renderEventViews(); });
    if (selMode) selMode.addEventListener('change', (e) => { eventFilters.mode = e.target.value; renderEventViews(); });
    if (inpSearch) inpSearch.addEventListener('input', (e) => { eventFilters.search = e.target.value; renderEventViews(); });
    if (btnClearEvents) btnClearEvents.addEventListener('click', () => Events.clearSimulatedEvents());

    if (btnExportEvents) {
      btnExportEvents.addEventListener('click', () => {
        const data = JSON.stringify(Events.getEvents(eventFilters), null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `smart-blind-stick-events-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    // Copy Firmware Code Button
    const btnCopyFirmware = document.getElementById('btn-copy-firmware');
    if (btnCopyFirmware) {
      btnCopyFirmware.addEventListener('click', () => {
        const code = FirmwareSources[activeFirmwareFile] || '';
        if (navigator.clipboard) {
          navigator.clipboard.writeText(code);
        }
        btnCopyFirmware.textContent = '✓ Copied to Clipboard!';
        setTimeout(() => {
          btnCopyFirmware.textContent = '📋 Copy Source Code';
        }, 1800);
      });
    }

    // Subscribe to Store and Events
    Store.subscribe(renderApp);
    Events.subscribe(() => renderEventViews());

    // Log startup event and perform initial render
    Events.log({
      category: 'SYSTEM',
      severity: 'INFO',
      message: 'Smart Blind Stick Web Monitoring & Interactive Hardware Simulator siap digunakan.',
      force: true
    });

    renderApp(Store.getState());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
