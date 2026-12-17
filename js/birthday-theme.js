(function () {
  const THEME_KEY = 'breduck-site-theme';
  const PARTY_HAT_IMAGE = 'Party Hat Duck.png';
  const FESTIVE_DUCK_IMAGE = 'Festive Duck.png';
  const GIFT_CARDS = [
    { name: 'GCash', image: 'GCASH.png' },
    { name: 'MariBank', image: 'MARIBANK.png' },
    { name: 'BPI', image: 'BPI.png' },
  ];
  const birthdayHeroCopy = `
    <strong class="birthday-hero-heading">🎂 Bread + Duck = BreDuck! 🦆</strong>
    <p>QUACK! It's my birthday today! 🎉 Another year older, another year wiser (debatable), and another year of pretending my code works on the first try.</p>
    <p>I'm a Computer Science student at Ateneo de Davao University with a love for coding, ducks, and occasionally questioning why my program isn't working. I enjoy building things on both the frontend and backend using Python, SQL, Java, React, HTML, and CSS.</p>
    <p class="birthday-status-title">Today's status:</p>
    <ul class="birthday-status">
      <li>+1 Year of existence</li>
      <li>+10 Duck Happiness</li>
      <li>+100 Unresolved Bugs</li>
      <li>-1 Year Until My Next Birthday</li>
    </ul>
    <p>Thanks for waddling along! Here's to another year of coding, creating, and quacking around! 🥳🦆</p>`;
  const birthdayAboutCopy = `
    <p>Hey! I'm Clark Hilario, better known as BreDuck! 🦆🎂</p>
    <p>Computer Science student by day, professional bug creator by night (and birthday celebrant today!). I study at Ateneo de Davao University, where I spend my time exploring frontend and backend development, databases, and web technologies.</p>
    <p>Basically, I turn caffeine, curiosity, and questionable amounts of debugging into code. Always learning, always building, and forever waddling through the world of technology.</p>
    <p>QUACK responsibly. 💻🦆</p>`;
  const originalCopy = new WeakMap();
  let isBirthdayTheme = false;

  function getSavedTheme() {
    return localStorage.getItem(THEME_KEY) === 'birthday' ? 'birthday' : 'default';
  }

  function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    applyTheme(theme);
  }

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

  function setBirthdayPfps() {
    document.querySelectorAll('img').forEach((image) => {
      const currentSource = image.dataset.birthdayDefaultSrc || image.getAttribute('src') || '';
      if (!currentSource.toLowerCase().includes('breduck.png') || image.closest('.about-visual')) return;

      if (!image.dataset.birthdayDefaultSrc) image.dataset.birthdayDefaultSrc = currentSource;
      const host = image.parentElement;
      if (host && !host.querySelector(':scope > .birthday-hat-badge')) {
        host.classList.add('birthday-pfp-host');
        const badge = document.createElement('span');
        badge.className = 'birthday-hat-badge';
        badge.setAttribute('aria-hidden', 'true');
        host.appendChild(badge);
      }

      if (isBirthdayTheme) {
        image.onerror = function () {
          image.onerror = null;
          image.src = image.dataset.birthdayDefaultSrc || 'BreDuck.png';
        };
        image.src = PARTY_HAT_IMAGE;
      } else {
        image.onerror = null;
        image.src = image.dataset.birthdayDefaultSrc;
        if (host) {
          host.classList.remove('birthday-pfp-host');
          host.querySelector(':scope > .birthday-hat-badge')?.remove();
        }
      }
    });
  }

  function setAboutImage() {
    const image = document.querySelector('.about-visual img');
    if (!image) return;
    if (!image.dataset.birthdayDefaultSrc) {
      image.dataset.birthdayDefaultSrc = image.getAttribute('src') || 'BreDuck.png';
    }

    if (isBirthdayTheme) {
      image.onerror = function () {
        image.onerror = null;
        image.src = 'BreDucko.png';
      };
      image.src = FESTIVE_DUCK_IMAGE;
    } else {
      image.onerror = null;
      image.src = image.dataset.birthdayDefaultSrc;
    }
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
        <p class="birthday-gifts-intro">Want to send a little birthday treat? Scan a QR code below. Your kind wishes are a gift, too! 🎁</p>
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
    select.innerHTML = '<option value="default">Default</option><option value="birthday">Birthday 🎂</option>';
    select.value = getSavedTheme();
    select.addEventListener('change', () => setTheme(select.value));
    const hint = document.createElement('p');
    hint.id = 'bdSiteThemeHint';
    hint.className = 'bd-panel-hint birthday-admin-hint';
    hint.textContent = 'Saved in this browser. Switch back to Default anytime.';

    panel.insertBefore(divider, logout);
    panel.insertBefore(label, logout);
    panel.insertBefore(select, logout);
    panel.insertBefore(hint, logout);
  }

  function applyTheme(theme) {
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

    const hero = document.querySelector('.hero-sub');
    applyCopy(hero, birthdayHeroCopy, true);
    const about = document.querySelector('.about-text > p');
    applyCopy(about, birthdayAboutCopy, true);
    setBirthdayPfps();
    setAboutImage();
    syncNavLinks();
    const select = document.getElementById('bdSiteThemeSelect');
    if (select) select.value = isBirthdayTheme ? 'birthday' : 'default';
  }

  applyTheme(getSavedTheme());

  const observer = new MutationObserver(() => {
    applyTheme(getSavedTheme());
    syncAdminThemeControl();
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
