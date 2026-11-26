/**
 * ============================================================================
 * SMART BLIND STICK — INTERACTIVE SVG HARDWARE VISUALIZER
 * (js/simulator/stick-visualizer.js)
 * ============================================================================
 * Renders a high-precision engineering SVG diagram of the Smart Blind Stick:
 *  - Cane Body & Ergonomic Handle
 *  - ESP32 30P DOIT + Expansion Board
 *  - Front HC-SR04 (GPIO 5/4) + Voltage Divider + Front Detection Cone + Obstacle
 *  - Side HC-SR04 (GPIO 15/16) + Voltage Divider + Side Detection Cone + Obstacle
 *  - Buzzer (GPIO 17) with animated acoustic waves
 *  - Vibration Motor (GPIO 18) with NPN Driver & haptic pulse visualization
 *  - Status LED (GPIO 19) & Power/Battery Unit
 * ============================================================================
 */
(function () {
  window.SBS = window.SBS || {};

  function getZoneColors(status, health) {
    if (health !== 'HEALTHY' || status === 'INVALID') {
      return {
        stroke: '#F43F5E',
        fill: 'rgba(244, 63, 94, 0.14)',
        text: '#FDA4AF',
        label: 'SENSOR ERROR / NULL'
      };
    }
    if (status === 'DANGER') {
      return {
        stroke: '#EF4444',
        fill: 'rgba(239, 68, 68, 0.24)',
        text: '#FCA5A5',
        label: 'DANGER ZONE'
      };
    }
    if (status === 'WARNING') {
      return {
        stroke: '#F59E0B',
        fill: 'rgba(245, 158, 11, 0.18)',
        text: '#FCD34D',
        label: 'WARNING ZONE'
      };
    }
    return {
      stroke: '#22C55E',
      fill: 'rgba(34, 197, 94, 0.12)',
      text: '#86EFAC',
      label: 'SAFE ZONE'
    };
  }

  /**
   * Build the interactive SVG markup based on current computed simulation state
   */
  function renderSimulatorSvg(simState) {
    const comp = simState.computed;
    const front = comp.front;
    const side = comp.side;
    const fCol = getZoneColors(front.status, front.health);
    const sCol = getZoneColors(side.status, side.health);

    // Map Front Distance (2..400 cm) to X coordinate (330..750)
    const frontClamped = Math.max(2, Math.min(400, simState.frontInputCm || 200));
    const frontX = 335 + (frontClamped / 400) * 410;

    // Map Side Distance (2..400 cm) to Y coordinate (245..425)
    const sideClamped = Math.max(2, Math.min(400, simState.sideInputCm || 200));
    const sideY = 235 + (sideClamped / 400) * 185;

    // Threshold markers on Front axis (150 cm & 50 cm)
    const frontWarnX = 335 + (simState.thresholds.warningMaxCm / 400) * 410;
    const frontDangerX = 335 + (simState.thresholds.dangerMaxCm / 400) * 410;

    // Buzzer wave class
    let buzzerWaveClass = '';
    let buzzerWaveColor = '#64748B';
    if (comp.buzzer.active) {
      if (comp.buzzer.pattern === 'FAST_BEEP') {
        buzzerWaveClass = 'buzzer-wave-fast';
        buzzerWaveColor = '#EF4444';
      } else if (comp.buzzer.pattern === 'SLOW_BEEP') {
        buzzerWaveClass = 'buzzer-wave-slow';
        buzzerWaveColor = '#F59E0B';
      } else {
        buzzerWaveClass = 'buzzer-wave-error';
        buzzerWaveColor = '#F43F5E';
      }
    }

    // Haptic animation class
    let hapticAnimClass = '';
    let hapticStroke = '#64748B';
    if (comp.haptic.active) {
      if (comp.haptic.pattern === 'FAST_PULSE') {
        hapticAnimClass = 'haptic-anim-fast';
        hapticStroke = '#EF4444';
      } else if (comp.haptic.pattern === 'SLOW_PULSE') {
        hapticAnimClass = 'haptic-anim-slow';
        hapticStroke = '#F59E0B';
      } else {
        hapticAnimClass = 'haptic-anim-slow';
        hapticStroke = '#F43F5E';
      }
    }

    // LED color
    const ledColor = comp.overallHazard === 'SAFE'
      ? '#22C55E'
      : (comp.overallHazard === 'WARNING' ? '#F59E0B' : '#EF4444');

    return `
      <svg viewBox="0 0 820 450" class="sim-svg" role="img" aria-label="Visualisasi Interaktif Smart Blind Stick ESP32">
        <defs>
          <pattern id="simGrid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(148,163,184,0.06)" stroke-width="1"/>
          </pattern>
        </defs>

        <!-- Engineering Grid Background -->
        <rect x="0" y="0" width="820" height="450" fill="url(#simGrid)" />

        <!-- ============================================================== -->
        <!-- 1. FRONT ULTRASONIC DETECTION ZONE (Horizontal Cone)           -->
        <!-- ============================================================== -->
        <polygon
          points="318,145 765,55 765,235"
          fill="${fCol.fill}"
          stroke="${fCol.stroke}"
          stroke-width="1.5"
          stroke-dasharray="${front.health === 'HEALTHY' ? 'none' : '6,4'}"
        />

        <!-- Front Distance Scale & Threshold Markers -->
        <line x1="335" y1="145" x2="755" y2="145" stroke="rgba(148,163,184,0.28)" stroke-width="1" stroke-dasharray="3,3" />
        <line x1="${frontDangerX}" y1="95" x2="${frontDangerX}" y2="195" stroke="rgba(239,68,68,0.5)" stroke-width="1" stroke-dasharray="4,3" />
        <text x="${frontDangerX}" y="90" text-anchor="middle" fill="#EF4444" font-size="9" font-family="monospace">${simState.thresholds.dangerMaxCm}cm</text>

        <line x1="${frontWarnX}" y1="75" x2="${frontWarnX}" y2="215" stroke="rgba(245,158,11,0.5)" stroke-width="1" stroke-dasharray="4,3" />
        <text x="${frontWarnX}" y="70" text-anchor="middle" fill="#F59E0B" font-size="9" font-family="monospace">${simState.thresholds.warningMaxCm}cm</text>

        <text x="545" y="45" text-anchor="middle" fill="${fCol.text}" font-size="11" font-weight="bold" font-family="monospace">
          FRONT DETECTION ZONE — ${front.health === 'HEALTHY' ? front.validCm + ' cm (' + front.status + ')' : 'UNAVAILABLE (' + front.sensorStatusCode + ')'}
        </text>

        <!-- ============================================================== -->
        <!-- 2. SIDE ULTRASONIC DETECTION ZONE (Lateral Downward Cone)      -->
        <!-- ============================================================== -->
        <polygon
          points="245,215 135,430 355,430"
          fill="${sCol.fill}"
          stroke="${sCol.stroke}"
          stroke-width="1.5"
          stroke-dasharray="${side.health === 'HEALTHY' ? 'none' : '6,4'}"
        />
        <line x1="245" y1="220" x2="245" y2="425" stroke="rgba(148,163,184,0.28)" stroke-width="1" stroke-dasharray="3,3" />
        <text x="245" y="443" text-anchor="middle" fill="${sCol.text}" font-size="11" font-weight="bold" font-family="monospace">
          SIDE DETECTION ZONE — ${side.health === 'HEALTHY' ? side.validCm + ' cm (' + side.status + ')' : 'UNAVAILABLE (' + side.sensorStatusCode + ')'}
        </text>

        <!-- ============================================================== -->
        <!-- 3. SMART BLIND STICK PHYSICAL ASSEMBLY                         -->
        <!-- ============================================================== -->
        <!-- Cane Shaft -->
        <line x1="45" y1="145" x2="320" y2="145" stroke="#CBD5E1" stroke-width="12" stroke-linecap="round" />
        <line x1="250" y1="145" x2="315" y2="145" stroke="#EF4444" stroke-width="12" />

        <!-- Ergonomic Handle Grip -->
        <rect x="22" y="133" width="58" height="24" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.5" />
        <text x="51" y="125" text-anchor="middle" fill="#94A3B8" font-size="9.5" font-family="monospace">HANDLE GRIP</text>

        <!-- Haptic Vibration Motor + NPN Driver (GPIO 18) inside Handle -->
        <g class="${hapticAnimClass}">
          <rect x="34" y="168" width="64" height="36" rx="6" fill="#111C2E" stroke="${hapticStroke}" stroke-width="2" />
          <circle cx="50" cy="186" r="9" fill="#17243A" stroke="${hapticStroke}" stroke-width="1.5" />
          <text x="50" y="189" text-anchor="middle" fill="#F8FAFC" font-size="8" font-weight="bold">M</text>
          <text x="80" y="183" text-anchor="middle" fill="#F8FAFC" font-size="8.5" font-family="monospace">HAPTIC</text>
          <text x="80" y="194" text-anchor="middle" fill="#38BDF8" font-size="7.5" font-family="monospace">GPIO 18</text>
        </g>

        <!-- Battery / Power Supply Unit -->
        <rect x="28" y="65" width="76" height="40" rx="6" fill="#111C2E" stroke="#64748B" stroke-width="1.5" />
        <text x="66" y="81" text-anchor="middle" fill="#CBD5E1" font-size="9" font-weight="bold" font-family="monospace">5V USB / BAT</text>
        <text x="66" y="94" text-anchor="middle" fill="#94A3B8" font-size="7.5" font-family="monospace">ADC: N/A</text>

        <!-- ESP32 30P DOIT + Expansion Board enclosure -->
        <rect x="122" y="68" width="136" height="114" rx="8" fill="#0F172A" stroke="#38BDF8" stroke-width="2" />
        <rect x="132" y="78" width="116" height="32" rx="4" fill="#1E293B" stroke="rgba(56,189,248,0.4)" stroke-width="1" />
        <text x="190" y="92" text-anchor="middle" fill="#38BDF8" font-size="10.5" font-weight="bold" font-family="monospace">ESP32 30P DOIT</text>
        <text x="190" y="104" text-anchor="middle" fill="#94A3B8" font-size="8" font-family="monospace">Edge Processing Core</text>

        <!-- Wi-Fi & Status LED inside ESP32 module -->
        <circle cx="146" cy="126" r="6" fill="${ledColor}" />
        <text x="158" y="129" fill="#CBD5E1" font-size="8.5" font-family="monospace">LED (GPIO 19)</text>

        <circle cx="146" cy="144" r="5" fill="${comp.connectivity.wifiStatus === 'CONNECTED' ? '#38BDF8' : '#64748B'}" />
        <text x="158" y="147" fill="#CBD5E1" font-size="8.5" font-family="monospace">Wi-Fi: ${comp.connectivity.wifiStatus}</text>

        <!-- Voltage Divider Protection Badge -->
        <rect x="132" y="156" width="116" height="18" rx="3" fill="rgba(34,197,94,0.12)" stroke="rgba(34,197,94,0.4)" stroke-width="1" />
        <text x="190" y="168" text-anchor="middle" fill="#86EFAC" font-size="7.8" font-family="monospace">Echo 5V→3.3V Divider OK</text>

        <!-- Buzzer Module (GPIO 17) -->
        <g>
          ${comp.buzzer.active ? `
            <circle cx="190" cy="34" r="14" fill="none" stroke="${buzzerWaveColor}" class="${buzzerWaveClass}" />
          ` : ''}
          <rect x="150" y="16" width="80" height="34" rx="6" fill="#111C2E" stroke="${comp.buzzer.health === 'FAILED' ? '#F43F5E' : (comp.buzzer.active ? buzzerWaveColor : '#64748B')}" stroke-width="1.8" />
          <text x="190" y="31" text-anchor="middle" fill="#F8FAFC" font-size="9" font-weight="bold" font-family="monospace">BUZZER</text>
          <text x="190" y="43" text-anchor="middle" fill="#38BDF8" font-size="7.8" font-family="monospace">GPIO 17 (${comp.buzzer.status})</text>
        </g>

        <!-- Wiring Traces -->
        <line x1="104" y1="85" x2="122" y2="85" stroke="#F59E0B" stroke-width="2" />
        <line x1="98" y1="186" x2="122" y2="165" stroke="#38BDF8" stroke-width="1.5" />
        <line x1="190" y1="50" x2="190" y2="68" stroke="#38BDF8" stroke-width="1.5" />
        <line x1="258" y1="135" x2="294" y2="135" stroke="#38BDF8" stroke-width="2" />
        <line x1="245" y1="182" x2="245" y2="195" stroke="#38BDF8" stroke-width="2" />

        <!-- Front HC-SR04 Ultrasonic Sensor (GPIO 5 / GPIO 4) -->
        <rect x="294" y="114" width="32" height="62" rx="5" fill="#17243A" stroke="${fCol.stroke}" stroke-width="2" />
        <circle cx="310" cy="130" r="8" fill="#0B1220" stroke="#94A3B8" stroke-width="1.5" />
        <circle cx="310" cy="158" r="8" fill="#0B1220" stroke="#94A3B8" stroke-width="1.5" />
        <text x="310" y="106" text-anchor="middle" fill="#38BDF8" font-size="8.5" font-weight="bold" font-family="monospace">FRONT HC-SR04</text>
        <text x="310" y="188" text-anchor="middle" fill="#94A3B8" font-size="7.5" font-family="monospace">T:5 / E:4</text>

        <!-- Side HC-SR04 Ultrasonic Sensor (GPIO 15 / GPIO 16) -->
        <rect x="214" y="195" width="62" height="28" rx="5" fill="#17243A" stroke="${sCol.stroke}" stroke-width="2" />
        <circle cx="231" cy="209" r="7.5" fill="#0B1220" stroke="#94A3B8" stroke-width="1.5" />
        <circle cx="259" cy="209" r="7.5" fill="#0B1220" stroke="#94A3B8" stroke-width="1.5" />
        <text x="165" y="212" text-anchor="end" fill="#38BDF8" font-size="8.5" font-weight="bold" font-family="monospace">SIDE HC-SR04 (T:15/E:16)</text>

        <!-- ============================================================== -->
        <!-- 4. DYNAMIC OBSTACLE TARGETS (FRONT & SIDE)                     -->
        <!-- ============================================================== -->
        <!-- Front Obstacle -->
        <g class="sim-obstacle-group" transform="translate(${frontX.toFixed(1)}, 145)">
          <rect x="-14" y="-36" width="28" height="72" rx="6" fill="#111C2E" stroke="${fCol.stroke}" stroke-width="2.5" />
          <line x1="-8" y1="-22" x2="8" y2="22" stroke="${fCol.stroke}" stroke-width="1.5" opacity="0.5" />
          <line x1="8" y1="-22" x2="-8" y2="22" stroke="${fCol.stroke}" stroke-width="1.5" opacity="0.5" />
          <rect x="-34" y="-56" width="68" height="17" rx="4" fill="#0B1220" stroke="${fCol.stroke}" stroke-width="1" />
          <text x="0" y="-44" text-anchor="middle" fill="${fCol.text}" font-size="9.5" font-weight="bold" font-family="monospace">
            ${front.health === 'HEALTHY' ? front.validCm + ' cm' : 'ERR'}
          </text>
        </g>

        <!-- Side Obstacle -->
        <g class="sim-obstacle-group" transform="translate(245, ${sideY.toFixed(1)})">
          <rect x="-38" y="-12" width="76" height="24" rx="6" fill="#111C2E" stroke="${sCol.stroke}" stroke-width="2.5" />
          <rect x="44" y="-9" width="64" height="18" rx="4" fill="#0B1220" stroke="${sCol.stroke}" stroke-width="1" />
          <text x="76" y="3" text-anchor="middle" fill="${sCol.text}" font-size="9.5" font-weight="bold" font-family="monospace">
            ${side.health === 'HEALTHY' ? side.validCm + ' cm' : 'ERR'}
          </text>
        </g>

        <!-- Restart Overlay if ESP32 is Rebooting -->
        ${simState.restartStage ? `
          <rect x="0" y="0" width="820" height="450" fill="rgba(11, 18, 32, 0.84)" />
          <rect x="250" y="175" width="320" height="90" rx="10" fill="#111C2E" stroke="#38BDF8" stroke-width="2" />
          <text x="410" y="212" text-anchor="middle" fill="#38BDF8" font-size="14" font-weight="bold" font-family="monospace">
            ESP32 RESTART: ${simState.restartStage}
          </text>
          <text x="410" y="238" text-anchor="middle" fill="#CBD5E1" font-size="11" font-family="monospace">
            Running GPIO & Ultrasonic Sensor Self-Test...
          </text>
        ` : ''}
      </svg>
    `;
  }

  window.SBS.Visualizer = {
    renderSimulatorSvg
  };
})();
