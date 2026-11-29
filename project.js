(() => {
  const video = document.querySelector('video');
  const film = document.getElementById('film');
  const chapters = Array.from(document.querySelectorAll('.chapters a[data-time]'));
  const jumpLinks = document.querySelectorAll('a[data-time]');
  const readTime = () => {
    const match = /^#t=(\d+(?:\.\d+)?)$/.exec(window.location.hash);
    return match ? Number(match[1]) : null;
  };

  function navigateToFilm(time, shouldPlay) {
    if (!video || !film || !Number.isFinite(time)) return;
    const seek = () => {
      video.currentTime = Math.min(time, Number.isFinite(video.duration) ? Math.max(0, video.duration - 0.08) : time);
    };
    if (video.readyState >= 1) seek();
    else video.addEventListener('loadedmetadata', seek, { once: true });
    film.scrollIntoView({block: 'start'});
    if (shouldPlay) video.play().catch(() => {});
  }

  jumpLinks.forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    try { history.replaceState(null, '', link.hash); } catch {}
    navigateToFilm(Number(link.dataset.time), true);
  }));

  if (video) video.addEventListener('timeupdate', () => {
    let active = -1;
    chapters.forEach((link, index) => {
      if (video.currentTime + 0.15 >= Number(link.dataset.time)) active = index;
    });
    chapters.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  });
  const fromAddress = () => {
    const time = readTime();
    if (time !== null) navigateToFilm(time, false);
  };
  window.addEventListener('hashchange', fromAddress);
  fromAddress();

  const figures = [...document.querySelectorAll('.zoomable')];
  if (!figures.length || typeof HTMLDialogElement !== 'function') return;
  const modal = document.createElement('dialog');
  modal.setAttribute('aria-labelledby', 'figure-dialog-title');
  modal.innerHTML = '<div class="modal-header"><p id="figure-dialog-title"></p><button type="button">Close</button></div><img alt="">';
  document.body.append(modal);
  const image = modal.querySelector('img');
  const close = modal.querySelector('button');
  const title = modal.querySelector('p');
  let opener;
  for (const link of figures) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      opener = link;
      const thumbnail = link.querySelector('img');
      image.src = link.href;
      image.alt = thumbnail.alt;
      title.textContent = link.dataset.figureTitle;
      modal.showModal();
      close.focus();
    });
  }
  close.addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const {left, right, top, bottom} = modal.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) modal.close();
  });
  modal.addEventListener('close', () => { if (opener) opener.focus(); });
})();
