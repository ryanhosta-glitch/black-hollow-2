// Chromebook viewports use explicit pages for long lists and reports.
export const deskLayout = matchMedia("(min-width: 781px) and (min-height: 460px)");

export function deskPager(view, controls) {
  controls.innerHTML = '<button type="button" aria-label="Previous page">‹ Previous</button>' +
    '<span></span><button type="button" aria-label="Next page">Next ›</button>';
  const [previous, label, next] = controls.children;
  function refresh() {
    const end = view.scrollHeight - view.clientHeight;
    controls.hidden = !deskLayout.matches || !view.clientHeight || end <= 2;
    const size = Math.max(1, view.clientHeight - 48);
    const count = Math.ceil(end / size) + 1;
    const page = view.scrollTop >= end - 2
      ? count
      : Math.min(count - 1, Math.floor((view.scrollTop + 2) / size) + 1);
    previous.disabled = view.scrollTop <= 2;
    next.disabled = view.scrollTop >= end - 2;
    label.textContent = page + " / " + count;
  }
  function turn(direction) {
    const size = Math.max(1, view.clientHeight - 48);
    if (direction > 0) view.scrollTop += size;
    else view.scrollTop = view.scrollTop >= view.scrollHeight - view.clientHeight - 2
      ? Math.max(0, (Math.ceil(view.scrollTop / size) - 1) * size)
      : Math.max(0, view.scrollTop - size);
    refresh();
    if ((direction > 0 ? next : previous).disabled)
      (direction > 0 ? previous : next).focus({ preventScroll: true });
  }
  previous.onclick = () => turn(-1);
  next.onclick = () => turn(1);
  view.addEventListener("scroll", refresh, { passive: true });
  view.addEventListener("wheel", (event) => {
    if (deskLayout.matches && Math.abs(event.deltaY) > Math.abs(event.deltaX))
      event.preventDefault();
  }, { passive: false });
  view.addEventListener("toggle", () => requestAnimationFrame(refresh), true);
  const resize = new ResizeObserver(refresh);
  resize.observe(view);
  deskLayout.addEventListener("change", refresh);
  return {
    refresh,
    reveal(element, control = element) {
      if (!deskLayout.matches || !view.contains(element)) return false;
      const bounds = view.getBoundingClientRect();
      const first = element.getBoundingClientRect();
      const last = control.getBoundingClientRect();
      const top = Math.min(first.top, last.top);
      const bottom = Math.max(first.bottom, last.bottom);
      if (top < bounds.top + 6 || bottom > bounds.bottom - 6)
        view.scrollTop += bottom - top > bounds.height - 16
          ? last.bottom - bounds.bottom + 8
          : top - bounds.top - 8;
      refresh();
      return true;
    },
  };
}
