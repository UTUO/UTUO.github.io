function initCourseworkFilter() {
  const root = document.querySelector<HTMLElement>('[data-coursework-filter-root]');
  if (!root) return;

  const instructorSelect = root.querySelector<HTMLSelectElement>('#filter-instructor');
  const statusButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-status-filter]'));
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-filter-reset]');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-coursework-card]'));
  const countEl = root.querySelector<HTMLElement>('[data-visible-count]');
  const emptyStateEl = root.querySelector<HTMLElement>('[data-empty-state]');

  let activeInstructor = 'all';
  let activeStatus = 'all';

  const applyFilters = () => {
    let visible = 0;

    for (const card of cards) {
      const cardInstructor = card.dataset.instructor ?? '';
      const cardStatus = card.dataset.status ?? '';

      const matchesInstructor = activeInstructor === 'all' || cardInstructor === activeInstructor;
      const matchesStatus = activeStatus === 'all' || cardStatus === activeStatus;
      const show = matchesInstructor && matchesStatus;

      card.hidden = !show;
      if (show) visible += 1;
    }

    if (countEl) {
      countEl.textContent = String(visible);
    }

    if (emptyStateEl) {
      emptyStateEl.hidden = visible > 0;
    }
  };

  instructorSelect?.addEventListener('change', () => {
    activeInstructor = instructorSelect.value;
    applyFilters();
  });

  for (const btn of statusButtons) {
    btn.addEventListener('click', () => {
      activeStatus = btn.dataset.statusFilter ?? 'all';
      for (const b of statusButtons) {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-pressed', String(isCurrent));
      }
      applyFilters();
    });
  }

  resetBtn?.addEventListener('click', () => {
    activeInstructor = 'all';
    activeStatus = 'all';
    if (instructorSelect) {
      instructorSelect.value = 'all';
    }
    for (const b of statusButtons) {
      const isAll = b.dataset.statusFilter === 'all';
      b.classList.toggle('is-active', isAll);
      b.setAttribute('aria-pressed', String(isAll));
    }
    applyFilters();
  });

  applyFilters();
}

initCourseworkFilter();
