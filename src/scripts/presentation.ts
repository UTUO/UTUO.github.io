const deck = document.querySelector<HTMLElement>('[data-pres-deck]');
const slides = Array.from(document.querySelectorAll<HTMLElement>('[data-pres-slide]'));
const dots = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pres-dot]'));
const prevBtn = document.querySelector<HTMLButtonElement>('[data-pres-prev]');
const nextBtn = document.querySelector<HTMLButtonElement>('[data-pres-next]');
const counterEl = document.querySelector<HTMLElement>('[data-pres-counter]');
const fsBtn = document.querySelector<HTMLButtonElement>('[data-pres-fullscreen]');

if (deck && slides.length > 0) {
  let currentIndex = 0;

  const parseInitialIndex = (): number => {
    const params = new URLSearchParams(window.location.search);
    const paramSlide = Number.parseInt(params.get('slide') ?? '', 10);
    if (!Number.isNaN(paramSlide) && paramSlide >= 1 && paramSlide <= slides.length) {
      return paramSlide - 1;
    }

    const hashMatch = window.location.hash.match(/(\d+)/);
    if (hashMatch) {
      const hashSlide = Number.parseInt(hashMatch[1], 10);
      if (!Number.isNaN(hashSlide) && hashSlide >= 1 && hashSlide <= slides.length) {
        return hashSlide - 1;
      }
    }

    return 0;
  };

  const renderSlide = (nextIdx: number, updateUrl = true) => {
    const bounded = Math.max(0, Math.min(slides.length - 1, nextIdx));
    currentIndex = bounded;

    slides.forEach((slide, idx) => {
      const active = idx === bounded;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    dots.forEach((dot, idx) => {
      const active = idx === bounded;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    if (counterEl) {
      counterEl.textContent = `${bounded + 1} / ${slides.length}`;
    }

    if (prevBtn) {
      prevBtn.disabled = bounded === 0;
    }

    if (nextBtn) {
      nextBtn.disabled = bounded === slides.length - 1;
    }

    if (updateUrl) {
      const targetHash = `#slide-${bounded + 1}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', `${window.location.pathname}${window.location.search}${targetHash}`);
      }
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in headless/sandbox environments
    }
  };

  const updateFsLabel = () => {
    if (!fsBtn) return;
    const isFs = Boolean(document.fullscreenElement);
    fsBtn.textContent = isFs ? '退出全螢幕 (F)' : '全螢幕 (F)';
    fsBtn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
  };

  prevBtn?.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn?.addEventListener('click', () => renderSlide(currentIndex + 1));
  fsBtn?.addEventListener('click', () => {
    void toggleFullscreen();
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number.parseInt(dot.dataset.slideIndex ?? '0', 10);
      if (!Number.isNaN(idx)) {
        renderSlide(idx);
      }
    });
  });

  document.addEventListener('fullscreenchange', updateFsLabel);

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const target = event.target as HTMLElement | null;
    const tag = target?.tagName ?? '';
    const isEditable =
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      Boolean(target?.isContentEditable);
    if (isEditable) return;

    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      renderSlide(currentIndex + 1);
      return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      renderSlide(currentIndex - 1);
      return;
    }

    if (event.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
      event.preventDefault();
      renderSlide(currentIndex + 1);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      renderSlide(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      renderSlide(slides.length - 1);
      return;
    }

    if (event.key === 'f' || event.key === 'F') {
      event.preventDefault();
      void toggleFullscreen();
      return;
    }

    const num = Number.parseInt(event.key, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= slides.length) {
      event.preventDefault();
      renderSlide(num - 1);
    }
  });

  renderSlide(parseInitialIndex(), false);
  updateFsLabel();
}
