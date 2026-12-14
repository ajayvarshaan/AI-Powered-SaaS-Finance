import Data from './data.js';
import { drawLineChart, drawBarChart, drawSparkline, resizeObserver } from './charts.js';
import { showToast, fmt, animateCount, buildTicker, setActiveNav, initTheme, initModals, openModal, closeModal } from './ui.js';

const $ = id => document.getElementById(id);

const state = Data.get();

const renderKPIs = () => {
  const kpis = [
    { id: 'kpiBalance', val: state.balance,       prefix: '$', prev: state.kpiHistory.balance,  color: '#6366f1' },
    { id: 'kpiIncome',  val: state.monthlyIncome,  prefix: '$', prev: state.kpiHistory.income,   color: '#10b981' },
    { id: 'kpiExpense', val: state.monthlyExpense, prefix: '$', prev: state.kpiHistory.expense,  color: '#ef4444' },
    { id: 'kpiReturns', val: state.returns,        prefix: '$', prev: state.kpiHistory.returns,  color: '#8b5cf6' },
  ];

  kpis.forEach(k => {
    const el = $(k.id);
    if (el) animateCount(el, k.val, k.prefix);

    requestAnimationFrame(() => {
      const spark = $(`${k.id}Spark`);
      if (!spark) return;
      drawSparkline(spark, k.prev, k.color);
    });
  });
};

const renderRevenueChart = (type = 'line') => {
  const canvas = $('revenueChart');
  if (!canvas) return;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const datasets = [
    { data: state.revenueMonthly, color: '--accent', label: 'Revenue' },
    { data: state.expenseMonthly, color: '--red',    label: 'Expenses', fill: false },
  ];
  if (type === 'bar') drawBarChart(canvas, months, datasets, { yFormat: v => fmt.compact(v) });
  else                drawLineChart(canvas, months, datasets, { yFormat: v => fmt.compact(v) });
};

const renderPortfolioList = () => {
  const list = $('portfolioList');
  if (!list) return;
  list.innerHTML = state.portfolio.slice(0, 4).map(a => `
    <div class="asset-row animate-fadeInUp">
      <div class="asset-logo" style="background:${a.color}22;color:${a.color}">${a.logo}</div>
      <div class="asset-info">
        <div class="asset-name">${a.name}</div>
        <div class="asset-sym">${a.sym} · ${a.shares} shares</div>
      </div>
      <div class="asset-values">
        <div class="asset-price">${fmt.currency(a.price)}</div>
        <div class="asset-chg ${a.changePct >= 0 ? 'up' : 'down'}">${fmt.pct(a.changePct)}</div>
      </div>
    </div>
  `).join('');
};

const renderInsights = () => {
  const wrap = $('insightsWrap');
  if (!wrap) return;
  const icons = { positive: '📈', warning: '⚠️', info: '💡' };
  wrap.innerHTML = state.insights.map((ins, i) => `
    <div class="ai-insight animate-fadeInUp delay-${i + 1}">
      <div class="ai-insight__icon">${icons[ins.type]}</div>
      <div class="ai-insight__body">
        <div class="ai-insight__title">${ins.title}</div>
        <div class="ai-insight__text">${ins.text}</div>
      </div>
    </div>
  `).join('');
};

const renderRecentTx = () => {
  const tbody = $('recentTxBody');
  if (!tbody) return;
  tbody.innerHTML = state.transactions.slice(0, 5).map(tx => `
    <tr class="animate-fadeInUp">
      <td>
        <div class="tx-cell">
          <div class="tx-icon" style="background:${tx.iconBg}22;color:${tx.iconBg}">${tx.icon}</div>
          <div class="tx-info">
            <div class="tx-name">${tx.name}</div>
            <div class="tx-cat">${tx.cat}</div>
          </div>
        </div>
      </td>
      <td>${fmt.date(tx.date)}</td>
      <td class="${tx.amount >= 0 ? 'amount-pos' : 'amount-neg'}">${tx.amount >= 0 ? '+' : ''}${fmt.currency(tx.amount)}</td>
      <td><span class="status-badge ${tx.status}">${tx.status}</span></td>
    </tr>
  `).join('');
};

const initChartTabs = () => {
  document.querySelectorAll('.chart-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      tab.closest('.chart-tabs').querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderRevenueChart(tab.dataset.type);
    });
  });
};

const initRangeBtns = () => {
  document.querySelectorAll('.range-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.range-selector').querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderRevenueChart(document.querySelector('.chart-tab.active')?.dataset.type || 'line');
    });
  });
};

const initQuickAdd = () => {
  $('openQuickAdd')?.addEventListener('click', () => openModal('quickAdd'));
  $('closeQuickAdd')?.addEventListener('click', () => closeModal('quickAdd'));
  $('cancelQuickAdd')?.addEventListener('click', () => closeModal('quickAdd'));

  $('quickAddForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const name   = $('qaName').value.trim();
    const amount = parseFloat($('qaAmount').value);
    const type   = $('qaType').value;
    if (!name || isNaN(amount)) return;
    const icons = { income: '💰', expense: '💸', buy: '📊', sell: '💵' };
    Data.addTransaction({
      name, cat: type,
      icon: icons[type] || '💳',
      iconBg: '#6366f1',
      amount: (type === 'expense' || type === 'buy') ? -Math.abs(amount) : Math.abs(amount),
      status: 'completed', type,
    });
    closeModal('quickAdd');
    renderRecentTx();
    showToast('Transaction added!', 'success', '✅');
    e.target.reset();
  });
};

const init = () => {
  initTheme();
  setActiveNav();
  buildTicker(Data.getTicker());
  renderKPIs();
  renderRevenueChart();
  renderPortfolioList();
  renderInsights();
  renderRecentTx();
  initChartTabs();
  initRangeBtns();
  initQuickAdd();
  initModals();

  const canvas = $('revenueChart');
  if (canvas) resizeObserver(canvas, () => renderRevenueChart(document.querySelector('.chart-tab.active')?.dataset.type || 'line'));
};

document.addEventListener('DOMContentLoaded', init);
