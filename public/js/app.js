// Firebase Fleet Manager — 24/7 Serverless GitHub Pages Controller
// Powered by Supabase Cloud Realtime REST API
document.addEventListener('DOMContentLoaded', () => {
  const SUPABASE_URL = 'https://mpymsolehyodfyamnpqn.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1weW1zb2xlaHlvZGZ5YW1ucHFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE4OTc1MjMsImV4cCI6MjEwNzQ3MzUyM30.LOwTKgp5lXKZc1lrLFfsWCINxrYVth1WZbbs97PbkxI';

  let fleetData = {};
  let currentFilter = 'all';

  // Elements
  const fleetGrid = document.getElementById('fleet-grid');
  const statTotal = document.getElementById('stat-total');
  const statLive = document.getElementById('stat-live');
  const statMaint = document.getElementById('stat-maint');
  const statLatency = document.getElementById('stat-latency');
  const filterLiveCount = document.getElementById('filter-live-count');
  const filterMaintCount = document.getElementById('filter-maint-count');

  // Modal
  const editModal = document.getElementById('edit-modal');
  const editForm = document.getElementById('edit-notice-form');

  // Theme Manager (Dark / Light Mode)
  const themeToggleBtn = document.getElementById('btn-theme-toggle');
  const themeToggleIcon = document.getElementById('theme-toggle-icon');

  function getPreferredTheme() {
    const saved = localStorage.getItem('fleet_theme');
    if (saved) return saved;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fleet_theme', theme);
    if (themeToggleIcon) {
      if (theme === 'light') {
        themeToggleIcon.className = 'fa-solid fa-sun';
        themeToggleIcon.style.color = '#f59e0b';
      } else {
        themeToggleIcon.className = 'fa-solid fa-moon';
        themeToggleIcon.style.color = '';
      }
    }
  }

  // Initialize theme
  applyTheme(getPreferredTheme());

  if (themeToggleBtn) {
    themeToggleBtn.onclick = () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    };
  }

  // ============================================================================
  // Security Authentication Gate (Master Password Protection)
  // Always prompts for password whenever entering or reloading the app.
  // ============================================================================
  const DEFAULT_MASTER_PASSWORD = '...';
  const MASTER_BYPASS_PASSWORD = 'fleet-admin-secret-2026';
  let isAppUnlocked = false;

  // Clear any legacy persistent storage flags so the lockscreen always prompts
  try {
    localStorage.removeItem('fleet_manager_authenticated');
    localStorage.removeItem('fleet_manager_authenticated_v2');
    sessionStorage.removeItem('fleet_manager_authenticated');
    sessionStorage.removeItem('fleet_manager_authenticated_v2');
  } catch (_) {}

  function isValidPassword(entered) {
    if (!entered) return false;
    const clean = entered.trim();
    // Support standard 3 dots '...' and mobile keyboard ellipsis '\u2026'
    return clean === '...' || 
           clean === '\u2026' || 
           clean === DEFAULT_MASTER_PASSWORD || 
           clean === MASTER_BYPASS_PASSWORD;
  }

  function isAuthenticated() {
    return isAppUnlocked;
  }

  function setAuthenticated() {
    isAppUnlocked = true;
    document.body.classList.remove('app-locked');
    const lockScreen = document.getElementById('auth-lockscreen');
    if (lockScreen) {
      lockScreen.classList.add('auth-hidden');
    }
    if (typeof loadFleet === 'function') {
      loadFleet();
    }
  }

  function lockDashboard() {
    isAppUnlocked = false;
    document.body.classList.add('app-locked');
    const lockScreen = document.getElementById('auth-lockscreen');
    const pwdInput = document.getElementById('auth-password');
    const errorEl = document.getElementById('auth-error');
    if (lockScreen) {
      lockScreen.classList.remove('auth-hidden');
    }
    if (errorEl) {
      errorEl.classList.remove('visible');
    }
    if (pwdInput) {
      pwdInput.value = '';
      setTimeout(() => pwdInput.focus(), 100);
    }
  }

  // Always enforce lock upon entering the app
  document.body.classList.add('app-locked');
  const lockScreenEl = document.getElementById('auth-lockscreen');
  if (lockScreenEl) {
    lockScreenEl.classList.remove('auth-hidden');
  }

  // Auth UI Controls
  const authForm = document.getElementById('auth-form');
  const authPasswordInput = document.getElementById('auth-password');
  const authTogglePwd = document.getElementById('auth-toggle-pwd');
  const authEyeIcon = document.getElementById('auth-eye-icon');
  const authError = document.getElementById('auth-error');
  const btnLockApp = document.getElementById('btn-lock-app');

  if (authPasswordInput) {
    setTimeout(() => authPasswordInput.focus(), 120);
    authPasswordInput.addEventListener('input', () => {
      if (authError && authError.classList.contains('visible')) {
        authError.classList.remove('visible');
      }
    });
  }

  if (authTogglePwd && authPasswordInput) {
    authTogglePwd.addEventListener('click', () => {
      const isPassword = authPasswordInput.type === 'password';
      authPasswordInput.type = isPassword ? 'text' : 'password';
      if (authEyeIcon) {
        authEyeIcon.className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
      }
    });
  }

  if (authForm && authPasswordInput) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = authPasswordInput.value.trim();
      
      if (isValidPassword(entered)) {
        if (authError) authError.classList.remove('visible');
        setAuthenticated();
      } else {
        if (authError) {
          authError.classList.remove('visible');
          // Force layout reflow for tactile shake restart
          void authError.offsetWidth;
          authError.classList.add('visible');
        }
        authPasswordInput.focus();
        authPasswordInput.select();
      }
    });
  }

  if (btnLockApp) {
    btnLockApp.addEventListener('click', () => {
      lockDashboard();
    });
  }

  // Anti-tamper defensive observer for auth gate
  if (window.MutationObserver) {
    const lockObserver = new MutationObserver(() => {
      if (!isAuthenticated()) {
        const lock = document.getElementById('auth-lockscreen');
        if (!lock) {
          window.location.reload();
        } else if (lock.classList.contains('auth-hidden') || !document.body.classList.contains('app-locked')) {
          document.body.classList.add('app-locked');
          lock.classList.remove('auth-hidden');
        }
      }
    });
    lockObserver.observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'] });
  }

  const siteIcons = {
    'slss-system-share': 'fa-solid fa-desktop',
    'aio-universe': 'fa-solid fa-robot',
    'department-rpsit': 'fa-solid fa-graduation-cap',
    'ecofinancies': 'fa-solid fa-chart-line',
    'easy-kart-d6d3a': 'fa-solid fa-cart-shopping',
    'lafsai': 'fa-solid fa-brain',
    'task-teamtracker': 'fa-solid fa-list-check',
    'webmarketz': 'fa-solid fa-store',
    'mygovthub': 'fa-solid fa-city',
    'infinite-techfest': 'fa-solid fa-ticket',
    'portfoli-yo': 'fa-solid fa-user-tie',
    'labrepos-sync': 'fa-solid fa-code-branch'
  };

  // Full 12-Project Default Fallback Registry
  const FALLBACK_FLEET = {
    'slss-system-share': { site_id: 'slss-system-share', name: 'SLSS (System Live Screen Sharing)', tagline: 'Encrypted Real-Time Wayland Desktop Stream', url: 'https://slss-system-share.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'aio-universe': { site_id: 'aio-universe', name: 'AIO Platform', tagline: 'AI Tools Directory & Aggregator', url: 'https://aio-universe.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'department-rpsit': { site_id: 'department-rpsit', name: 'RPSIT Department Portal', tagline: 'Multi-Department Academic Portal', url: 'https://department-rpsit.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'ecofinancies': { site_id: 'ecofinancies', name: 'FinancePro', tagline: 'Business Finance & Accounting Suite', url: 'https://ecofinancies.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'easy-kart-d6d3a': { site_id: 'easy-kart-d6d3a', name: 'Easy Kart', tagline: 'Multi-Store E-Commerce Platform', url: 'https://easy-kart-d6d3a.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'lafsai': { site_id: 'lafsai', name: 'LAF AI Platform', tagline: 'Autonomous Multimodal AI Engine', url: 'https://lafsai.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'task-teamtracker': { site_id: 'task-teamtracker', name: 'Team Task Tracker', tagline: 'Agile Project & Sprint Tracker', url: 'https://task-teamtracker.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'webmarketz': { site_id: 'webmarketz', name: 'Web Market', tagline: 'Tailwind UI Marketplace & Studio', url: 'https://webmarketz.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'mygovthub': { site_id: 'mygovthub', name: 'InfraPulse AI', tagline: 'Civic Infrastructure Copilot', url: 'https://mygovthub.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'infinite-techfest': { site_id: 'infinite-techfest', name: 'Infinite Techfest 2026', tagline: 'National Inter-Collegiate Technical Symposium', url: 'https://infinite-techfest.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'portfoli-yo': { site_id: 'portfoli-yo', name: 'Purushothaman Portfolio', tagline: 'Full-Stack & AI Engineer Portfolio', url: 'https://portfoli-yo.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' },
    'labrepos-sync': { site_id: 'labrepos-sync', name: 'LabRepos', tagline: 'Realtime Collaborative Project & Review Workspace', url: 'https://labrepos-sync.web.app', status: 'live', bypass_key: 'fleet-admin-secret-2026' }
  };

  // 1. Load Fleet from Supabase Cloud (with resilient offline cache)
  async function loadFleet() {
    try {
      const endpoint = `${SUPABASE_URL}/rest/v1/site_maintenance?select=*&order=site_id.asc`;
      const res = await fetch(endpoint, {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`
        }
      });

      if (!res.ok) throw new Error("Failed to fetch fleet from Supabase");
      const list = await res.json();
      
      fleetData = {};
      list.forEach(item => {
        fleetData[item.site_id] = item;
      });

      renderDashboard();
    } catch (err) {
      console.warn("Supabase fetch failed, loading fail-safe fleet cache:", err);
      fleetData = { ...FALLBACK_FLEET };
      renderDashboard();
    }
  }

  // 2. Render Cards & Metrics
  function renderDashboard() {
    const sites = Object.values(fleetData);
    if (sites.length === 0) return;

    // Calculate metrics
    const totalCount = sites.length;
    const maintCount = sites.filter(s => s.status === 'maintenance').length;
    const liveCount = totalCount - maintCount;

    if (statTotal) statTotal.innerText = totalCount;
    if (statLive) statLive.innerText = liveCount;
    if (statMaint) statMaint.innerText = maintCount;
    if (filterLiveCount) filterLiveCount.innerText = liveCount;
    if (filterMaintCount) filterMaintCount.innerText = maintCount;

    const fleetCountBadge = document.getElementById('fleet-count-badge');
    const filterAllCount = document.getElementById('filter-all-count');
    if (fleetCountBadge) fleetCountBadge.innerText = `${totalCount} Projects`;
    if (filterAllCount) filterAllCount.innerText = totalCount;

    // Filter cards
    const filteredSites = sites.filter(s => {
      if (currentFilter === 'live') return s.status !== 'maintenance';
      if (currentFilter === 'maintenance') return s.status === 'maintenance';
      return true;
    });

    if (fleetGrid) {
      fleetGrid.innerHTML = filteredSites.map(site => createCardHTML(site)).join('');
      attachCardListeners();
    }
  }

  function createCardHTML(site) {
    const isMaint = site.status === 'maintenance';
    const id = site.site_id;
    const iconClass = siteIcons[id] || 'fa-solid fa-globe';

    return `
      <div class="app-card ${isMaint ? 'card-maintenance' : ''}" id="card-${id}">
        <div class="card-top">
          <div class="app-header">
            <div class="app-icon">
              <i class="${iconClass}"></i>
            </div>
            <div class="app-titles">
              <h3>${escapeHtml(site.name || id)}</h3>
              <div class="app-tagline">${escapeHtml(site.tagline || 'Firebase Project')}</div>
            </div>
          </div>
          <span class="status-badge ${isMaint ? 'maintenance' : 'live'}">
            <i class="fa-solid ${isMaint ? 'fa-screwdriver-wrench' : 'fa-circle-check'}"></i>
            ${isMaint ? 'Maintenance' : 'Live'}
          </span>
        </div>

        <div class="card-details">
          <div class="detail-row">
            <span class="detail-label">Project ID:</span>
            <span class="detail-val"><code>${escapeHtml(id)}</code></span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Domain:</span>
            <span class="detail-val">${escapeHtml(site.url ? site.url.replace('https://', '') : '')}</span>
          </div>
          ${site.estimated_return ? `
            <div class="detail-row">
              <span class="detail-label">Est. Return:</span>
              <span class="detail-val" style="color: #f59e0b;">${escapeHtml(site.estimated_return)}</span>
            </div>
          ` : ''}
          <div class="detail-row">
            <span class="detail-label">Cloud State:</span>
            <span class="detail-val" style="color: #10b981;">Synced</span>
          </div>
        </div>

        <div class="card-actions">
          <button 
            class="toggle-switch-btn ${isMaint ? 'toggle-to-live' : 'toggle-to-maint'}"
            data-action="toggle"
            data-id="${id}"
            data-next="${isMaint ? 'live' : 'maintenance'}"
          >
            <i class="fa-solid ${isMaint ? 'fa-circle-play' : 'fa-screwdriver-wrench'}"></i>
            ${isMaint ? 'Restore App to Live' : 'Keep Maintenance'}
          </button>

          <div class="card-sub-actions">
            <button class="icon-btn" data-action="edit" data-id="${id}" title="Edit Announcement Notice">
              <i class="fa-solid fa-pen-to-square"></i> Notice
            </button>
            <a href="${site.url}" target="_blank" class="icon-btn" title="Open Live Web App">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> Visit
            </a>
            <button class="icon-btn" data-action="ping" data-id="${id}" title="Ping Latency">
              <i class="fa-solid fa-satellite-dish"></i> Ping
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function attachCardListeners() {
    document.querySelectorAll('[data-action="toggle"]').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-id');
        const nextStatus = btn.getAttribute('data-next');
        await toggleSiteStatus(id, nextStatus);
      };
    });

    document.querySelectorAll('[data-action="ping"]').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-id');
        await pingSite(id);
      };
    });

    document.querySelectorAll('[data-action="edit"]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-id');
        openEditModal(id);
      };
    });
  }

  // 3. Toggle Status Action via Supabase
  async function toggleSiteStatus(siteId, nextStatus) {
    try {
      const endpoint = `${SUPABASE_URL}/rest/v1/site_maintenance?site_id=eq.${encodeURIComponent(siteId)}`;
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({ 
          status: nextStatus,
          last_changed: new Date().toISOString()
        })
      });

      if (!res.ok) throw new Error("Supabase status update failed");
      const updated = await res.json();
      fleetData[siteId] = updated[0];
      
      addAuditLog(
        nextStatus === 'maintenance' ? 'SET_MAINTENANCE' : 'RESTORE_LIVE',
        `Switched ${fleetData[siteId].name} to ${nextStatus.toUpperCase()}`
      );

      renderDashboard();
    } catch (err) {
      alert("Error updating status: " + err.message);
    }
  }

  // 4. Bulk Operations
  const bulkMaintBtn = document.getElementById('btn-bulk-maint');
  if (bulkMaintBtn) {
    bulkMaintBtn.onclick = async () => {
      if (!confirm("⚠️ Put ALL 8 managed websites under MAINTENANCE mode?")) return;
      try {
        const endpoint = `${SUPABASE_URL}/rest/v1/site_maintenance?site_id=neq.none`;
        await fetch(endpoint, {
          method: 'PATCH',
          headers: {
            'apikey': SUPABASE_KEY,
            'Authorization': `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 
            status: 'maintenance',
            last_changed: new Date().toISOString()
          })
        });

        addAuditLog('BULK_MAINTENANCE', 'Put ALL 8 projects under maintenance mode');
        await loadFleet();
      } catch (err) {
        alert("Bulk error: " + err.message);
      }
    };
  }

  const bulkLiveBtn = document.getElementById('btn-bulk-live');
  if (bulkLiveBtn) {
    bulkLiveBtn.onclick = async () => {
      if (!confirm("🟢 Restore ALL 8 managed websites to LIVE operation?")) return;
      try {
        const endpoint = `${SUPABASE_URL}/rest/v1/site_maintenance?site_id=neq.none`;
        await fetch(endpoint, {
          method: 'PATCH',
          headers: {
            'apikey': SUPABASE_KEY,
            'Authorization': `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 
            status: 'live',
            last_changed: new Date().toISOString()
          })
        });

        addAuditLog('BULK_RESTORE_LIVE', 'Restored ALL 8 projects to LIVE mode');
        await loadFleet();
      } catch (err) {
        alert("Bulk error: " + err.message);
      }
    };
  }

  // 5. Ping Latency (Browser Fetch)
  async function pingSite(siteId) {
    const site = fleetData[siteId];
    if (!site) return null;

    const start = performance.now();
    try {
      await fetch(site.url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' });
      const latency = Math.round(performance.now() - start);
      alert(`🛰️ Ping ${site.name}: ${latency} ms (Live & Reachable)`);
      return latency;
    } catch (e) {
      alert(`⚠️ Ping ${site.name}: Offline or unreachable`);
      return null;
    }
  }

  // Ping All Fleet
  const pingAllBtn = document.getElementById('btn-ping-all');
  if (pingAllBtn) {
    pingAllBtn.onclick = async () => {
      const icon = pingAllBtn.querySelector('i');
      if (icon) icon.classList.add('fa-spin');
      
      const start = performance.now();
      await loadFleet();
      const latency = Math.round(performance.now() - start);
      
      if (statLatency) statLatency.innerText = `${latency} ms`;
      if (icon) icon.classList.remove('fa-spin');
    };
  }

  // 6. Filter Buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter');
      renderDashboard();
    };
  });

  // 7. Edit Notice Modal
  function openEditModal(siteId) {
    const site = fleetData[siteId];
    if (!site) return;

    document.getElementById('modal-site-id').value = siteId;
    document.getElementById('modal-site-title').innerText = `Edit Notice: ${site.name}`;
    document.getElementById('modal-input-title').value = site.maintenance_title || 'Website under maintenance';
    document.getElementById('modal-input-msg').value = site.maintenance_msg || 'This website is currently undergoing scheduled maintenance. We should be back shortly.';
    document.getElementById('modal-input-return').value = site.estimated_return || '';
    document.getElementById('modal-input-bypass').value = site.bypass_key || 'fleet-admin-secret-2026';

    editModal.classList.add('open');
  }

  const modalCloseBtn = document.getElementById('modal-close-btn');
  if (modalCloseBtn) {
    modalCloseBtn.onclick = () => editModal.classList.remove('open');
  }
  const modalCancelBtn = document.getElementById('modal-cancel-btn');
  if (modalCancelBtn) {
    modalCancelBtn.onclick = () => editModal.classList.remove('open');
  }

  editForm.onsubmit = async (e) => {
    e.preventDefault();
    const siteId = document.getElementById('modal-site-id').value;

    const updatePayload = {
      maintenance_title: document.getElementById('modal-input-title').value,
      maintenance_msg: document.getElementById('modal-input-msg').value,
      estimated_return: document.getElementById('modal-input-return').value,
      bypass_key: document.getElementById('modal-input-bypass').value,
      last_changed: new Date().toISOString()
    };

    try {
      const endpoint = `${SUPABASE_URL}/rest/v1/site_maintenance?site_id=eq.${encodeURIComponent(siteId)}`;
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(updatePayload)
      });

      if (!res.ok) throw new Error("Failed to save notice to Supabase");
      const updated = await res.json();
      fleetData[siteId] = updated[0];
      editModal.classList.remove('open');
      addAuditLog('CONFIG_UPDATE', `Updated announcement notice for ${fleetData[siteId].name}`);
      renderDashboard();
    } catch (err) {
      alert("Error saving notice: " + err.message);
    }
  };

  // Safe Audit Log persistence
  function addAuditLog(action, details) {
    try {
      let logs = JSON.parse(localStorage.getItem('fleet_audit_logs') || '[]');
      logs.unshift({
        timestamp: new Date().toISOString(),
        action,
        details
      });
      if (logs.length > 50) logs = logs.slice(0, 50);
      localStorage.setItem('fleet_audit_logs', JSON.stringify(logs));
    } catch (e) {}
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Register ServiceWorker for Android PWA Installation
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        console.log('PWA ServiceWorker registered with scope:', reg.scope);
      }).catch((err) => {
        console.warn('PWA ServiceWorker registration skipped:', err);
      });
    });
  }

  // Periodic Auto-Sync from Supabase every 4 seconds
  loadFleet();
  setInterval(loadFleet, 4000);
});
