(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');

  // Mobile navigation
  menuButton?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    menuButton.textContent = isOpen ? '×' : '☰';
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      nav?.classList.remove('open');
      menuButton?.setAttribute('aria-expanded', 'false');
      if (menuButton) {
        menuButton.textContent = '☰';
        menuButton.setAttribute('aria-label', 'Open navigation');
      }
    });
  });

  // Reveal sections as they enter the viewport. Stagger panels for a polished sequence.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.10, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((el, index) => {
      if (el.closest('.four-column')) el.style.setProperty('--reveal-delay', `${(index % 4) * 90}ms`);
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(el => el.classList.add('visible'));
  }

  // Count up the two numeric career highlights when the stats row appears.
  const stats = document.querySelector('.stats');
  let statsAnimated = false;
  const animateStats = () => {
    if (statsAnimated || !stats) return;
    statsAnimated = true;
    stats.querySelectorAll('.stat strong').forEach(node => {
      const original = node.textContent.trim();
      const match = original.match(/^([\d,]+)(.*)$/);
      if (!match) return;
      const target = Number(match[1].replace(/,/g, ''));
      if (!Number.isFinite(target) || target <= 0) return;
      const suffix = match[2];
      const duration = 1350;
      const start = performance.now();
      const tick = now => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        node.textContent = `${Math.round(target * eased).toLocaleString('en-US')}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };
  if (stats && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        animateStats();
        statsObserver.disconnect();
      }
    }, { threshold: 0.35 });
    statsObserver.observe(stats);
  } else animateStats();

  // Active navigation follows the section currently in view.
  const sections = [...document.querySelectorAll('main section[id], main article[id], footer[id]')];
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Thin reading-progress line at the top of the page.
  const progress = document.querySelector('.reading-progress');
  let ticking = false;
  const updateProgress = () => {
    if (!progress || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      progress.style.width = `${Math.min(100, amount)}%`;
      ticking = false;
    });
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
