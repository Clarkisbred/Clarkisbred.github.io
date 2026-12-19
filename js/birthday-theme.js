(function () {
  const PARTY_HAT_IMAGE = 'js/images/Party Hat Duck.png';
  const THEME_SYNC_INTERVAL = 15000;
  const GIFT_CARDS = [
    { name: 'GCash', image: 'js/images/GCASH.png' },
    { name: 'MariBank', image: 'js/images/MARIBANK.png' },
    { name: 'BPI', image: 'js/images/BPI.png' },
  ];
  const BIRTHDAY_CONFETTI = ['🎉', '✨', '🎂', '🎈', '🦆', '🎁', '🥳', '⭐', '🎊', '💖'];
  const birthdayHeroCopy = `
    <strong class="birthday-hero-heading"> Bread + Duck = BreDuck! </strong>
    <p>QUACK! It's my birthday today! Another year older, another year wiser (debatable), and another year of pretending my code works on the first try.</p>
    <p>I'm a Computer Science student at Ateneo de Davao University with a love for coding, ducks, and occasionally questioning why my program isn't working. I enjoy building things on both the frontend and backend using Python, SQL, Java, React, HTML, and CSS.</p>
    <p class="birthday-status-title">Today's status:</p>
    <ul class="birthday-status">
      <li>+1 Year of existence</li>
      <li>+10 Duck Happiness</li>
      <li>+100 Unresolved Bugs</li>
      <li>-1 Year Until My Next Birthday</li>
    </ul>
    <p>Thanks for waddling along! Here's to another year of coding, creating, and quacking around! </p>`;
  const birthdayAboutCopy = `
    <p>Hey! I'm Clark Hilario, better known as BreDuck! </p>
    <p>Computer Science student by day, professional bug creator by night (and birthday celebrant today!). I study at Ateneo de Davao University, where I spend my time exploring frontend and backend development, databases, and web technologies.</p>
    <p>Basically, I turn caffeine, curiosity, and questionable amounts of debugging into code. Always learning, always building, and forever waddling through the world of technology.</p>
    <p>QUACK responsibly. </p>`;
  const birthdayEyebrowCopy = "IT'S DECEMBER 18 AND IT'S BREDUCK'S BIRTHDAY";
  const birthdayAnonymousTitle = 'wish me<br><em style="font-style:italic;color:var(--yellow-dark)">Happy Birthday!</em>';
  const originalCopy = new WeakMap();
  const originalHeroCtaHref = new WeakMap();
  let activeTheme = 'default';
  let isBirthdayTheme = false;
  let themeSyncInFlight = false;
  let themeWriteInProgress = false;
  let themeSyncErrorReported = false;

  function applyCopy(element, copy, asHtml) {
    if (!element) return;
    if (!originalCopy.has(element)) {
      originalCopy.set(element, asHtml ? element.innerHTML : element.textContent);
    }

    if (isBirthdayTheme) {
      if (asHtml && element.innerHTML !== copy) element.innerHTML = copy;
      else if (!asHtml && element.textContent !== copy) element.textContent = copy;
    } else if (asHtml && element.innerHTML !== originalCopy.get(element)) {
      element.innerHTML = originalCopy.get(element);
    } else if (!asHtml && element.textContent !== originalCopy.get(element)) {
      element.textContent = originalCopy.get(element);
    }
  }

  function applyBirthdayGiftCta() {
    const cta = document.querySelector('.hero-cta .btn-primary');
    if (!cta) return;

    if (!originalHeroCtaHref.has(cta)) {
      originalHeroCtaHref.set(cta, cta.getAttribute('href'));
    }

    if (isBirthdayTheme) {
      cta.setAttribute('href', '#gifts');
    } else {
      const originalHref = originalHeroCtaHref.get(cta);
      if (originalHref === null) cta.removeAttribute('href');
      else cta.setAttribute('href', originalHref);
    }

    applyCopy(cta, 'Send Gifts', false);
  }

  function setBirthdayPfps() {
    document.querySelectorAll('img').forEach((image) => {
      const currentSource = image.dataset.birthdayDefaultSrc || image.getAttribute('src') || '';
      const sourceIsBreDuck = /(?:^|\/)breduck(?:-[^/]+)?\.png(?:$|\?)/i.test(currentSource);
      if (
        !sourceIsBreDuck &&
        !image.closest('.about-visual')
      ) return;

      if (!image.dataset.birthdayDefaultSrc) image.dataset.birthdayDefaultSrc = currentSource;

      if (isBirthdayTheme) {
        if (image.getAttribute('src') !== PARTY_HAT_IMAGE) {
          image.setAttribute('src', PARTY_HAT_IMAGE);
        }
      } else if (image.getAttribute('src') !== image.dataset.birthdayDefaultSrc) {
        image.setAttribute('src', image.dataset.birthdayDefaultSrc);
      }
    });
  }

  function syncNavLinks() {
    document.querySelectorAll('.nav-links, .mobile-nav').forEach((list) => {
      let item = list.querySelector('.birthday-nav-item');
      if (isBirthdayTheme && !item) {
        item = document.createElement(list.classList.contains('nav-links') ? 'li' : 'a');
        item.className = list.classList.contains('nav-links') ? 'birthday-nav-item' : 'mobile-link birthday-nav-item';
        if (item.tagName === 'LI') {
          const link = document.createElement('a');
          link.href = '#gifts';
          link.textContent = 'Gifts';
          item.appendChild(link);
        } else {
          item.href = '#gifts';
          item.textContent = 'Gifts';
        }
        list.appendChild(item);
      } else if (!isBirthdayTheme) {
        item?.remove();
      }
    });
  }

  function addBirthdayDecor() {
    const hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('.birthday-balloons')) return;
    const balloons = document.createElement('div');
    balloons.className = 'birthday-balloons';
    balloons.setAttribute('aria-hidden', 'true');
    balloons.innerHTML = '<span>🎈</span><span>🎈</span><span>🎈</span><span class="birthday-cake">🎂</span>';
    hero.appendChild(balloons);
  }

  function popBirthdayEntrance() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    document.querySelectorAll('.birthday-entry-popout').forEach((item) => item.remove());
    document.body.classList.remove('birthday-entering');
    void document.body.offsetWidth;
    document.body.classList.add('birthday-entering');

    const popout = document.createElement('div');
    popout.className = 'birthday-entry-popout';
    popout.setAttribute('aria-hidden', 'true');
    popout.style.height = `${Math.min(hero.clientHeight, window.innerHeight)}px`;
    const horizontalExit = Math.min(30, Math.max(10, window.innerWidth * 0.03));
    const verticalExit = Math.min(36, Math.max(14, window.innerHeight * 0.045));
    const randomBetween = (minimum, maximum) => minimum + Math.random() * (maximum - minimum);
    for (let index = 0; index < 24; index += 1) {
      const piece = document.createElement('span');
      const horizontalDirection = Math.random() < 0.5 ? -1 : 1;
      const verticalDirection = Math.random() < 0.5 ? -1 : 1;
      const startRotation = randomBetween(-45, 45);
      piece.textContent = BIRTHDAY_CONFETTI[Math.floor(Math.random() * BIRTHDAY_CONFETTI.length)];
      piece.style.setProperty('--x', `${randomBetween(12, 88)}%`);
      piece.style.setProperty('--y', `${randomBetween(10, 90)}%`);
      piece.style.setProperty('--size', `${randomBetween(1.7, 2.8)}rem`);
      piece.style.setProperty('--start-rotation', `${startRotation}deg`);
      piece.style.setProperty('--peak-rotation', `${randomBetween(-20, 20)}deg`);
      piece.style.setProperty('--drift-rotation', `${randomBetween(-35, 35)}deg`);
      piece.style.setProperty('--end-rotation', `${startRotation + randomBetween(-50, 50)}deg`);
      piece.style.setProperty('--drift-x', `${horizontalDirection * horizontalExit * 0.55}px`);
      piece.style.setProperty('--drift-y', `${verticalDirection * verticalExit * 0.55}px`);
      piece.style.setProperty('--exit-x', `${horizontalDirection * horizontalExit}px`);
      piece.style.setProperty('--exit-y', `${verticalDirection * verticalExit}px`);
      piece.style.setProperty('--delay', `${randomBetween(0, 260)}ms`);
      popout.appendChild(piece);
    }
    hero.appendChild(popout);
    window.setTimeout(() => {
      popout.remove();
      if (!document.querySelector('.birthday-entry-popout')) {
        document.body.classList.remove('birthday-entering');
      }
    }, 3000);
  }

  function addGiftsSection() {
    if (document.getElementById('gifts')) return;
    const categories = document.getElementById('categories');
    if (!categories) return;

    const section = document.createElement('section');
    section.id = 'gifts';
    section.className = 'birthday-gifts';
    section.setAttribute('aria-labelledby', 'birthday-gifts-title');
    section.innerHTML = `
      <div class="birthday-gifts-inner">
        <p class="section-label">Birthday kindness</p>
        <h2 class="section-title" id="birthday-gifts-title">Gifts for the birthday duck.</h2>
        <p class="birthday-gifts-intro">Want to send a little birthday treat? Scan a QR code below. Your kind wishes are a gift, too!</p>
        <div class="birthday-gift-grid" role="list" aria-live="polite"></div>
      </div>`;

    const grid = section.querySelector('.birthday-gift-grid');
    GIFT_CARDS.forEach(({ name, image }) => {
      const card = document.createElement('article');
      card.className = 'birthday-gift-card';
      card.setAttribute('role', 'listitem');
      const title = document.createElement('h3');
      title.textContent = name;
      const frame = document.createElement('div');
      frame.className = 'birthday-qr-frame';
      const qr = document.createElement('img');
      qr.src = image;
      qr.alt = `${name} birthday gift QR code`;
      qr.loading = 'lazy';
      const placeholder = document.createElement('div');
      placeholder.className = 'birthday-qr-placeholder';
      placeholder.hidden = true;
      placeholder.innerHTML = `<span aria-hidden="true">🎁</span><p>Add <code>${image}</code> to the site folder to show this QR code.</p>`;
      qr.addEventListener('error', () => {
        qr.hidden = true;
        placeholder.hidden = false;
      }, { once: true });
      frame.append(qr, placeholder);
      card.append(title, frame);
      grid.appendChild(card);
    });

    categories.insertAdjacentElement('afterend', section);
  }

  function syncAdminThemeControl() {
    const panel = document.querySelector('.bd-panel');
    const logout = document.getElementById('bdPanelLogout');
    if (!panel || !logout || document.getElementById('bdSiteThemeSelect')) return;

    const divider = document.createElement('div');
    divider.className = 'bd-panel-divider birthday-admin-divider';
    const label = document.createElement('label');
    label.className = 'bd-panel-label birthday-admin-label';
    label.htmlFor = 'bdSiteThemeSelect';
    label.textContent = 'Website theme';
    const select = document.createElement('select');
    select.id = 'bdSiteThemeSelect';
    select.className = 'birthday-theme-select';
    select.setAttribute('aria-describedby', 'bdSiteThemeHint');
    select.innerHTML = '<option value="default">Default</option><option value="birthday">Birthday 🎂</option><option value="christmas">Christmas &amp; New Year 🎄</option>';
    select.value = activeTheme;
    select.addEventListener('change', async () => {
      const requestedTheme = select.value;
      const status = document.getElementById('bdSiteThemeStatus');
      select.disabled = true;
      themeWriteInProgress = true;
      if (status) status.textContent = 'Saving the global theme…';
      try {
        const result = await window.breduckAdminRequest('admin-theme-update', {
          theme: requestedTheme,
        });
        if (result?.error || result?.ok !== true || result?.theme !== requestedTheme) {
          throw new Error(result?.error?.message || 'The global theme could not be updated.');
        }
        applyTheme(requestedTheme);
        if (status) status.textContent = 'Global theme updated for all visitors.';
      } catch (error) {
        console.error('Global theme update failed:', error);
        select.value = activeTheme;
        if (status) status.textContent = 'Could not save globally. Please try again.';
      } finally {
        themeWriteInProgress = false;
        select.disabled = false;
      }
    });
    const hint = document.createElement('p');
    hint.id = 'bdSiteThemeHint';
    hint.className = 'bd-panel-hint birthday-admin-hint';
    hint.textContent = 'Changes apply to every visitor. Default restores the original site.';
    const status = document.createElement('p');
    status.id = 'bdSiteThemeStatus';
    status.className = 'bd-panel-hint birthday-admin-status';
    status.setAttribute('role', 'status');

    panel.insertBefore(divider, logout);
    panel.insertBefore(label, logout);
    panel.insertBefore(select, logout);
    panel.insertBefore(hint, logout);
    panel.insertBefore(status, logout);
  }

  function applyTheme(theme) {
    const enteringBirthday = theme === 'birthday' && !isBirthdayTheme;
    activeTheme = theme;
    isBirthdayTheme = theme === 'birthday';
    if (isBirthdayTheme) {
      document.documentElement.dataset.birthdayTheme = 'true';
      document.body.classList.add('birthday-theme');
      addBirthdayDecor();
      addGiftsSection();
    } else {
      delete document.documentElement.dataset.birthdayTheme;
      document.body.classList.remove('birthday-theme');
      document.querySelector('.birthday-balloons')?.remove();
      document.getElementById('gifts')?.remove();
    }

    window.setChristmasTheme?.(theme === 'christmas');
    applyBirthdayGiftCta();
    const hero = document.querySelector('.hero-sub');
    applyCopy(hero, birthdayHeroCopy, true);
    applyCopy(document.querySelector('.hero-eyebrow'), birthdayEyebrowCopy, false);
    const about = document.querySelector('.about-text > p');
    applyCopy(about, birthdayAboutCopy, true);
    applyCopy(document.querySelector('.anon-header .section-title'), birthdayAnonymousTitle, true);
    setBirthdayPfps();
    syncNavLinks();
    const select = document.getElementById('bdSiteThemeSelect');
    if (select) select.value = activeTheme;
    if (enteringBirthday) popBirthdayEntrance();
  }

  async function syncThemeFromServer() {
    if (themeSyncInFlight || themeWriteInProgress) return;
    themeSyncInFlight = true;
    try {
      const result = await window.breduckApi('site-theme-read');
      if (result?.error) throw new Error(result.error.message || 'Could not read the global theme.');
      const theme = Array.isArray(result) ? result[0]?.theme : undefined;
      if (theme !== 'default' && theme !== 'birthday' && theme !== 'christmas') {
        throw new Error('The global theme setting is missing or invalid.');
      }
      themeSyncErrorReported = false;
      applyTheme(theme);
    } catch (error) {
      if (!themeSyncErrorReported) {
        console.error('Global theme sync failed; the default theme is being shown:', error);
        themeSyncErrorReported = true;
      }
    } finally {
      themeSyncInFlight = false;
    }
  }

  function initialize() {
    applyTheme('default');
    syncAdminThemeControl();
    void syncThemeFromServer();
    window.setInterval(() => { void syncThemeFromServer(); }, THEME_SYNC_INTERVAL);

    const portfolioRoot = document.getElementById('portfolio-root');
    if (portfolioRoot && !document.getElementById('about')) {
      const observer = new MutationObserver(() => {
        if (!document.getElementById('about')) return;
        observer.disconnect();
        applyTheme(activeTheme);
        syncAdminThemeControl();
      });
      observer.observe(portfolioRoot, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
