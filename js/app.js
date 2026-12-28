/**
 * ApexStore - Main Application Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // 2. Animated Number Counters
  animateCounters();

  // 3. Setup Navigation & Sidebar
  setupSidebar();

  // 4. Setup Dropdown Menus
  setupDropdowns();

  // 5. Setup Direct Header Search (No Popup)
  setupHeaderSearch();

  // 6. Setup Tables & Action Listeners
  setupTableInteractions();

  // 7. Setup Modal & New Product Form
  setupModals();

  // 8. Render Dynamic Notification Items
  renderNotifications();
});

/* ==========================================================================
   Animated Number Counters
   ========================================================================== */
function animateCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  counters.forEach(counter => {
    const target = parseFloat(counter.getAttribute('data-counter'));
    const isCurrency = counter.getAttribute('data-prefix') === '$';
    const isPercent = counter.getAttribute('data-suffix') === '%';
    const duration = 1200; // ms
    const stepTime = 20;
    const totalSteps = duration / stepTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / totalSteps;
      // easeOutQuad
      const easedProgress = 1 - (1 - progress) * (1 - progress);
      const currentVal = target * easedProgress;

      let formatted = currentVal.toLocaleString(undefined, {
        minimumFractionDigits: isPercent ? 2 : 0,
        maximumFractionDigits: isPercent ? 2 : 0
      });

      if (isCurrency) formatted = '$' + formatted;
      if (isPercent) formatted = formatted + '%';

      counter.textContent = formatted;

      if (currentStep >= totalSteps) {
        clearInterval(timer);
        let finalFormatted = target.toLocaleString(undefined, {
          minimumFractionDigits: isPercent ? 2 : 0,
          maximumFractionDigits: isPercent ? 2 : 0
        });
        if (isCurrency) finalFormatted = '$' + finalFormatted;
        if (isPercent) finalFormatted = finalFormatted + '%';
        counter.textContent = finalFormatted;
      }
    }, stepTime);
  });
}

/* ==========================================================================
   Sidebar Tab Indicator & Group Accordion
   ========================================================================== */
function setupNavIndicator() {
  const wrapper = document.querySelector('.sidebar-menu-wrapper');
  const menu = wrapper && wrapper.querySelector('.menu-group');
  if (!menu) return;

  const indicator = document.createElement('div');
  indicator.className = 'nav-tab-indicator no-slide';
  indicator.setAttribute('aria-hidden', 'true');
  wrapper.prepend(indicator);

  function place(slide) {
    const active = wrapper.querySelector('.nav-link.active');
    if (!active) return;
    const group = active.closest('.nav-group');
    const toggle = group && group.querySelector('.nav-group-toggle');
    // The rail hides group toggles, so the tab sits on the link itself there.
    const target = toggle && toggle.offsetParent ? toggle : active;
    const offset = target.getBoundingClientRect().top - wrapper.getBoundingClientRect().top + wrapper.scrollTop;

    indicator.classList.toggle('no-slide', !slide);
    indicator.style.height = `${target.offsetHeight}px`;
    indicator.style.transform = `translateY(${offset}px)`;
  }

  window.updateNavIndicator = () => place(true);
  place(false);

  // Keeps the tab glued to its link while a group above it opens or closes, or fonts settle.
  new ResizeObserver(() => place(false)).observe(menu);
}

