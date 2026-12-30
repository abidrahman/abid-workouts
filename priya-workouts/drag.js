// Keep pointer capture on the container while navigating between weeks.
export function enableDrag(grid, drop) {
  const label = document.querySelector('#drag-label');
  let drag;
  let target;
  let weekTimer;
  let frame;

  function hit(x, y) {
    return document.elementFromPoint(x, y)?.closest('.chip, .day, .toolbar .circle:enabled');
  }

  function highlight() {
    const { x, y } = drag;
    const next = hit(x, y);
    const onArrow = next?.matches('.toolbar .circle');
    if (target !== next) {
      target?.classList.remove('drop-target');
      target = next;
      target?.classList.add('drop-target');
      clearTimeout(weekTimer);
      if (onArrow) {
        weekTimer = setTimeout(() => target.click(), 650);
      }
    }
    if (onArrow) return; // Keep the arrow under the pointer until the week changes.
    const scroll = y < 40 ? -10 : y > window.innerHeight - 40 ? 10 : 0;
    if (scroll) {
      const before = window.scrollY;
      window.scrollBy(0, scroll);
      if (window.scrollY !== before) frame = requestAnimationFrame(highlight);
    }
  }

  function end() {
    if (!drag) return;
    const { id, chip } = drag;
    drag = null;
    if (grid.hasPointerCapture(id)) grid.releasePointerCapture(id);
    clearTimeout(weekTimer);
    cancelAnimationFrame(frame);
    target?.classList.remove('drop-target');
    target = null;
    chip.classList.remove('dragging');
    label.hidden = true;
  }

  grid.onpointerdown = event => {
    const chip = event.target.closest('.chip');
    if (!chip || !event.isPrimary || event.button !== 0) return;
    if (event.pointerType === 'touch' && !event.target.closest('.illustration')) return;
    drag = { id: event.pointerId, chip, x: event.clientX, y: event.clientY };
  };

  // A swipe interpreted as a fling can swallow the next tap (notably Undo).
  grid.addEventListener('touchmove', event => {
    if (!label.hidden && event.cancelable) event.preventDefault();
  }, { passive: false });

  window.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const { clientX: x, clientY: y } = event;
    if (label.hidden) {
      if (Math.hypot(x - drag.x, y - drag.y) < 7) return;
      grid.setPointerCapture(drag.id);
      drag.chip.classList.add('dragging');
      label.textContent = drag.chip.querySelector('strong').textContent;
      label.hidden = false;
    }
    drag.x = x;
    drag.y = y;
    label.style.left = `${Math.max(90, Math.min(x, window.innerWidth - 90))}px`;
    label.style.top = `${Math.max(8, y - 65)}px`;
    cancelAnimationFrame(frame);
    highlight();
  });

  window.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.id) return;
    const source = Number(drag.chip.dataset.session);
    const element = !label.hidden && hit(event.clientX, event.clientY);
    end();
    if (!element) return;
    if (element.dataset.date) drop(source, element.dataset.date, element.dataset.session);
  });
  grid.onlostpointercapture = event => {
    if (event.target === grid && event.pointerId === drag?.id) end();
  };
  window.addEventListener('pointercancel', end);
  window.addEventListener('blur', end);
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') end();
  });
  grid.oncontextmenu = event => {
    if (drag) event.preventDefault();
  };
}
