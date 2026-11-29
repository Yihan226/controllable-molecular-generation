(() => {
  const finePointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let hovered = null;
  let focused = null;
  let active = null;
  let generation = 0;
  let lastPointerWasTouch = false;

  function update() {
    const next = finePointer.matches && !reduceMotion.matches && !document.hidden
      ? hovered || focused
      : null;
    if (next === active) return;
    const request = ++generation;
    if (active) {
      active.parentElement.classList.remove('is-previewing');
      active.pause();
    }
    active = next;
    if (!next) return;
    next.muted = true;
    if (!next.hasAttribute('src')) next.src = next.dataset.src;
    else if (next.error) next.load();
    else if (next.readyState >= HTMLMediaElement.HAVE_METADATA) next.currentTime = 0;

    // Keep the poster visible while buffering, and ignore a superseded play request.
    next.play().then(() => {
      if (generation === request) next.parentElement.classList.add('is-previewing');
    }).catch(() => {
      if (generation === request) next.parentElement.classList.remove('is-previewing');
    });
  }

  document.querySelectorAll('.film .poster video[data-src]').forEach(video => {
    const card = video.closest('.film');
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      hovered = video;
      update();
    });
    card.addEventListener('pointerleave', () => {
      if (hovered === video) hovered = null;
      update();
    });
    card.addEventListener('focus', () => {
      if (lastPointerWasTouch || !card.matches(':focus-visible')) return;
      hovered = null;
      focused = video;
      update();
    });
    card.addEventListener('blur', () => {
      if (focused === video) focused = null;
      update();
    });
    video.addEventListener('error', () => video.parentElement.classList.remove('is-previewing'));
  });

  // A tap on a hybrid device must work as a normal film link.
  document.addEventListener('pointerdown', event => {
    lastPointerWasTouch = event.pointerType === 'touch';
    if (lastPointerWasTouch) {
      hovered = focused = null;
      update();
    }
  }, {capture: true});
  document.addEventListener('keydown', () => { lastPointerWasTouch = false; });
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide', () => {
    hovered = focused = null;
    update();
  });
  finePointer.addEventListener('change', update);
  reduceMotion.addEventListener('change', update);
})();