function toggleNavGroup(toggle) {
  const group = toggle.parentElement;
  const items = group.querySelector('.nav-group-items');
  const opening = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', opening);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    group.classList.toggle('open', opening);
    return;
  }

  // A second click mid-animation turns it around from where it is.
  if (group.navAnimation) {
    group.navAnimation.reverse();
    return;
  }

  group.classList.add('open');
  const style = getComputedStyle(items);
  items.style.overflow = 'hidden';
  const animation = items.animate([
    { height: '0px', marginTop: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 },
    { height: `${items.offsetHeight}px`, marginTop: style.marginTop, marginBottom: style.marginBottom, paddingTop: style.paddingTop, paddingBottom: style.paddingBottom, opacity: 1 }
  ], { duration: 240, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
  if (!opening) animation.reverse();

  group.navAnimation = animation;
  animation.onfinish = () => {
    group.navAnimation = null;
    items.style.overflow = '';
    group.classList.toggle('open', toggle.getAttribute('aria-expanded') === 'true');
  };
}

/* ==========================================================================
   Sidebar Navigation & Mobile Drawer
   ========================================================================== */
function setupSidebar() {
  const body = document.body;
  const headerToggleBtn = document.querySelector('.mobile-menu-toggle, .sidebar-toggle-btn');
  const brandLink = document.querySelector('.brand-link');

  // If Alpine.js is running and manages sidebar store, let Alpine handle clicks declaratively
  const hasAlpine = () => typeof window.Alpine !== 'undefined' && window.Alpine.store && window.Alpine.store('app');

  // Create backdrop if not already in DOM
  let backdrop = document.querySelector('.sidebar-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
  }

  function toggleSidebar() {
    if (hasAlpine()) {
      window.Alpine.store('app').toggleSidebar();
      return;
    }
    if (window.innerWidth <= 1024) {
      body.classList.toggle('sidebar-mobile-open');
    } else {
      body.classList.toggle('sidebar-collapsed');
      localStorage.setItem('apex_sidebar_collapsed', body.classList.contains('sidebar-collapsed'));
    }
    if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
  }

  // Header Toggle Button (3-lines menu icon) - with event delegation for SPA dynamic swaps
  document.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('.mobile-menu-toggle, .sidebar-toggle-btn');
    // With Alpine the button's own @click already toggled; a second toggle here cancels it.
    if (toggleBtn && !hasAlpine()) {
      e.preventDefault();
      e.stopPropagation();
      toggleSidebar();
    }
  });

  setupNavIndicator();

  document.addEventListener('click', (e) => {
    const groupToggle = e.target.closest('.nav-group-toggle');
    if (groupToggle) toggleNavGroup(groupToggle);
  });

  // Click brand logo while collapsed to expand it back
  if (brandLink && !brandLink.hasAttribute('x-on:click') && !brandLink.hasAttribute('@click')) {
    brandLink.addEventListener('click', (e) => {
      if (body.classList.contains('sidebar-collapsed')) {
        e.preventDefault();
        if (hasAlpine()) {
          window.Alpine.store('app').expandSidebar();
        } else {
          body.classList.remove('sidebar-collapsed');
          localStorage.setItem('apex_sidebar_collapsed', 'false');
        }
      }
    });
  }

  // Restore desktop preference on load
  if (localStorage.getItem('apex_sidebar_collapsed') === 'true' && window.innerWidth > 1024) {
    body.classList.add('sidebar-collapsed');
  }

  // Keyboard shortcut: Ctrl + B to toggle sidebar
  document.addEventListener('keydown', (e) => {
    // alpine-app.js binds the same shortcut when Alpine is present.
    if (!hasAlpine() && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      toggleSidebar();
    }
  });

  // Close on Backdrop Click
  backdrop.addEventListener('click', () => {
    if (hasAlpine()) {
      window.Alpine.store('app').closeMobileSidebar();
    } else {
      body.classList.remove('sidebar-mobile-open');
    }
  });

  // Close on Escape Key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (hasAlpine()) {
        window.Alpine.store('app').closeMobileSidebar();
      } else {
        body.classList.remove('sidebar-mobile-open');
      }
    }
  });

  // Auto-populate data-title on nav-links for collapsed tooltips
  document.querySelectorAll('.nav-link').forEach(link => {
    const textSpan = link.querySelector('span');
    if (textSpan && !link.getAttribute('data-title')) {
      link.setAttribute('data-title', textSpan.textContent.trim());
    }
  });
}

/* ==========================================================================
   Dropdowns (Theme, Notifications, Profile) - Event Delegated for SPA
   ========================================================================== */
function setupDropdowns() {
  document.addEventListener('click', (e) => {
    // 1. Check if clicked on a dropdown trigger (Theme, Bell, Profile)
    const trigger = e.target.closest('.header-btn, .user-profile-trigger, [data-dropdown-toggle]');
    if (trigger) {
      const dropdown = trigger.closest('.dropdown');
      if (dropdown) {
        e.preventDefault();
        e.stopPropagation();
        const menu = dropdown.querySelector('.dropdown-menu');
        const isOpen = dropdown.classList.contains('open') || (menu && menu.classList.contains('open'));

        // Close all other dropdowns
        document.querySelectorAll('.dropdown').forEach(d => {
          d.classList.remove('open');
          const m = d.querySelector('.dropdown-menu');
          if (m) m.classList.remove('open');
        });

        // Toggle current
        if (!isOpen) {
          dropdown.classList.add('open');
          if (menu) menu.classList.add('open');
        }
        return;
      }
    }

    // 2. If click inside dropdown-menu, let actions execute (Theme select, Mark all read, Profile links)
    if (e.target.closest('.dropdown-menu')) {
      const item = e.target.closest('.dropdown-item, .mark-all-read-btn');
      if (item && !item.classList.contains('no-close')) {
        setTimeout(() => {
          document.querySelectorAll('.dropdown').forEach(d => {
            d.classList.remove('open');
            const m = d.querySelector('.dropdown-menu');
            if (m) m.classList.remove('open');
          });
        }, 120);
      }
      return;
    }

    // 3. Outside click - close all dropdowns
    document.querySelectorAll('.dropdown').forEach(d => {
      d.classList.remove('open');
      const m = d.querySelector('.dropdown-menu');
      if (m) m.classList.remove('open');
    });
  });
}

