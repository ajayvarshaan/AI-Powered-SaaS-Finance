import Data from './data.js';
import { showToast, fmt, buildTicker, setActiveNav, initTheme, initModals, openModal, closeModal } from './ui.js';

const $ = id => document.getElementById(id);

const PAGE_SIZE = 8;
let currentPage = 1;
let activeFilter = 'all';
let searchQuery  = '';

const getFiltered = () => {
  let list = searchQuery ? Data.searchTransactions(searchQuery) : Data.filterTransactions(activeFilter);
  return list;
};

const renderTable = () => {
  const tbody = $('txBody');
  const all   = getFiltered();
  const total = all.length;
  const start = (currentPage - 1) * PAGE_SIZE;
  const page  = all.slice(start, start + PAGE_SIZE);

  $('txCount').textContent = `${total} transaction${total !== 1 ? 's' : ''}`;

  if (!page.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><div class="empty-state__icon">🔍</div><div class="empty-state__title">No transactions found</div><div class="empty-state__sub">Try adjusting your filters</div></div></td></tr>`;
    renderPagination(0);
    return;
  }

  tbody.innerHTML = page.map(tx => `
    <tr class="animate-fadeInUp">
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div class="tx-icon" style="background:${tx.iconBg}22;color:${tx.iconBg}">${tx.icon}</div>
          <div>
            <div class="tx-name">${tx.name}</div>
            <div class="tx-cat">${tx.cat}</div>
          </div>
        </div>
      </td>
      <td>${fmt.date(tx.date)}</td>
      <td><span class="tag tag--${typeTag(tx.type)}">${tx.type}</span></td>
      <td class="${tx.amount >= 0 ? 'amount-pos' : 'amount-neg'}">${tx.amount >= 0 ? '+' : ''}${fmt.currency(tx.amount)}</td>
      <td><span class="status-badge ${tx.status}">${tx.status}</span></td>
    </tr>
  `).join('');

  renderPagination(total);
};

const typeTag = t => ({ income:'green', expense:'red', buy:'blue', sell:'orange' }[t] || 'purple');

const renderPagination = total => {
  const pages = Math.ceil(total / PAGE_SIZE);
  const wrap  = $('pagination');
  if (!wrap) return;

  let html = `<button class="page-btn" id="prevPage" ${currentPage === 1 ? 'disabled' : ''}>‹</button>`;
  for (let i = 1; i <= pages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }
  html += `<button class="page-btn" id="nextPage" ${currentPage >= pages ? 'disabled' : ''}>›</button>`;
  wrap.innerHTML = html;

  wrap.querySelectorAll('[data-page]').forEach(btn => {
    btn.addEventListener('click', () => { currentPage = +btn.dataset.page; renderTable(); });
  });
  $('prevPage')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
  $('nextPage')?.addEventListener('click', () => { if (currentPage < pages) { currentPage++; renderTable(); } });
};

const initFilters = () => {
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter  = chip.dataset.filter;
      currentPage   = 1;
      renderTable();
    });
  });
};

const initSearch = () => {
  $('txSearch')?.addEventListener('input', e => {
    searchQuery = e.target.value.trim();
    currentPage = 1;
    renderTable();
  });
};

const initAddTx = () => {
  $('openAddTx')?.addEventListener('click', () => openModal('addTx'));
  $('closeAddTx')?.addEventListener('click', () => closeModal('addTx'));
  $('cancelAddTx')?.addEventListener('click', () => closeModal('addTx'));

  $('addTxForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const name   = $('txName').value.trim();
    const amount = parseFloat($('txAmount').value);
    const type   = $('txType').value;
    const cat    = $('txCat').value.trim() || type;
    if (!name || isNaN(amount)) return;
    const icons = { income:'💰', expense:'💸', buy:'📊', sell:'💵' };
    Data.addTransaction({ name, cat, icon: icons[type] || '💳', iconBg:'#6366f1', amount: type === 'expense' || type === 'buy' ? -Math.abs(amount) : Math.abs(amount), status:'completed', type });
    closeModal('addTx');
    currentPage = 1;
    renderTable();
    showToast('Transaction added!', 'success', '✅');
    e.target.reset();
  });
};

const renderSummaryCards = () => {
  const all = Data.getTransactions();
  const income  = all.filter(t => t.amount > 0).reduce((s,t) => s + t.amount, 0);
  const expense = all.filter(t => t.amount < 0).reduce((s,t) => s + t.amount, 0);
  const net     = income + expense;

  const el = id => $(id);
  if (el('sumIncome'))  el('sumIncome').textContent  = fmt.currency(income);
  if (el('sumExpense')) el('sumExpense').textContent = fmt.currency(Math.abs(expense));
  if (el('sumNet'))     el('sumNet').textContent     = fmt.currency(net);
};

const init = () => {
  initTheme();
  setActiveNav();
  buildTicker(Data.getTicker());
  renderSummaryCards();
  renderTable();
  initFilters();
  initSearch();
  initAddTx();
  initModals();
};

document.addEventListener('DOMContentLoaded', init);
