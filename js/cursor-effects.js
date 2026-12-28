/**
 * ApexStore - Aesthetic Click Shockwaves, Top Loading Bar & Interactive Effects
 */

// Initialize Top Loading Progress Bar immediately
(function () {
  let progressBar = document.getElementById('topProgressBar');
  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.id = 'topProgressBar';
    document.documentElement.appendChild(progressBar);
  }
  progressBar.style.width = '35%';
  progressBar.style.opacity = '1';
})();

document.addEventListener('DOMContentLoaded', () => {
  initTopLoadingBar();
  initPagePreloader();
  initWaterDropClickEffect();
  initCardSpotlightHover();
  init3DCardTilt();
  initButtonRipple();
  initMagneticElements();
  initNavigationLoading();
});

/* ==========================================================================
   1. Top Loading Bar Progress (NProgress style)
   ========================================================================== */
function initTopLoadingBar() {
  const progressBar = document.getElementById('topProgressBar');
  if (!progressBar) return;

  // Animate to 85% on DOM ready
  progressBar.style.width = '85%';

  // Finish to 100% and fade out
  window.addEventListener('load', () => {
    completeTopProgress();
  });

  // Fallback finish if already loaded
  setTimeout(completeTopProgress, 300);
}

window.startTopProgress = function () {
  let progressBar = document.getElementById('topProgressBar');
  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.id = 'topProgressBar';
    document.documentElement.appendChild(progressBar);
  }
  progressBar.style.opacity = '1';
  progressBar.style.width = '25%';

  setTimeout(() => {
    progressBar.style.width = '75%';
  }, 100);
};

window.completeTopProgress = function () {
  const progressBar = document.getElementById('topProgressBar');
  if (!progressBar) return;

  progressBar.style.width = '100%';
  setTimeout(() => {
    progressBar.style.opacity = '0';
    setTimeout(() => {
      progressBar.style.width = '0%';
    }, 300);
  }, 250);
};

/* ==========================================================================
   2. Page Preloader Dismissal
   ========================================================================== */
function initPagePreloader() {
  const preloader = document.querySelector('.page-preloader');
  if (!preloader) return;

  setTimeout(() => {
    preloader.classList.add('loaded');
    setTimeout(() => {
      if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
    }, 450);
  }, 250);
}

/* ==========================================================================
   3. Intercept Internal Navigation for Top Loading Feedback
   ========================================================================== */
function initNavigationLoading() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    // Check if link is an internal HTML page (not anchor hash # or external)
    if (href && href.endsWith('.html') && !href.startsWith('http') && !href.startsWith('#')) {
      window.startTopProgress();
    }
  });
}

/* ==========================================================================
   4. Water Drop Liquid Click Ripple Effect
   ========================================================================== */
function initWaterDropClickEffect() {
  document.addEventListener('click', (e) => {
    // 1. Primary Water Drop Wave
    const ripple1 = document.createElement('div');
    ripple1.className = 'water-drop-wave';
    ripple1.style.left = `${e.clientX}px`;
    ripple1.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple1);

    // 2. Secondary Delayed Concentric Wave
    setTimeout(() => {
      const ripple2 = document.createElement('div');
      ripple2.className = 'water-drop-wave secondary';
      ripple2.style.left = `${e.clientX}px`;
      ripple2.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple2);

      setTimeout(() => ripple2.remove(), 700);
    }, 80);

    // 3. Tiny Water Droplet Splash Beads
    const dropletCount = 4;
    for (let i = 0; i < dropletCount; i++) {
      const droplet = document.createElement('div');
      droplet.className = 'water-droplet-bead';
      droplet.style.left = `${e.clientX}px`;
      droplet.style.top = `${e.clientY}px`;

      const angle = (Math.PI * 2 / dropletCount) * i + (Math.random() * 0.5);
      const distance = 18 + Math.random() * 24;
      const splashX = Math.cos(angle) * distance;
      const splashY = Math.sin(angle) * distance + 6; // gravity arc

      droplet.style.setProperty('--splash-x', `${splashX.toFixed(1)}px`);
      droplet.style.setProperty('--splash-y', `${splashY.toFixed(1)}px`);

      document.body.appendChild(droplet);
      setTimeout(() => droplet.remove(), 560);
    }

    setTimeout(() => {
      ripple1.remove();
    }, 680);
  });
}

/* ==========================================================================
   5. Card Spotlight Hover Effect (Stripe / Linear style)
   ========================================================================== */
function initCardSpotlightHover() {
  const cards = document.querySelectorAll('.card, .stat-card, .product-card, .review-card, .integration-card, .coupon-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* ==========================================================================
   6. 3D Card Tilt Interaction
   ========================================================================== */
function init3DCardTilt() {
  const tiltCards = document.querySelectorAll('.tilt-card, .stat-card, .product-card');

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cardWidth = rect.width;
      const cardHeight = rect.height;

      const centerX = rect.left + cardWidth / 2;
      const centerY = rect.top + cardHeight / 2;

      const mouseX = e.clientX - centerX;
      const mouseY = e.clientY - centerY;

      const rotateX = (-mouseY / (cardHeight / 2)) * 6.5;
      const rotateY = (mouseX / (cardWidth / 2)) * 6.5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });
}

/* ==========================================================================
   7. Material Click Ripple Effect
   ========================================================================== */
function initButtonRipple() {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('.btn, .nav-link, .page-btn, .header-btn');
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';

    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    target.appendChild(ripple);

    setTimeout(() => {
      ripple.remove();
    }, 550);
  });
}

/* ==========================================================================
   8. Magnetic Button Hover Attraction
   ========================================================================== */
function initMagneticElements() {
  const magnetics = document.querySelectorAll('.btn-magnetic, .btn-primary, .brand-logo-icon');

  magnetics.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      el.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0px, 0px)';
    });
  });
}
