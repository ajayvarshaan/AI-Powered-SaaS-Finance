import Data from './data.js';
import { drawDonut, drawSparkline, resizeObserver } from './charts.js';
import { showToast, fmt, animateCount, buildTicker, setActiveNav, initTheme } from './ui.js';

const $ = id => document.getElementById(id);

const mockHistory = () => Array.from({ length: 7 }, (_, i) => 150 + Math.random() * 80 + i * 12);

const renderDonut = () => {
  const canvas = $('donutChart');
  if (!canvas) return;
  const portfolio = Data.getPortfolio();
  const segments  = portfolio.map(a => ({ value: a.alloc, color: a.color }));
  drawDonut(canvas, segments, { centerLabel: `${portfolio.length}`, centerSub: 'Assets' });
};

const renderLegend = () => {
  const wrap = $('donutLegend');
  if (!wrap) return;
  const portfolio = Data.getPortfolio();
  const total = portfolio.reduce((s, a) => s + a.price * a.shares, 0);
  wrap.innerHTML = portfolio.map(a => `
    <div class="legend-item">
      <div class="legend-dot" style="background:${a.color}"></div>
      <span class="legend-label">${a.sym}</span>
      <span class="legend-val">${fmt.currency(a.price * a.shares)}</span>
      <span class="legend-pct">${a.alloc}%</span>
    </div>
  `).join('');
};

const renderHoldings = () => {
  const tbody = $('holdingsBody');
  if (!tbody) return;
  const portfolio = Data.getPortfolio();
  tbody.innerHTML = portfolio.map((a, i) => {
    const value    = a.price * a.shares;
    const dayGain  = a.change * a.shares;
    const sparkId  = `spark-${a.id}`;
    return `
      <tr class="animate-fadeInUp delay-${Math.min(i+1,6)}">
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="asset-logo" style="background:${a.color}22;color:${a.color}">${a.logo}</div>
            <div>
              <div class="asset-name">${a.name}</div>
              <div class="asset-sym">${a.sym}</div>
            </div>
          </div>
        </td>
        <td style="font-weight:700">${fmt.currency(a.price)}</td>
        <td>${a.shares}</td>
        <td style="font-weight:700">${fmt.currency(value)}</td>
        <td class="${dayGain >= 0 ? 'amount-pos' : 'amount-neg'}">${dayGain >= 0 ? '+' : ''}${fmt.currency(dayGain)}</td>
        <td class="${a.changePct >= 0 ? 'amount-pos' : 'amount-neg'}">${fmt.pct(a.changePct)}</td>
        <td style="width:100px">
          <canvas id="${sparkId}" class="kpi-card__sparkline" style="width:100px;height:32px"></canvas>
        </td>
        <td><span class="tag tag--${a.changePct >= 0 ? 'green' : 'red'}">${a.changePct >= 0 ? 'Gain' : 'Loss'}</span></td>
      </tr>
    `;
  }).join('');

  portfolio.forEach(a => {
    const spark = $(`spark-${a.id}`);
    if (spark) {
      spark.style.width  = '100px';
      spark.style.height = '32px';
      requestAnimationFrame(() => drawSparkline(spark, mockHistory(), a.color, true));
    }
  });
};

const renderStats = () => {
  const stats = Data.portfolioStats();
  const el = id => $(id);
  if (el('portValue')) animateCount(el('portValue'), stats.totalValue, '$');
  if (el('portGain'))  animateCount(el('portGain'),  stats.totalGain,  stats.totalGain >= 0 ? '+$' : '-$');
  if (el('portCount')) el('portCount').textContent = stats.count;
};

const renderAllocation = () => {
  const wrap = $('allocationBars');
  if (!wrap) return;
  const portfolio = Data.getPortfolio();
  wrap.innerHTML = portfolio.map(a => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px">
        <span style="font-size:0.82rem;font-weight:600">${a.sym}</span>
        <span style="font-size:0.78rem;color:var(--text-2)">${a.alloc}%</span>
      </div>
      <div class="progress-bar">
        <div class="progress-bar__fill" style="width:${a.alloc}%;background:${a.color}"></div>
      </div>
    </div>
  `).join('');
};

const init = () => {
  initTheme();
  setActiveNav();
  buildTicker(Data.getTicker());
  renderStats();
  renderDonut();
  renderLegend();
  renderHoldings();
  renderAllocation();

  const canvas = $('donutChart');
  if (canvas) resizeObserver(canvas, renderDonut);
};

document.addEventListener('DOMContentLoaded', init);
