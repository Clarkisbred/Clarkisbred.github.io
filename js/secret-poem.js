(function () {
  const originalTitle = document.title;
  const memoriesSection = document.querySelector('.secret-memories');
  const memoriesGallery = document.querySelector('.secret-memory-gallery');

  if (memoriesSection && memoriesGallery) {
    for (let index = 1; index <= 20; index += 1) {
      const figure = document.createElement('figure');
      figure.className = 'secret-memory';
      const image = document.createElement('img');
      image.src = `${index}.png`;
      image.alt = `Friendship memory ${index}`;
      image.loading = 'lazy';
      image.addEventListener('load', () => {
        memoriesSection.hidden = false;
      }, { once: true });
      image.addEventListener('error', () => {
        figure.remove();
      }, { once: true });
      figure.appendChild(image);
      memoriesGallery.appendChild(figure);
    }
  }

  function syncSecretRoute() {
    const isSecretRoute = window.location.hash === '#secret';
    document.documentElement.classList.toggle('secret-poem-route', isSecretRoute);
    document.title = isSecretRoute ? 'For Auclair · BreDuck' : originalTitle;
    if (isSecretRoute) window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', syncSecretRoute);
  syncSecretRoute();
})();
