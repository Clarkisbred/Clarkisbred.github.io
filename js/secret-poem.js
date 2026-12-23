(function () {
  const originalTitle = document.title;

  function syncSecretRoute() {
    const isSecretRoute = window.location.hash === '#secret';
    document.documentElement.classList.toggle('secret-poem-route', isSecretRoute);
    document.title = isSecretRoute ? 'For Auclair · BreDuck' : originalTitle;
    if (isSecretRoute) window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', syncSecretRoute);
  syncSecretRoute();
})();
