(function () {
  const originalTitle = document.title;
  const memoriesGallery = document.querySelector('.secret-memory-gallery');
  const snowfall = document.querySelector('.secret-snowfall');

  if (memoriesGallery) {
    const photoOrder = Array.from({ length: 19 }, (_, index) => index + 1);

    photoOrder.forEach((photoNumber) => {
      const figure = document.createElement('figure');
      figure.className = 'secret-memory';
      const image = document.createElement('img');
      image.src = `${photoNumber}.png`;
      image.alt = `Friendship memory ${photoNumber}`;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => {
        figure.remove();
      }, { once: true });
      const caption = document.createElement('figcaption');
      caption.textContent = String(photoNumber).padStart(2, '0');
      figure.appendChild(image);
      figure.appendChild(caption);
      memoriesGallery.appendChild(figure);
    });
  }

  if (snowfall) {
    for (let index = 0; index < 40; index += 1) {
      const flake = document.createElement('span');
      flake.className = 'christmas-snowflake';
      flake.textContent = Math.random() > 0.65 ? '✦' : '❄';
      flake.style.setProperty('--snow-x', `${Math.random() * 100}%`);
      flake.style.setProperty('--snow-y', `${Math.random() * 100}%`);
      flake.style.setProperty('--snow-size', `${0.65 + Math.random() * 0.55}rem`);
      flake.style.setProperty('--snow-duration', `${9 + Math.random() * 11}s`);
      flake.style.setProperty('--snow-delay', `${-Math.random() * 18}s`);
      flake.style.setProperty('--snow-drift', `${Math.random() * 70 - 35}px`);
      snowfall.appendChild(flake);
    }
  }

  document.querySelectorAll('.secret-side-memory').forEach((memory) => {
    memory.style.setProperty('--float-delay', `${(-Math.random() * 10).toFixed(2)}s`);
    memory.style.setProperty('--float-duration', `${(12 + Math.random() * 6).toFixed(2)}s`);
    memory.style.setProperty('--float-distance', `${(7 + Math.random() * 5).toFixed(2)}px`);
    memory.style.setProperty('--photo-rotation', `${(Math.random() * 4 - 2).toFixed(2)}deg`);
  });

  function syncSecretRoute() {
    const isSecretRoute = window.location.hash === '#secret';
    document.documentElement.classList.toggle('secret-poem-route', isSecretRoute);
    document.title = isSecretRoute ? 'For Auclair · BreDuck' : originalTitle;
    if (isSecretRoute) window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', syncSecretRoute);
  syncSecretRoute();
})();
