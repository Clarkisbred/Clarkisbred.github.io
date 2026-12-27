(function () {
  const PARTY_HAT_IMAGE = 'js/images/Party Hat Duck.png';
  const CHRISTMAS_DUCK_IMAGE = 'js/images/Christmas Duck.png';
  const THEME_SYNC_INTERVAL = 15000;
  const GIFT_CARDS = [
    { name: 'GCash', image: 'js/images/GCASH.png' },
    { name: 'MariBank', image: 'js/images/MARIBANK.png' },
    { name: 'BPI', image: 'js/images/BPI.png' },
    { name: 'PayPal', image: 'js/images/PAYPAL.png' },
  ];
  const BIRTHDAY_CONFETTI = ['🎉', '✨', '🎂', '🎈', '🦆', '🎁', '🥳', '⭐', '🎊', '💖'];
  const CHRISTMAS_CONFETTI = ['🎄', '🎁', '❄️', '☃️', '🦌', '⭐', '✨', '🎅', '🔔', '🛷'];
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
  const christmasHeroCopy = `
    <strong class="christmas-hero-heading">Bread + Duck = BreDuck!</strong>
    <p>A Computer Science student at Ateneo de Davao University with a love for coding, ducks, and all things festive. I enjoy building things for the web, from frontend designs to backend systems, and experimenting with different technologies along the way. My usual tools include Python, SQL, Java, React, HTML, and CSS.</p>
    <p>Just a little duck spending the holidays turning ideas into code, one project at a time.</p>`;
  const christmasAboutCopy = `
    <p>Hi, I’m Clark Hilario, but most people know me as BreDuck. I’m a Computer Science student at Ateneo de Davao University who enjoys coding, building things for the web, and exploring new technologies. From frontend and backend development to databases and everything in between, I’m always tinkering with something new.</p>
    <p>Just a duck with a keyboard, a head full of ideas, and probably too many projects on my Christmas wishlist. Spending the holidays turning coffee-fueled ideas into code, one project at a time.</p>
    <p class="christmas-about-wish">Wishing everyone a cozy Christmas, a season full of good ideas, and a new year filled with exciting things to build!</p>`;
  const christmasAnonymousTitle = 'Share a little<br><em style="font-style:italic;color:var(--yellow)">Christmas joy!</em>';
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

    const nextCopy = copy === null ? originalCopy.get(element) : copy;
    if (asHtml && element.innerHTML !== nextCopy) element.innerHTML = nextCopy;
    else if (!asHtml && element.textContent !== nextCopy) element.textContent = nextCopy;
  }

  function applyThemeGiftCta() {
    const cta = document.querySelector('.hero-cta .btn-primary');
    if (!cta) return;

    if (!originalHeroCtaHref.has(cta)) {
      originalHeroCtaHref.set(cta, cta.getAttribute('href'));
    }

    const hasGiftSection = isBirthdayTheme || activeTheme === 'christmas';
    if (hasGiftSection) {
      cta.setAttribute('href', '#gifts');
    } else {
      const originalHref = originalHeroCtaHref.get(cta);
      if (originalHref === null) cta.removeAttribute('href');
      else cta.setAttribute('href', originalHref);
    }

    const label = isBirthdayTheme
      ? 'Send Gifts'
      : activeTheme === 'christmas'
        ? 'Send Holiday Gifts'
        : null;
    applyCopy(cta, label, false);
  }

  function setThemePfps() {
    const themeImage = isBirthdayTheme
      ? PARTY_HAT_IMAGE
      : activeTheme === 'christmas'
        ? CHRISTMAS_DUCK_IMAGE
        : null;
    const mainProfileImage = document.querySelector('.hero-profile img');
    const applyProfileImage = (image) => {
      if (!image.dataset.birthdayDefaultSrc) {
        image.dataset.birthdayDefaultSrc = image.getAttribute('src') || '';
      }
      const source = themeImage || image.dataset.birthdayDefaultSrc;
      if (image.getAttribute('src') !== source) image.setAttribute('src', source);
    };

    if (mainProfileImage) applyProfileImage(mainProfileImage);

    document.querySelectorAll('img').forEach((image) => {
      if (image === mainProfileImage) return;
      const currentSource = image.dataset.birthdayDefaultSrc || image.getAttribute('src') || '';
      if (
        /(?:^|\/)breduck(?:-[^/]+)?\.png(?:$|\?)/i.test(currentSource)
        || image.closest('.about-visual')
      ) applyProfileImage(image);
    });
  }

  function syncNavLinks() {
    const showGiftLink = isBirthdayTheme || activeTheme === 'christmas';
    document.querySelectorAll('.nav-links, .mobile-nav').forEach((list) => {
      let item = list.querySelector('.birthday-nav-item');
      if (showGiftLink && !item) {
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
      } else if (!showGiftLink) {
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

  function popChristmasEntrance() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    document.querySelectorAll('.christmas-entry-popout').forEach((item) => item.remove());
    const popout = document.createElement('div');
    popout.className = 'christmas-entry-popout';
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
      piece.textContent = CHRISTMAS_CONFETTI[Math.floor(Math.random() * CHRISTMAS_CONFETTI.length)];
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
    window.setTimeout(() => popout.remove(), 3000);
  }

  function addGiftsSection(theme) {
    if (document.getElementById('gifts')) return;
    const categories = document.getElementById('categories');
    if (!categories) return;

    const isChristmasTheme = theme === 'christmas';
    const titleId = isChristmasTheme ? 'christmas-gifts-title' : 'birthday-gifts-title';
    const section = document.createElement('section');
    section.id = 'gifts';
    section.className = isChristmasTheme ? 'christmas-gifts' : 'birthday-gifts';
    section.setAttribute('aria-labelledby', titleId);
    section.innerHTML = isChristmasTheme
      ? `
      <div class="birthday-gifts-inner">
        <p class="section-label">Holiday kindness</p>
        <h2 class="section-title" id="${titleId}">Gifts for the holidays.</h2>
        <p class="birthday-gifts-intro">Want to send a little holiday treat? Scan a QR code below. Your kind wishes are a gift, too!</p>
        <div class="birthday-gift-grid" role="list" aria-live="polite"></div>
      </div>`
      : `
      <div class="birthday-gifts-inner">
        <p class="section-label">Birthday kindness</p>
        <h2 class="section-title" id="${titleId}">Gifts for the birthday duck.</h2>
        <p class="birthday-gifts-intro">Want to send a little birthday treat? Scan a QR code below. Your kind wishes are a gift, too!</p>
        <div class="birthday-gift-grid" role="list" aria-live="polite"></div>
      </div>`;

    const grid = section.querySelector('.birthday-gift-grid');
    GIFT_CARDS.forEach(({ name, image }) => {
      const card = document.createElement('article');
      card.className = isChristmasTheme
        ? 'birthday-gift-card christmas-gift-card'
        : 'birthday-gift-card';
      card.setAttribute('role', 'listitem');
      const title = document.createElement('h3');
      title.textContent = name;
      const frame = document.createElement('div');
      frame.className = 'birthday-qr-frame';
      const qr = document.createElement('img');
      qr.src = image;
      qr.alt = `${name} ${isChristmasTheme ? 'holiday' : 'birthday'} gift QR code`;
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
    const enteringChristmas = theme === 'christmas' && activeTheme !== 'christmas';
    activeTheme = theme;
    isBirthdayTheme = theme === 'birthday';
    const giftSection = document.getElementById('gifts');
    const giftSectionClass = theme === 'christmas'
      ? 'christmas-gifts'
      : theme === 'birthday'
        ? 'birthday-gifts'
        : null;
    if (giftSection && (!giftSectionClass || !giftSection.classList.contains(giftSectionClass))) {
      giftSection.remove();
    }

    if (isBirthdayTheme) {
      document.documentElement.dataset.birthdayTheme = 'true';
      document.body.classList.add('birthday-theme');
      addBirthdayDecor();
      addGiftsSection('birthday');
    } else if (theme === 'christmas') {
      delete document.documentElement.dataset.birthdayTheme;
      document.body.classList.remove('birthday-theme');
      document.querySelector('.birthday-balloons')?.remove();
      addGiftsSection('christmas');
    } else {
      delete document.documentElement.dataset.birthdayTheme;
      document.body.classList.remove('birthday-theme');
      document.querySelector('.birthday-balloons')?.remove();
      document.getElementById('gifts')?.remove();
    }

    window.setChristmasTheme?.(theme === 'christmas');
    applyThemeGiftCta();
    const hero = document.querySelector('.hero-sub');
    const isChristmasTheme = theme === 'christmas';
    applyCopy(hero, isBirthdayTheme ? birthdayHeroCopy : isChristmasTheme ? christmasHeroCopy : null, true);
    applyCopy(document.querySelector('.hero-eyebrow'), isBirthdayTheme ? birthdayEyebrowCopy : null, false);
    const about = document.querySelector('.about-text > p');
    applyCopy(about, isBirthdayTheme ? birthdayAboutCopy : isChristmasTheme ? christmasAboutCopy : null, true);
    applyCopy(
      document.querySelector('.anon-header .section-title'),
      isBirthdayTheme ? birthdayAnonymousTitle : isChristmasTheme ? christmasAnonymousTitle : null,
      true,
    );
    setThemePfps();
    syncNavLinks();
    const select = document.getElementById('bdSiteThemeSelect');
    if (select) select.value = activeTheme;
    if (enteringBirthday) popBirthdayEntrance();
    if (enteringChristmas) popChristmasEntrance();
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
