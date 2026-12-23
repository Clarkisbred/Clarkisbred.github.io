(function () {
  const originalTitle = document.title;
  const memoriesGallery = document.querySelector('.secret-memory-gallery');

  if (memoriesGallery) {
    const photoOrder = Array.from({ length: 19 }, (_, index) => index + 1);
    for (let index = photoOrder.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [photoOrder[index], photoOrder[swapIndex]] = [photoOrder[swapIndex], photoOrder[index]];
    }

    photoOrder.forEach((photoNumber) => {
      const figure = document.createElement('figure');
      figure.className = 'secret-memory';
      const image = document.createElement('img');
      image.src = `${photoNumber}.png`;
      image.alt = `Friendship memory ${photoNumber}`;
      image.loading = 'lazy';
      image.decoding = 'async';
      figure.style.setProperty('--photo-rotation', `${(Math.random() * 4 - 2).toFixed(2)}deg`);
      figure.style.setProperty('--float-delay', `${(-Math.random() * 8).toFixed(2)}s`);
      figure.style.setProperty('--float-duration', `${(7 + Math.random() * 5).toFixed(2)}s`);
      figure.style.setProperty('--float-distance', `${(4 + Math.random() * 5).toFixed(2)}px`);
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

  function syncSecretRoute() {
    const isSecretRoute = window.location.hash === '#secret';
    document.documentElement.classList.toggle('secret-poem-route', isSecretRoute);
    document.title = isSecretRoute ? 'For Auclair · BreDuck' : originalTitle;
    if (isSecretRoute) window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', syncSecretRoute);
  syncSecretRoute();
})();
