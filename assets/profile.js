(() => {
  const profile = document.querySelector('details.profile');
  if (!profile) return;

  const trigger = profile.querySelector('summary');
  document.addEventListener('click', event => {
    if (profile.open && !profile.contains(event.target)) profile.open = false;
  });
  profile.addEventListener('focusout', event => {
    if (event.relatedTarget && !profile.contains(event.relatedTarget)) profile.open = false;
  });
  document.addEventListener('keydown', event => {
    if (profile.open && event.key === 'Escape') {
      profile.open = false;
      trigger.focus();
    }
  });
})();
