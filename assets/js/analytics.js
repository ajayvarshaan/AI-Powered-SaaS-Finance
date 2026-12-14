import Data from './data.js';
import { drawLineChart, drawBarChart, drawDonut, resizeObserver } from './charts.js';
import { buildTicker, setActiveNav, initTheme } from './ui.js';

const $ = id => document.getElementById(id);

const state = Data.get();
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const renderRevChart = (type = 'line') => {
  const canvas = $('revChart');
  if (!canvas) return;
  const ds = [{ data: state.revenueMonthly, color: '--accent', label: 'Revenue' }];
  if (type === 'bar') drawBarChart(canvas, months, ds, { yFormat: v => `$${Math.round(v/1000)}k` });
  else                drawLineChart(canvas, months, ds, { yFormat: v => `$${Math.round(v/1000)}k` });
};

const renderIncExp = () => {
  const canvas = $('incExpChart');
  if (!canvas) return;
  drawBarChart(canvas, months, [
    { data: state.revenueMonthly, color: '--accent' },
    { data: state.expenseMonthly, color: '--red' },
  ], { yFormat: v => `$${Math.round(v/1000)}k` });
};

const expCategories = [
  { label: 'Housing',       value: 2200, color: '#8b5cf6' },
  { label: 'Subscriptions', value: 899,  color: '#6366f1' },
  { label: 'Utilities',     value: 370,  color: '#3b82f6' },
  { label: 'Food',          value: 620,  color: '#10b981' },
  { label: 'Other',         value: 231,  color: '#f59e0b' },
];

const renderExpBreak = () => {
  const canvas = $('expBreakChart');
  if (!canvas) return;
  const total = expCategories.reduce((s, c) => s + c.value, 0);
  drawDonut(canvas, expCategories.map(c => ({ value: c.value, color: c.color })), {
    centerLabel: `$${(total/1000).toFixed(1)}k`,
    centerSub: 'Total',
  });

  const legend = $('expLegend');
  if (legend) {
    legend.innerHTML = expCategories.map(c => `
      <div class="legend-item">
        <div class="legend-dot" style="background:${c.color}"></div>
        <span class="legend-label">${c.label}</span>
        <span class="legend-val">$${c.value}</span>
        <span class="legend-pct">${Math.round(c.value/total*100)}%</span>
      </div>
    `).join('');
  }
};

const portGrowth = [198400,210000,218000,228000,240000,252000,261000,270000,275000,280000,282000,284750];

const renderPortGrowth = () => {
  const canvas = $('portGrowthChart');
  if (!canvas) return;
  drawLineChart(canvas, months, [
    { data: portGrowth, color: '--green', label: 'Portfolio Value' },
  ], { yFormat: v => `$${Math.round(v/1000)}k` });
};

const metrics = [
  { label: 'Sharpe Ratio',      value: '2.14',  bar: 71, color: '#6366f1' },
  { label: 'Beta',              value: '0.87',  bar: 58, color: '#10b981' },
  { label: 'Alpha',             value: '+4.2%', bar: 84, color: '#8b5cf6' },
  { label: 'Max Drawdown',      value: '-8.3%', bar: 28, color: '#ef4444' },
  { label: 'Win Rate',          value: '68%',   bar: 68, color: '#f59e0b' },
];

const renderMetrics = () => {
  const wrap = $('metricsWrap');
  if (!wrap) return;
  wrap.innerHTML = metrics.map(m => `
    <div>
      <div style="display:flex;justify-content:space-between;margin-bottom:5px">
        <span style="font-size:0.82rem;color:var(--text-2)">${m.label}</span>
        <span style="font-size:0.82rem;font-weight:700">${m.value}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-bar__fill" style="width:${m.bar}%;background:${m.color}"></div>
      </div>
    </div>
  `).join('');
};

const initTabs = () => {
  [$('revLineTab'), $('revBarTab')].forEach(btn => {
    btn?.addEventListener('click', () => {
      [$('revLineTab'), $('revBarTab')].forEach(b => b?.classList.remove('active'));
      btn.classList.add('active');
      renderRevChart(btn.dataset.type);
    });
  });
};

const init = () => {
  initTheme();
  setActiveNav();
  buildTicker(Data.getTicker());
  renderRevChart();
  renderIncExp();
  renderExpBreak();
  renderPortGrowth();
  renderMetrics();
  initTabs();

  const rc = $('revChart');
  if (rc) resizeObserver(rc, () => renderRevChart($('revLineTab')?.classList.contains('active') ? 'line' : 'bar'));
  const ic = $('incExpChart');
  if (ic) resizeObserver(ic, renderIncExp);
  const pg = $('portGrowthChart');
  if (pg) resizeObserver(pg, renderPortGrowth);
};

document.addEventListener('DOMContentLoaded', init);
