const getCSS = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

const resolveColor = c => {
  if (c.startsWith('--')) return getCSS(c);
  return c;
};

export const drawSparkline = (canvas, data, color = '#6366f1', fill = true) => {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  canvas.width  = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 2;

  const pts = data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * (w - pad * 2),
    y: h - pad - ((v - min) / range) * (h - pad * 2),
  }));

  ctx.clearRect(0, 0, w, h);

  if (fill) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, resolveColor(color) + '40');
    grad.addColorStop(1, resolveColor(color) + '00');
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length-1].x, h);
    ctx.lineTo(pts[0].x, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
  ctx.strokeStyle = resolveColor(color);
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.stroke();
};

export const drawLineChart = (canvas, labels, datasets, opts = {}) => {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  canvas.width  = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const pad = { top: 20, right: 20, bottom: 40, left: 52 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;

  const allVals = datasets.flatMap(d => d.data);
  const min = Math.min(...allVals) * 0.92;
  const max = Math.max(...allVals) * 1.05;
  const range = max - min;

  const xOf = i => pad.left + (i / (labels.length - 1)) * cw;
  const yOf = v => pad.top + ch - ((v - min) / range) * ch;

  ctx.clearRect(0, 0, w, h);

  const gridColor = getCSS('--border') || '#1e2d42';
  const textColor = getCSS('--text-2') || '#94a3b8';

  const gridCount = 5;
  for (let i = 0; i <= gridCount; i++) {
    const y = pad.top + (i / gridCount) * ch;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + cw, y);
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    const val = max - (i / gridCount) * range;
    ctx.fillStyle = textColor;
    ctx.font = `500 10px Inter, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(opts.yFormat ? opts.yFormat(val) : Math.round(val), pad.left - 6, y + 4);
  }

  labels.forEach((lbl, i) => {
    if (i % Math.ceil(labels.length / 6) !== 0 && i !== labels.length - 1) return;
    ctx.fillStyle = textColor;
    ctx.font = `500 10px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(lbl, xOf(i), h - pad.bottom + 16);
  });

  datasets.forEach(ds => {
    const color = resolveColor(ds.color);
    const pts = ds.data.map((v, i) => ({ x: xOf(i), y: yOf(v) }));

    if (ds.fill !== false) {
      const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
      grad.addColorStop(0, color + '28');
      grad.addColorStop(1, color + '00');
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(pts[pts.length-1].x, pad.top + ch);
      ctx.lineTo(pts[0].x, pad.top + ch);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    const last = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = getCSS('--surface') || '#111827';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
};

export const drawBarChart = (canvas, labels, datasets, opts = {}) => {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  canvas.width  = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const pad = { top: 20, right: 20, bottom: 40, left: 52 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;

  const allVals = datasets.flatMap(d => d.data);
  const max = Math.max(...allVals) * 1.1;

  const groupW = cw / labels.length;
  const barW   = (groupW * 0.7) / datasets.length;
  const gap    = groupW * 0.15;

  const gridColor = getCSS('--border') || '#1e2d42';
  const textColor = getCSS('--text-2') || '#94a3b8';

  ctx.clearRect(0, 0, w, h);

  for (let i = 0; i <= 5; i++) {
    const y = pad.top + (i / 5) * ch;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + cw, y);
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.stroke();
    const val = max - (i / 5) * max;
    ctx.fillStyle = textColor;
    ctx.font = `500 10px Inter, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(opts.yFormat ? opts.yFormat(val) : Math.round(val), pad.left - 6, y + 4);
  }

  labels.forEach((lbl, i) => {
    if (i % Math.ceil(labels.length / 6) !== 0 && i !== labels.length - 1) return;
    ctx.fillStyle = textColor;
    ctx.font = `500 10px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(lbl, pad.left + i * groupW + groupW / 2, h - pad.bottom + 16);
  });

  datasets.forEach((ds, di) => {
    const color = resolveColor(ds.color);
    ds.data.forEach((val, i) => {
      const barH = (val / max) * ch;
      const x = pad.left + i * groupW + gap + di * (barW + 2);
      const y = pad.top + ch - barH;
      const r = Math.min(4, barW / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, y + barH);
      ctx.lineTo(x, y + barH);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fillStyle = color + 'cc';
      ctx.fill();
    });
  });
};

export const drawDonut = (canvas, segments, opts = {}) => {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const size = canvas.offsetWidth;
  canvas.width  = size * dpr;
  canvas.height = size * dpr;
  ctx.scale(dpr, dpr);

  const cx = size / 2;
  const cy = size / 2;
  const r  = size * 0.38;
  const ir = r * 0.62;

  const total = segments.reduce((s, seg) => s + seg.value, 0);
  let angle = -Math.PI / 2;

  ctx.clearRect(0, 0, size, size);

  segments.forEach(seg => {
    const sweep = (seg.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = resolveColor(seg.color);
    ctx.fill();
    angle += sweep;
  });

  ctx.beginPath();
  ctx.arc(cx, cy, ir, 0, Math.PI * 2);
  ctx.fillStyle = getCSS('--surface') || '#111827';
  ctx.fill();

  if (opts.centerLabel) {
    ctx.fillStyle = getCSS('--text') || '#f0f4ff';
    ctx.font = `700 ${size * 0.12}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.centerLabel, cx, cy - size * 0.04);
    ctx.fillStyle = getCSS('--text-2') || '#94a3b8';
    ctx.font = `500 ${size * 0.07}px Inter, sans-serif`;
    ctx.fillText(opts.centerSub || '', cx, cy + size * 0.1);
  }
};

export const resizeObserver = (canvas, redraw) => {
  const ro = new ResizeObserver(() => redraw());
  ro.observe(canvas.parentElement);
  return ro;
};
