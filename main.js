lucide.createIcons();

const heroVideo = document.getElementById('hero-video');

if (heroVideo) {
  heroVideo.playbackRate = 0.5;
  heroVideo.addEventListener('loadedmetadata', () => {
    heroVideo.playbackRate = 0.5;
  });
}

const siteLoader = document.getElementById('site-loader');

if (siteLoader) {
  window.setTimeout(() => {
    document.body.classList.remove('page-loading');
    document.body.classList.add('page-ready');
    siteLoader.classList.add('is-hidden');

    window.setTimeout(() => siteLoader.remove(), 900);
  }, 2500);
}

const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');

if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('menu-open');
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!expanded));
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('menu-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Mobile submenu collapse buttons (Services / Insights)
document.querySelectorAll('.mobile-collapse-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const targetId = btn.getAttribute('data-target');
    const target = document.getElementById(targetId);
    if (!target) return;
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));

    // toggle visibility class + animated open class
    if (target.classList.contains('hidden')) {
      target.classList.remove('hidden');
      // small timeout ensures transition from 0 to max-height runs
      requestAnimationFrame(() => target.classList.add('open'));
    } else {
      // collapse smoothly, then hide after transition
      target.classList.remove('open');
      const onTransitionEnd = (ev) => {
        if (ev.propertyName === 'max-height') {
          target.classList.add('hidden');
          target.removeEventListener('transitionend', onTransitionEnd);
        }
      };
      target.addEventListener('transitionend', onTransitionEnd);
    }
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
    }
  });
}, {
  threshold: 0.15
});

document.querySelectorAll('.fade-up').forEach(el => {
  observer.observe(el);
});

// NEWSLETTER SUBSCRIPTION
function subscribeNewsletter() {
  const emailInput = document.getElementById('newsletter-email');
  const email = emailInput?.value.trim();
  const msgDiv = document.getElementById('newsletter-msg');
  
  if (!email || !email.includes('@')) {
    alert('Please enter a valid email address');
    return;
  }
  
  // Store subscription (in real app, send to server)
  localStorage.setItem('nri-newsletter-' + email, new Date().toISOString());
  
  // Show success message
  if (emailInput) emailInput.value = '';
  msgDiv?.classList.remove('hidden');
  
  setTimeout(() => {
    msgDiv?.classList.add('hidden');
  }, 5000);
}

/* Hero slider: dots + keyboard navigation */
(function(){
  const track = document.querySelector('.hero-slider-track');
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  const slider = document.querySelector('.hero-slider');
  const btnPrev = document.querySelector('.hero-prev');
  const btnNext = document.querySelector('.hero-next');
  if (!track || !dots.length || !slider) return;

  let idx = 0;
  const total = dots.length;
  const AUTOPLAY_MS = 4000;
  let timerId = null;

  function show(i, {resetTimer=true} = {}) {
    idx = (i + total) % total;
    track.style.transform = `translateX(-${idx * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('active', di === idx));
    if (resetTimer) startAutoplay();
  }

  function startAutoplay() {
    stopAutoplay();
    timerId = setInterval(() => show(idx + 1, {resetTimer:false}), AUTOPLAY_MS);
  }

  function stopAutoplay() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  dots.forEach((btn, i) => {
    btn.addEventListener('click', () => show(i));
    btn.addEventListener('focus', () => stopAutoplay());
    btn.addEventListener('blur', () => startAutoplay());
  });

  if (btnPrev) btnPrev.addEventListener('click', () => { show(idx - 1); });
  if (btnNext) btnNext.addEventListener('click', () => { show(idx + 1); });

  // pause on hover / pointer enter, resume on leave
  slider.addEventListener('mouseenter', stopAutoplay);
  slider.addEventListener('mouseleave', startAutoplay);

  // keyboard support (left / right)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { show(idx + 1); }
    if (e.key === 'ArrowLeft') { show(idx - 1); }
  });

  // initialize
  show(0);
  startAutoplay();
})();
