/**
 * ============================================================================
 * SMART BLIND STICK — EVENT HISTORY LOGGER (js/events/event-logger.js)
 * ============================================================================
 * Tracks system startup, sensor changes, hazard transitions, fault injections,
 * connectivity losses, restarts, and recovery events with deduplication.
 * ============================================================================
 */
(function () {
  window.SBS = window.SBS || {};

  const MAX_EVENTS = 150;
  let events = [];
  let listeners = [];
  let lastEventKey = '';
  let lastEventTime = 0;

  function formatTime(isoString) {
    const d = isoString ? new Date(isoString) : new Date();
    return d.toLocaleTimeString('id-ID', { hour12: false }) + '.' + String(d.getMilliseconds()).padStart(3, '0');
  }

  /**
   * Add a new event to history
   * @param {Object} opts
   * @param {string} opts.category - SYSTEM | SENSOR | HAZARD | FEEDBACK | CONNECTIVITY | FAULT | RECOVERY
   * @param {string} opts.severity - INFO | WARNING | DANGER | CRITICAL | RECOVERY
   * @param {string} opts.message - Descriptive message
   * @param {string} [opts.mode] - SIMULATED | ESP32 LIVE
   * @param {string} [opts.source] - Source component or device ID
   * @param {boolean} [opts.force] - Bypass duplicate suppression
   */
  function log(opts) {
    const now = Date.now();
    const mode = opts.mode || (window.SBS.Store ? window.SBS.Store.getState().mode : 'SIMULATED');
    const dedupKey = `${mode}:${opts.category}:${opts.severity}:${opts.message}`;

    if (!opts.force && dedupKey === lastEventKey && (now - lastEventTime) < 1500) {
      return null;
    }

    lastEventKey = dedupKey;
    lastEventTime = now;

    const iso = new Date(now).toISOString();
    const entry = {
      id: 'evt-' + now + '-' + Math.random().toString(36).substring(2, 6),
      timestampIso: iso,
      timeFormatted: formatTime(iso),
      category: opts.category || 'SYSTEM',
      severity: opts.severity || 'INFO',
      mode: mode === 'LIVE' ? 'ESP32 LIVE' : 'SIMULATED',
      source: opts.source || window.SBS.Config.project.deviceId,
      message: opts.message
    };

    events.unshift(entry);
    if (events.length > MAX_EVENTS) {
      events.length = MAX_EVENTS;
    }

    notify();
    return entry;
  }

  function getEvents(filters) {
    if (!filters) return events.slice();
    return events.filter((e) => {
      if (filters.category && filters.category !== 'ALL' && e.category !== filters.category) return false;
      if (filters.severity && filters.severity !== 'ALL' && e.severity !== filters.severity) return false;
      if (filters.mode && filters.mode !== 'ALL' && e.mode !== filters.mode) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matchMsg = e.message.toLowerCase().includes(q);
        const matchCat = e.category.toLowerCase().includes(q);
        if (!matchMsg && !matchCat) return false;
      }
      return true;
    });
  }

  function clearSimulatedEvents() {
    events = events.filter((e) => e.mode === 'ESP32 LIVE');
    lastEventKey = '';
    log({
      category: 'SYSTEM',
      severity: 'INFO',
      message: 'Riwayat event simulasi dibersihkan oleh pengguna.',
      force: true
    });
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(events);
      } catch (err) {
        console.error('Event listener error:', err);
      }
    });
  }

  window.SBS.Events = {
    log,
    getEvents,
    clearSimulatedEvents,
    subscribe
  };
})();
