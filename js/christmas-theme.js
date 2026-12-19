(function () {
  const SNOWFLAKE_COUNT = 24;
  let countdownInterval = 0;

  function addSnow() {
    const hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('.christmas-snow')) return;

    const snow = document.createElement('div');
    snow.className = 'christmas-snow';
    snow.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < SNOWFLAKE_COUNT; index += 1) {
      const flake = document.createElement('span');
      flake.className = 'christmas-snowflake';
      flake.textContent = Math.random() > 0.65 ? '✦' : '❄';
      flake.style.setProperty('--snow-x', `${Math.random() * 100}%`);
      flake.style.setProperty('--snow-y', `${Math.random() * 100}%`);
      flake.style.setProperty('--snow-size', `${0.55 + Math.random() * 0.75}rem`);
      flake.style.setProperty('--snow-duration', `${8 + Math.random() * 12}s`);
      flake.style.setProperty('--snow-delay', `${-Math.random() * 18}s`);
      flake.style.setProperty('--snow-drift', `${Math.random() * 70 - 35}px`);
      snow.appendChild(flake);
    }
    hero.appendChild(snow);
  }

  function addCountdown() {
    const hero = document.querySelector('.hero');
    if (!hero || document.getElementById('christmas-countdown')) return;

    const countdown = document.createElement('section');
    countdown.id = 'christmas-countdown';
    countdown.className = 'christmas-countdown';
    countdown.setAttribute('aria-label', 'Holiday countdown');
    countdown.innerHTML = `
      <p class="christmas-countdown-label"></p>
      <div class="christmas-countdown-time">
        <div class="christmas-countdown-unit"><span class="christmas-countdown-value" data-unit="days">0</span><span class="christmas-countdown-unit-label">Days</span></div>
        <div class="christmas-countdown-unit"><span class="christmas-countdown-value" data-unit="hours">00</span><span class="christmas-countdown-unit-label">Hours</span></div>
        <div class="christmas-countdown-unit"><span class="christmas-countdown-value" data-unit="minutes">00</span><span class="christmas-countdown-unit-label">Minutes</span></div>
        <div class="christmas-countdown-unit"><span class="christmas-countdown-value" data-unit="seconds">00</span><span class="christmas-countdown-unit-label">Seconds</span></div>
      </div>`;
    const scene = document.createElement('div');
    scene.className = 'christmas-countdown-scene';
    ['left', 'center', 'right'].forEach((position) => {
      const tree = document.createElement('span');
      tree.className = `christmas-countdown-tree christmas-countdown-tree-${position}`;
      tree.textContent = '🎄';
      tree.setAttribute('aria-hidden', 'true');
      scene.appendChild(tree);
    });
    scene.appendChild(countdown);
    const cta = hero.querySelector('.hero-cta');
    if (cta) cta.before(scene);
    else hero.appendChild(scene);
    updateCountdown();
    countdownInterval = window.setInterval(updateCountdown, 1000);
  }

  function updateCountdown() {
    const countdown = document.getElementById('christmas-countdown');
    if (!countdown) return;

    const now = new Date();
    const year = now.getFullYear();
    const christmas = new Date(year, 11, 25);
    const newYearCountdownStart = new Date(year, 11, 26, 8, 0, 0);
    const newYear = new Date(year + 1, 0, 1);
    const label = countdown.querySelector('.christmas-countdown-label');
    const time = countdown.querySelector('.christmas-countdown-time');
    let target;

    if (now < christmas) {
      target = christmas;
      label.textContent = 'Countdown to Christmas';
    } else if (now < newYearCountdownStart) {
      countdown.classList.add('is-celebration');
      label.textContent = 'Wishing you all a Merry Christmas!';
      time.hidden = true;
      return;
    } else if (now < newYear) {
      target = newYear;
      label.textContent = 'Countdown to New Year';
    } else {
      target = new Date(year + 1, 11, 25);
      label.textContent = 'Countdown to Christmas';
    }

    countdown.classList.remove('is-celebration');
    time.hidden = false;
    const remaining = Math.max(0, target.getTime() - now.getTime());
    const totalSeconds = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };

    Object.entries(values).forEach(([unit, value]) => {
      const element = countdown.querySelector(`[data-unit="${unit}"]`);
      if (element) element.textContent = unit === 'days' ? String(value) : String(value).padStart(2, '0');
    });
  }

  window.setChristmasTheme = function (enabled) {
    if (enabled) document.documentElement.dataset.christmasTheme = 'true';
    else delete document.documentElement.dataset.christmasTheme;
    document.body.classList.toggle('christmas-theme', enabled);
    if (enabled) {
      addSnow();
      addCountdown();
    } else {
      document.querySelector('.christmas-snow')?.remove();
      document.getElementById('christmas-countdown')?.closest('.christmas-countdown-scene')?.remove();
      document.querySelectorAll('.christmas-entry-popout').forEach((popout) => popout.remove());
      window.clearInterval(countdownInterval);
      countdownInterval = 0;
    }
  };

  window.setChristmasTheme(document.body.classList.contains('christmas-theme'));
})();
