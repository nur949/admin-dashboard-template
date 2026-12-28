/**
 * ApexStore - Alpine.js SPA Navigation & Instant Dynamic View Switcher
 * Eliminates full page reloads when switching sidebar menus.
 * Uses Alpine.js component tree lifecycle (destroyTree / initTree),
 * HTML5 History API, and pre-cached view switching for instant 0ms latency.
 */

window.ApexSPA = (function () {
  let isNavigating = false;

  async function navigate(targetUrl, pushHistory = true) {
    if (isNavigating) return;

    let mainWrapper = document.querySelector('.main-wrapper');

    try {
      // Parse target filename: e.g., "orders.html"
      let targetFile = 'index.html';
      try {
        const parsedUrl = new URL(targetUrl, window.location.href);
        targetFile = parsedUrl.pathname.split('/').pop() || 'index.html';
        const currentFile = window.location.pathname.split('/').pop() || 'index.html';

        if (targetFile === currentFile && parsedUrl.search === window.location.search && parsedUrl.hash === window.location.hash) {
          return;
        }
      } catch (e) {
        targetFile = targetUrl.split('?')[0].split('#')[0].split('/').pop() || 'index.html';
      }

      isNavigating = true;

      // 1. Show top progress bar
      if (typeof window.startTopProgress === 'function') {
        window.startTopProgress();
      }

      // 2. Move the sidebar tab, then fade out the content only
      document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href) {
          const linkFile = href.split('?')[0].split('#')[0];
          if (linkFile === targetFile) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        }
      });

      document.querySelectorAll('.sidebar .nav-group').forEach(group => {
        if (group.querySelector('.nav-link.active')) {
          group.classList.add('open');
          group.querySelector('.nav-group-toggle').setAttribute('aria-expanded', 'true');
        }
      });

      if (typeof window.updateNavIndicator === 'function') {
        window.updateNavIndicator();
      }

      mainWrapper = document.querySelector('.main-wrapper');
      const leavingContent = mainWrapper && mainWrapper.querySelector('.main-content');
      if (leavingContent) {
        leavingContent.classList.add('is-leaving');
      }

      await new Promise(r => setTimeout(r, 120));

      // 3. Obtain view data (from local PAGE_VIEWS cache or live fetch)
      let viewData = null;
      if (window.PAGE_VIEWS && window.PAGE_VIEWS[targetFile]) {
        viewData = window.PAGE_VIEWS[targetFile];
      } else {
        try {
          const response = await fetch(targetFile);
          if (response.ok) {
            const htmlText = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(htmlText, 'text/html');
            const fetchedWrapper = doc.querySelector('.main-wrapper');
            if (fetchedWrapper) {
              viewData = {
                title: doc.title,
                component: fetchedWrapper.getAttribute('x-data') || '',
                content: fetchedWrapper.innerHTML
              };
            }
          }
        } catch (e) {
          console.warn('Fetch fallback failed:', e);
        }
      }

      // If viewData couldn't be loaded, fallback to native navigation
      if (!viewData || !mainWrapper) {
        window.location.href = targetUrl;
        return;
      }

      // 4. Update Document Title
      if (viewData.title) {
        document.title = viewData.title;
      }

      // 5. Clean up existing Alpine tree
      if (window.Alpine && typeof window.Alpine.destroyTree === 'function') {
        try {
          window.Alpine.destroyTree(mainWrapper);
        } catch (err) {}
      }

      // 6. Set component and new content on mainWrapper
      if (viewData.component) {
        mainWrapper.setAttribute('x-data', viewData.component);
      } else {
        mainWrapper.removeAttribute('x-data');
      }
      document.body.classList.add('spa-nav');
      mainWrapper.innerHTML = viewData.content;

      // Each view ships the default icon; without this it would flash until the next theme change.
      const themeMode = window.Alpine && window.Alpine.store('app') ? window.Alpine.store('app').themeMode : 'light';
      const themeIcon = themeMode === 'system' ? 'laptop' : (themeMode === 'dark' ? 'moon' : 'sun');
      mainWrapper.querySelectorAll('.theme-toggle-icon').forEach(icon => icon.setAttribute('data-lucide', themeIcon));

      // 7. Update browser history (safely catch file:/// security restriction in Chrome)
      if (pushHistory) {
        try {
          window.history.pushState({ page: targetFile, url: targetUrl }, '', targetUrl);
        } catch (err) {
          // Chrome file:/// origin null restriction - safely fallback to hash
          try {
            window.location.hash = targetFile;
          } catch (e) {}
        }
      }

      // Close mobile sidebar if open
      if (window.Alpine && window.Alpine.store && window.Alpine.store('app')) {
        window.Alpine.store('app').closeMobileSidebar();
      }

      // 9. Re-initialize Alpine tree on the new mainWrapper
      if (window.Alpine && typeof window.Alpine.initTree === 'function') {
        try {
          window.Alpine.initTree(mainWrapper);
        } catch (err) {
          console.warn('Alpine initTree error:', err);
        }
      }

      // 10. Re-initialize Lucide Icons
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
        setTimeout(() => window.lucide.createIcons(), 60);
      }

      // 11. Run page-specific initializers
      if (typeof animateCounters === 'function') {
        animateCounters();
      }
      if (targetFile === 'index.html') {
        if (typeof initRevenueChart === 'function') setTimeout(initRevenueChart, 60);
        if (typeof initCategoryChart === 'function') setTimeout(initCategoryChart, 60);
        if (typeof initSellerChart === 'function') setTimeout(initSellerChart, 60);
      }
      if (typeof setupTableInteractions === 'function') {
        setupTableInteractions();
      }
      if (typeof setupModals === 'function') {
        setupModals();
      }
      if (typeof setupDropdowns === 'function') {
        setupDropdowns();
      }

      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'instant' });

    } catch (criticalErr) {
      console.error('SPA Navigation error:', criticalErr);
      // Hard fallback if anything unexpected fails
      window.location.href = targetUrl;
    } finally {
      // 12. Complete progress bar
      if (typeof window.completeTopProgress === 'function') {
        window.completeTopProgress();
      }

      isNavigating = false;
    }
  }

  // Handle global link clicks
  function initLinkInterceptor() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href) return;

      // Ignore external, anchor-only, mailto, tel, JS links
      if (
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('//') ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('javascript:')
      ) {
        return;
      }

      if (link.getAttribute('target') === '_blank') return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

      const targetFile = href.split('?')[0].split('#')[0];
      const knownPages = [
        'index.html', 'orders.html', 'products.html', 'add-product.html', 'customers.html',
        'analytics.html', 'inventory.html', 'discounts.html', 'reviews.html',
        'transactions.html', 'settings.html', 'integrations.html', 'support.html'
      ];

      if (knownPages.includes(targetFile)) {
        e.preventDefault();
        navigate(href, true);
      }
    });

    // Handle browser back and forward history buttons
    window.addEventListener('popstate', () => {
      const currentUrl = window.location.href;
      navigate(currentUrl, false);
    });
  }

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLinkInterceptor);
  } else {
    initLinkInterceptor();
  }

  return {
    navigate
  };
})();
