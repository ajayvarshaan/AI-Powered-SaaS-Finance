const STORAGE_KEY = 'finvue_data';

const seed = {
  user: { name: 'Alex Morgan', role: 'Pro Investor', initials: 'AM' },
  balance: 284750.42,
  invested: 198400.00,
  returns: 86350.42,
  returnsPct: 43.52,
  monthlyIncome: 12480.00,
  monthlyExpense: 4320.00,

  kpiHistory: {
    balance:  [241000,248000,255000,261000,270000,278000,284750],
    income:   [10200,11000,10800,12100,11900,12200,12480],
    expense:  [3800,4100,3950,4400,4200,4100,4320],
    returns:  [62000,68000,72000,76000,80000,84000,86350],
  },

  revenueMonthly: [42000,48000,45000,52000,58000,54000,61000,67000,63000,71000,76000,82000],
  expenseMonthly: [28000,31000,29000,34000,36000,33000,38000,41000,39000,44000,47000,51000],

  portfolio: [
    { id:'p1', name:'Apple Inc.',     sym:'AAPL', logo:'🍎', color:'#6366f1', price:189.84, change:+2.34, changePct:+1.25, shares:42,  alloc:28 },
    { id:'p2', name:'NVIDIA Corp.',   sym:'NVDA', logo:'🟢', color:'#10b981', price:875.40, change:+18.2, changePct:+2.12, shares:18,  alloc:22 },
    { id:'p3', name:'Microsoft',      sym:'MSFT', logo:'🪟', color:'#3b82f6', price:415.26, change:-3.14, changePct:-0.75, shares:30,  alloc:18 },
    { id:'p4', name:'Tesla Inc.',     sym:'TSLA', logo:'⚡', color:'#ef4444', price:248.50, change:+5.60, changePct:+2.30, shares:55,  alloc:14 },
    { id:'p5', name:'Alphabet Inc.',  sym:'GOOGL',logo:'🔍', color:'#f59e0b', price:175.98, change:-1.22, changePct:-0.69, shares:25,  alloc:10 },
    { id:'p6', name:'Amazon.com',     sym:'AMZN', logo:'📦', color:'#8b5cf6', price:192.45, change:+3.80, changePct:+2.01, shares:20,  alloc:8  },
  ],

  transactions: [
    { id:'t1',  name:'NVIDIA Corp.',   cat:'Stock Buy',   icon:'🟢', iconBg:'#10b981', amount:-15750.00, status:'completed', date:'2025-07-08', type:'buy'  },
    { id:'t2',  name:'Salary Deposit', cat:'Income',      icon:'💰', iconBg:'#6366f1', amount:+12480.00, status:'completed', date:'2025-07-07', type:'income'},
    { id:'t3',  name:'Apple Inc.',     cat:'Stock Buy',   icon:'🍎', iconBg:'#6366f1', amount:-7980.00,  status:'completed', date:'2025-07-06', type:'buy'  },
    { id:'t4',  name:'AWS Services',   cat:'Subscription',icon:'☁️', iconBg:'#f59e0b', amount:-299.00,   status:'completed', date:'2025-07-05', type:'expense'},
    { id:'t5',  name:'Tesla Inc.',     cat:'Stock Sell',  icon:'⚡', iconBg:'#ef4444', amount:+13640.00, status:'completed', date:'2025-07-04', type:'sell' },
    { id:'t6',  name:'Dividend — MSFT',cat:'Dividend',    icon:'💵', iconBg:'#3b82f6', amount:+840.00,   status:'completed', date:'2025-07-03', type:'income'},
    { id:'t7',  name:'Rent Payment',   cat:'Housing',     icon:'🏠', iconBg:'#8b5cf6', amount:-2200.00,  status:'completed', date:'2025-07-02', type:'expense'},
    { id:'t8',  name:'Alphabet Inc.',  cat:'Stock Buy',   icon:'🔍', iconBg:'#f59e0b', amount:-4399.50,  status:'pending',   date:'2025-07-01', type:'buy'  },
    { id:'t9',  name:'Freelance Work', cat:'Income',      icon:'💻', iconBg:'#10b981', amount:+3200.00,  status:'completed', date:'2025-06-30', type:'income'},
    { id:'t10', name:'Amazon.com',     cat:'Stock Buy',   icon:'📦', iconBg:'#8b5cf6', amount:-3849.00,  status:'failed',    date:'2025-06-29', type:'buy'  },
    { id:'t11', name:'Utilities',      cat:'Bills',       icon:'⚡', iconBg:'#ef4444', amount:-185.00,   status:'completed', date:'2025-06-28', type:'expense'},
    { id:'t12', name:'Bonus Payment',  cat:'Income',      icon:'🎯', iconBg:'#6366f1', amount:+5000.00,  status:'completed', date:'2025-06-27', type:'income'},
  ],

  insights: [
    { id:'i1', title:'Portfolio Momentum', text:'Your tech holdings are up 8.4% this week. NVDA leads with +12.1%. Consider rebalancing if allocation exceeds 25%.', type:'positive' },
    { id:'i2', title:'Spending Alert',     text:'Monthly expenses increased 5.4% vs last month. Subscription costs rose by $120. Review recurring charges.', type:'warning' },
    { id:'i3', title:'Opportunity Detected', text:'AMZN is trading 12% below its 52-week high. Historical patterns suggest a potential recovery window.', type:'info' },
  ],

  ticker: [
    { sym:'AAPL',  val:'$189.84', chg:'+1.25%', up:true  },
    { sym:'NVDA',  val:'$875.40', chg:'+2.12%', up:true  },
    { sym:'MSFT',  val:'$415.26', chg:'-0.75%', up:false },
    { sym:'TSLA',  val:'$248.50', chg:'+2.30%', up:true  },
    { sym:'GOOGL', val:'$175.98', chg:'-0.69%', up:false },
    { sym:'AMZN',  val:'$192.45', chg:'+2.01%', up:true  },
    { sym:'BTC',   val:'$67,420', chg:'+3.44%', up:true  },
    { sym:'ETH',   val:'$3,812',  chg:'+1.88%', up:true  },
    { sym:'SPY',   val:'$524.10', chg:'+0.42%', up:true  },
    { sym:'QQQ',   val:'$448.30', chg:'+0.88%', up:true  },
  ],
};

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...seed, ...JSON.parse(raw) } : seed;
  } catch { return seed; }
};

const save = data => {
  const { transactions, portfolio } = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions, portfolio }));
};

let state = load();

const Data = {
  get: () => state,
  getTransactions: () => [...state.transactions],
  getPortfolio: () => [...state.portfolio],
  getTicker: () => [...state.ticker],
  getInsights: () => [...state.insights],

  addTransaction(tx) {
    const entry = { ...tx, id: `t${Date.now()}`, date: new Date().toISOString().slice(0,10) };
    state.transactions.unshift(entry);
    save(state);
    return entry;
  },

  filterTransactions(type) {
    return type === 'all' ? [...state.transactions] : state.transactions.filter(t => t.type === type);
  },

  searchTransactions(q) {
    const lq = q.toLowerCase();
    return state.transactions.filter(t => t.name.toLowerCase().includes(lq) || t.cat.toLowerCase().includes(lq));
  },

  portfolioStats() {
    const p = state.portfolio;
    const totalValue = p.reduce((s, a) => s + a.price * a.shares, 0);
    const totalGain  = p.reduce((s, a) => s + (a.change * a.shares), 0);
    return { totalValue, totalGain, count: p.length };
  },
};

export default Data;
