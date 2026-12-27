function initScenarioTabs() {
  const roots = document.querySelectorAll<HTMLElement>('[data-scenario-root]');

  for (const root of roots) {
    const caseTabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-case-tab]'));
    const casePanels = Array.from(root.querySelectorAll<HTMLElement>('[data-case-panel]'));

    const activateCase = (caseId: string) => {
      for (const tab of caseTabs) {
        const selected = tab.dataset.caseTab === caseId;
        tab.classList.toggle('is-active', selected);
        tab.setAttribute('aria-selected', String(selected));
      }
      for (const panel of casePanels) {
        const selected = panel.dataset.casePanel === caseId;
        panel.classList.toggle('is-hidden', !selected);
      }
    };

    caseTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        const id = tab.dataset.caseTab;
        if (id) activateCase(id);
      });

      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const dir = event.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (index + dir + caseTabs.length) % caseTabs.length;
        const nextTab = caseTabs[nextIdx];
        const nextId = nextTab?.dataset.caseTab;
        if (nextTab && nextId) {
          activateCase(nextId);
          nextTab.focus();
        }
      });
    });

    const variantBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-variant-btn]'));
    for (const btn of variantBtns) {
      btn.addEventListener('click', () => {
        const parentCase = btn.dataset.parentCase;
        const variantId = btn.dataset.variantBtn;
        if (!parentCase || !variantId) return;

        const siblingBtns = root.querySelectorAll<HTMLButtonElement>(
          `[data-variant-btn][data-parent-case="${parentCase}"]`,
        );
        const siblingPanels = root.querySelectorAll<HTMLElement>(
          `[data-variant-panel][data-parent-case="${parentCase}"]`,
        );

        for (const sBtn of siblingBtns) {
          const active = sBtn.dataset.variantBtn === variantId;
          sBtn.classList.toggle('is-active', active);
          sBtn.setAttribute('aria-pressed', String(active));
        }

        for (const sPanel of siblingPanels) {
          const active = sPanel.dataset.variantPanel === variantId;
          sPanel.classList.toggle('is-hidden', !active);
        }
      });
    }
  }
}

initScenarioTabs();
