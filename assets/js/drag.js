import Store from './store.js';

let dragId = null;

const onDragStart = e => {
  dragId = e.currentTarget.dataset.id;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
};

const onDragEnd = e => {
  e.currentTarget.classList.remove('dragging');
  document.querySelectorAll('.column__body').forEach(b => b.classList.remove('drop-zone-active'));
};

const onDragOver = e => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.classList.add('drop-zone-active');
};

const onDragLeave = e => e.currentTarget.classList.remove('drop-zone-active');

const onDrop = (e, onStatusChange) => {
  e.preventDefault();
  e.currentTarget.classList.remove('drop-zone-active');
  const col = e.currentTarget.closest('.column');
  if (!col || !dragId) return;
  const newStatus = col.dataset.status;
  const task = Store.getById(dragId);
  if (task && task.status !== newStatus) {
    Store.update(dragId, { status: newStatus });
    onStatusChange();
  }
  dragId = null;
};

export const initDrag = (card, onStatusChange) => {
  card.setAttribute('draggable', true);
  card.addEventListener('dragstart', onDragStart);
  card.addEventListener('dragend', onDragEnd);
};

export const initDropZones = onStatusChange => {
  document.querySelectorAll('.column__body').forEach(zone => {
    zone.addEventListener('dragover', onDragOver);
    zone.addEventListener('dragleave', onDragLeave);
    zone.addEventListener('drop', e => onDrop(e, onStatusChange));
  });
};
