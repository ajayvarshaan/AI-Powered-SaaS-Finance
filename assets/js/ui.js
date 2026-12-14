const $ = id => document.getElementById(id);

export const showToast = (msg, type = 'info', icon = '') => {
  const t = $('toast');
  if (!t) return;
  t.innerHTML = `${icon ? `<span>${icon}</span>` : ''}<span>${msg}</span>`;
  t.className = `toast ${type} show`;
  t.addEventListener('animationend', () => { t.className = 'toast'; }, { once: true });
};

export const fmt = {
  currency: v => new Intl.NumberFormat('en-US', { style:'currency', currency:'USD', minimumFractionDigits: 2 }).format(v),
  compact:  v => new Intl.NumberFormat('en-US', { notation:'compact', maximumFractionDigits: 1 }).format(v),
  pct:      v => `${v > 0 ? '+' : ''}${v.toFixed(2)}%`,
  date:     iso => new Date(iso).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }),
};

export const animateCount = (el, target, prefix = '', suffix = '', duration = 900) => {
  const start = performance.now();
  const from  = parseFloat(el.dataset.prev || 0);
  el.dataset.prev = target;
  const step = ts => {
    const p = Math.min((ts - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const val = from + (target - from) * ease;
    el.textContent = prefix + (Number.isInteger(target) ? Math.round(val) : val.toFixed(2)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

export const buildTicker = (items) => {
  const inner = $('tickerInner');
  if (!inner) return;
  const html = [...items, ...items].map(t =>
    `<span class="ticker-item"><span class="ticker-sym">${t.sym}</span><span class="ticker-val">${t.val}</span><span class="ticker-chg ${t.up ? 'up' : 'down'}">${t.up ? '▲' : '▼'} ${t.chg}</span></span>`
  ).join('');
  inner.innerHTML = html;
};

export const setActiveNav = () => {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === path);
  });
};

export const initTheme = () => {
  const saved = localStorage.getItem('finvue_theme') || 'dark';
  document.documentElement.dataset.theme = saved;
  const btn = $('themeToggle');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀' : '🌙';
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('finvue_theme', next);
      btn.textContent = next === 'dark' ? '☀' : '🌙';
    });
  }
};

export const openModal = id => $(`${id}Overlay`)?.classList.add('open');
export const closeModal = id => $(`${id}Overlay`)?.classList.remove('open');

export const initModals = () => {
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open'));
  });
};
