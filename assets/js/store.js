const STORAGE_KEY = 'taskflow_tasks';

const defaultTasks = [
  { id: '1', title: 'Design system setup', desc: 'Configure color tokens and typography scale', priority: 'high', status: 'done', due: '2025-07-01' },
  { id: '2', title: 'API integration', desc: 'Connect REST endpoints to the dashboard', priority: 'high', status: 'inprogress', due: '2025-07-10' },
  { id: '3', title: 'Write unit tests', desc: 'Cover core utility functions with Jest', priority: 'medium', status: 'todo', due: '2025-07-15' },
  { id: '4', title: 'Accessibility audit', desc: 'Run axe-core and fix WCAG violations', priority: 'medium', status: 'todo', due: '2025-07-18' },
  { id: '5', title: 'Performance profiling', desc: 'Identify and fix render bottlenecks', priority: 'low', status: 'inprogress', due: '2025-07-12' },
];

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultTasks;
  } catch {
    return defaultTasks;
  }
};

const save = tasks => localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));

let tasks = load();

const Store = {
  getAll: () => [...tasks],
  getById: id => tasks.find(t => t.id === id),
  add(task) {
    const entry = { ...task, id: crypto.randomUUID() };
    tasks.push(entry);
    save(tasks);
    return entry;
  },
  update(id, patch) {
    tasks = tasks.map(t => t.id === id ? { ...t, ...patch } : t);
    save(tasks);
  },
  remove(id) {
    tasks = tasks.filter(t => t.id !== id);
    save(tasks);
  },
  filter(status) {
    return status === 'all' ? [...tasks] : tasks.filter(t => t.status === status);
  },
  search(query) {
    const q = query.toLowerCase();
    return tasks.filter(t =>
      t.title.toLowerCase().includes(q) || t.desc?.toLowerCase().includes(q)
    );
  },
  stats() {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const todo = tasks.filter(t => t.status === 'todo').length;
    const inprogress = tasks.filter(t => t.status === 'inprogress').length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { total, done, todo, inprogress, pct };
  }
};

export default Store;
