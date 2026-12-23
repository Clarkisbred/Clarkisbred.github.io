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

  let loadSecretReplies = null;
  const replyForm = document.getElementById('secret-reply-form');
  if (replyForm) {
    const replyInput = document.getElementById('secret-reply-message');
    const replySubmit = document.getElementById('secret-reply-submit');
    const replyStatus = document.getElementById('secret-reply-status');
    const replyList = document.getElementById('secret-reply-list');
    let replyLoadPromise = null;
    let replyIsSubmitting = false;

    function setReplyStatus(message, isError) {
      replyStatus.textContent = message;
      replyStatus.classList.toggle('is-error', Boolean(isError));
    }

    function renderReplies(replies) {
      const entries = replies.map((reply) => {
        if (!reply || typeof reply.message !== 'string' || typeof reply.created_at !== 'string') {
          throw new Error('The reply service returned an invalid comment.');
        }

        const createdAt = new Date(reply.created_at);
        if (Number.isNaN(createdAt.getTime())) {
          throw new Error('The reply service returned an invalid comment date.');
        }

        const item = document.createElement('li');
        item.className = 'secret-reply-note';
        const article = document.createElement('article');
        const header = document.createElement('header');
        const author = document.createElement('strong');
        author.textContent = "Auclair's reply";
        const date = document.createElement('time');
        date.dateTime = createdAt.toISOString();
        date.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(createdAt);
        const message = document.createElement('p');
        message.textContent = reply.message;
        header.append(author, date);
        article.append(header, message);
        item.appendChild(article);
        return item;
      });

      if (!entries.length) {
        const empty = document.createElement('li');
        empty.className = 'secret-reply-empty';
        empty.textContent = 'No replies yet. Your first note can start here whenever you are ready.';
        entries.push(empty);
      }

      replyList.replaceChildren(...entries);
    }

    async function loadReplies(forceRefresh) {
      if (replyLoadPromise) {
        const currentLoad = await replyLoadPromise;
        if (!forceRefresh) return currentLoad;
      }

      setReplyStatus('Loading replies…', false);
      replyLoadPromise = (async () => {
        try {
          const result = await window.breduckApi('secret-replies-read');
          if (result.error) throw new Error(result.error.message || 'Reply loading failed.');
          if (!Array.isArray(result)) throw new Error('The reply service returned an invalid list.');
          renderReplies(result);
          setReplyStatus('', false);
          return true;
        } catch (error) {
          console.error('Unable to load secret replies:', error);
          setReplyStatus('Could not load replies right now. Please try again later.', true);
          return false;
        }
      })().finally(() => {
        replyLoadPromise = null;
      });

      return replyLoadPromise;
    }

    function getReplyVisitorId() {
      const storageKey = 'breduck-secret-reply-visitor';
      let visitorId = localStorage.getItem(storageKey) || '';
      if (!/^[0-9a-f-]{36}$/i.test(visitorId)) {
        visitorId = window.crypto?.randomUUID
          ? window.crypto.randomUUID()
          : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
            const random = Math.random() * 16 | 0;
            return (character === 'x' ? random : (random & 0x3 | 0x8)).toString(16);
          });
        localStorage.setItem(storageKey, visitorId);
      }
      return visitorId;
    }

    replyForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (replyIsSubmitting) return;

      const message = replyInput.value.trim();
      if (!message || message.length > 280) {
        setReplyStatus('Please write a reply between 1 and 280 characters.', true);
        return;
      }

      replyIsSubmitting = true;
      replySubmit.disabled = true;
      replySubmit.querySelector('span').textContent = 'Sending…';
      setReplyStatus('Sending your reply…', false);

      try {
        const result = await window.breduckApi('secret-reply-submit', {
          message,
          visitorId: getReplyVisitorId(),
        });
        if (result.error) throw new Error(result.error.message || 'Reply submission failed.');

        replyInput.value = '';
        const refreshed = await loadReplies(true);
        setReplyStatus(
          refreshed ? 'Your reply has been saved.' : 'Your reply was sent, but the list could not be refreshed.',
          !refreshed,
        );
      } catch (error) {
        console.error('Unable to submit secret reply:', error);
        setReplyStatus('Could not send your reply. Please try again.', true);
      } finally {
        replyIsSubmitting = false;
        replySubmit.disabled = false;
        replySubmit.querySelector('span').textContent = 'Leave a reply';
      }
    });

    loadSecretReplies = loadReplies;
  }

  function syncSecretRoute() {
    const isSecretRoute = window.location.hash === '#secret';
    document.documentElement.classList.toggle('secret-poem-route', isSecretRoute);
    document.title = isSecretRoute ? 'For Auclair · BreDuck' : originalTitle;
    if (isSecretRoute) {
      window.scrollTo(0, 0);
      if (loadSecretReplies) loadSecretReplies();
    }
  }

  window.addEventListener('hashchange', syncSecretRoute);
  syncSecretRoute();
})();