/* ==========================================================================
   Notifications Drawer / Dropdown List
   ========================================================================== */
function renderNotifications() {
  const notifContainer = document.querySelector('.notification-list');
  if (!notifContainer || typeof APEX_DATA === 'undefined') return;

  const items = APEX_DATA.notifications;
  notifContainer.innerHTML = items.map(n => `
    <div class="notification-item ${n.unread ? 'unread' : ''}" data-id="${n.id}">
      <div class="notif-icon-wrap stat-icon ${n.iconClass}">
        <i data-lucide="${n.icon}"></i>
      </div>
      <div class="notif-content">
        <h6>${n.title}</h6>
        <p>${n.message}</p>
        <div class="notif-time">${n.time}</div>
      </div>
    </div>
  `).join('');

  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Mark single as read on click
  notifContainer.querySelectorAll('.notification-item').forEach(el => {
    el.addEventListener('click', () => {
      el.classList.remove('unread');
      updateUnreadBadge();
    });
  });

  // Mark all as read button
  const markAllBtn = document.querySelector('.mark-all-read-btn');
  if (markAllBtn) {
    markAllBtn.addEventListener('click', () => {
      notifContainer.querySelectorAll('.notification-item').forEach(el => el.classList.remove('unread'));
      updateUnreadBadge();
      if (window.showToast) {
        window.showToast({
          title: 'Notifications Cleared',
          message: 'All notifications marked as read',
          type: 'info'
        });
      }
    });
  }
}

function updateUnreadBadge() {
  const unreadCount = document.querySelectorAll('.notification-item.unread').length;
  const badge = document.querySelector('.notif-badge-indicator');
  if (badge) {
    if (unreadCount === 0) {
      badge.style.display = 'none';
    } else {
      badge.style.display = 'block';
    }
  }
}

/* ==========================================================================
   Header Direct Search (No Popup Modal)
   ========================================================================== */
function setupHeaderSearch() {
  const headerSearchInput = document.querySelector('.header-search-input');
  const searchBtnWrap = document.querySelector('.header-search-wrap, .global-search-btn');

  // Focus input if wrapper is clicked
  if (searchBtnWrap && headerSearchInput) {
    searchBtnWrap.addEventListener('click', () => {
      headerSearchInput.focus();
    });
  }

  // Ctrl + K focuses header search directly without any popup!
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (headerSearchInput) {
        headerSearchInput.focus();
        headerSearchInput.select();
      }
    }
  });

  if (headerSearchInput) {
    // Live filter on current page tables and cards
    headerSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();

      // Filter tables if available
      const rows = document.querySelectorAll('.data-table tbody tr');
      if (rows.length > 0) {
        rows.forEach(row => {
          row.style.display = (!query || row.textContent.toLowerCase().includes(query)) ? '' : 'none';
        });
      }

      // Filter product cards if available
      const cards = document.querySelectorAll('.product-card, .coupon-card, .integration-card');
      if (cards.length > 0) {
        cards.forEach(card => {
          card.style.display = (!query || card.textContent.toLowerCase().includes(query)) ? 'flex' : 'none';
        });
      }
    });

    // Enter press feedback
    headerSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = headerSearchInput.value.trim();
        if (val && window.showToast) {
          window.showToast({
            title: 'Search Filter',
            message: `Filtered records matching "${val}"`,
            type: 'info'
          });
        }
      }
    });
  }
}

/* ==========================================================================
   Table Checkboxes & Quick Details Action
   ========================================================================== */
function setupTableInteractions() {
  const selectAll = document.getElementById('selectAllOrders');
  const rowCheckboxes = document.querySelectorAll('.order-checkbox');

  if (selectAll) {
    selectAll.addEventListener('change', () => {
      rowCheckboxes.forEach(cb => {
        cb.checked = selectAll.checked;
        const row = cb.closest('tr');
        if (row) {
          row.style.backgroundColor = selectAll.checked ? 'var(--bg-active)' : '';
        }
      });
    });
  }

  rowCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      const row = cb.closest('tr');
      if (row) {
        row.style.backgroundColor = cb.checked ? 'var(--bg-active)' : '';
      }
    });
  });

  // Table filter search if available on page
  const tableSearchInput = document.getElementById('orderSearchInput');
  if (tableSearchInput) {
    tableSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      const rows = document.querySelectorAll('.data-table tbody tr');
      rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
      });
    });
  }

  // Catalog product search in products.html
  const catalogSearchInput = document.getElementById('catalogSearchInput');
  if (catalogSearchInput) {
    catalogSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      const cards = document.querySelectorAll('.product-card');
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query) ? 'flex' : 'none';
      });
    });
  }

  // Status Filter Select
  const statusFilter = document.getElementById('orderStatusFilter');
  if (statusFilter) {
    statusFilter.addEventListener('change', (e) => {
      const val = e.target.value;
      const rows = document.querySelectorAll('.data-table tbody tr');
      rows.forEach(row => {
        if (val === 'all') {
          row.style.display = '';
        } else {
          const badge = row.querySelector('.status-badge');
          if (badge && badge.textContent.trim().toLowerCase() === val.toLowerCase()) {
            row.style.display = '';
          } else {
            row.style.display = 'none';
          }
        }
      });
    });
  }
}

/* ==========================================================================
   Modals Engine (Add Product, Order Details)
   ========================================================================== */
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('open');
    const firstInput = modal.querySelector('input:not([type="hidden"])');
    if (firstInput) setTimeout(() => firstInput.focus(), 100);
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('open');
  }
}

function setupModals() {
  // Triggers
  document.querySelectorAll('[data-modal-target]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = trigger.getAttribute('data-modal-target');
      openModal(targetId);
    });
  });

  // Close buttons
  document.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-backdrop');
      if (modal) modal.classList.remove('open');
    });
  });

  // Click backdrop outside container
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove('open');
      }
    });
  });

  // New Product Form Submission
  const newProductForm = document.getElementById('newProductForm');
  if (newProductForm) {
    newProductForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = newProductForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="spin-animation" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
        Saving...
      `;

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        closeModal('newProductModal');
        newProductForm.reset();

        if (window.showToast) {
          window.showToast({
            title: 'Product Created',
            message: 'New product has been added to catalog successfully!',
            type: 'success'
          });
        }
      }, 700);
    });
  }
}

// Quick View Order Details
window.viewOrderDetails = function (orderId) {
  const order = APEX_DATA.orders.find(o => o.id === orderId);
  if (!order) return;

  const detailBody = document.getElementById('orderDetailsBody');
  if (detailBody) {
    detailBody.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-subtle);">
        <div>
          <span class="order-code" style="font-size: 1rem;">${order.id}</span>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.35rem;">Placed on ${order.date}</div>
        </div>
        <span class="badge badge-success">${order.fulfillment}</span>
      </div>

      <div style="margin-bottom: 1.5rem;">
        <h5 style="font-size: 0.85rem; font-weight: 700; margin-bottom: 0.5rem; text-transform: uppercase; color: var(--text-muted);">Customer Information</h5>
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <img src="${order.customer.avatar}" style="width: 44px; height: 44px; border-radius: 50%;" />
          <div>
            <div style="font-weight: 700; color: var(--text-primary);">${order.customer.name}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary);">${order.customer.email}</div>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 1.5rem;">
        <h5 style="font-size: 0.85rem; font-weight: 700; margin-bottom: 0.5rem; text-transform: uppercase; color: var(--text-muted);">Purchased Items</h5>
        <div style="display: flex; align-items: center; justify-content: space-between; background: var(--bg-muted); padding: 0.85rem; border-radius: var(--radius-md);">
          <div style="font-weight: 600;">${order.productName}</div>
          <div style="font-weight: 700; color: var(--primary);">$${order.amount.toFixed(2)}</div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; font-size: 0.9rem; padding: 0.75rem 0; border-top: 1px solid var(--border-subtle);">
        <span style="color: var(--text-secondary);">Payment Method:</span>
        <span style="font-weight: 600;">${order.paymentMethod}</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 1.1rem; font-weight: 800; padding-top: 0.5rem;">
        <span>Total Paid:</span>
        <span style="color: var(--primary);">$${order.amount.toFixed(2)}</span>
      </div>
    `;

    openModal('orderDetailsModal');
  }
};
