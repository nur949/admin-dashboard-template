/**
 * ApexStore - Alpine.js Reactive State & AJAX Data Services
 * Implements full reactive state management, asynchronous data layers,
 * live client-side filtering, and declarative UI interactions across all 12 pages.
 */

document.addEventListener('alpine:init', () => {
  // ==========================================================================
  // 1. Central Alpine Global Store ($store.app)
  // ==========================================================================
  Alpine.store('app', {
    // Theme Management (Light, Dark, System)
    themeMode: localStorage.getItem('apex_theme_mode') || 'system',
    effectiveTheme: 'light',

    initTheme() {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const resolveTheme = () => {
        if (this.themeMode === 'system') {
          return mediaQuery.matches ? 'dark' : 'light';
        }
        return this.themeMode;
      };

      this.effectiveTheme = resolveTheme();
      document.documentElement.setAttribute('data-theme', this.effectiveTheme);
      document.documentElement.setAttribute('data-theme-mode', this.themeMode);

      mediaQuery.addEventListener('change', () => {
        if (this.themeMode === 'system') {
          this.effectiveTheme = mediaQuery.matches ? 'dark' : 'light';
          document.documentElement.setAttribute('data-theme', this.effectiveTheme);
          window.dispatchEvent(new CustomEvent('apexThemeChanged', { detail: { effectiveTheme: this.effectiveTheme } }));
        }
      });
    },

    setTheme(mode) {
      this.themeMode = mode;
      localStorage.setItem('apex_theme_mode', mode);
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this.effectiveTheme = mode === 'system' ? (mediaQuery.matches ? 'dark' : 'light') : mode;

      document.documentElement.setAttribute('data-theme', this.effectiveTheme);
      document.documentElement.setAttribute('data-theme-mode', mode);

      if (window.lucide) {
        setTimeout(() => window.lucide.createIcons(), 50);
      }
      window.dispatchEvent(new CustomEvent('apexThemeChanged', { detail: { effectiveTheme: this.effectiveTheme } }));
    },

    // Sidebar Collapsed & Mobile Drawer State
    sidebarCollapsed: localStorage.getItem('apex_sidebar_collapsed') === 'true',
    sidebarMobileOpen: false,

    toggleSidebar() {
      if (window.innerWidth <= 1024) {
        this.sidebarMobileOpen = !this.sidebarMobileOpen;
      } else {
        this.sidebarCollapsed = !this.sidebarCollapsed;
        localStorage.setItem('apex_sidebar_collapsed', this.sidebarCollapsed);
      }
      // Re-trigger icon rendering for dynamic icon replacements
      if (window.lucide) {
        setTimeout(() => window.lucide.createIcons(), 50);
      }
    },

    expandSidebar() {
      if (this.sidebarCollapsed) {
        this.sidebarCollapsed = false;
        localStorage.setItem('apex_sidebar_collapsed', 'false');
        if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
      }
    },

    closeMobileSidebar() {
      this.sidebarMobileOpen = false;
    },

    // Live Notification Center via AJAX
    notifications: [],
    loadingNotifications: false,

    async fetchNotifications() {
      this.loadingNotifications = true;
      try {
        await new Promise(r => setTimeout(r, 200));
        if (typeof APEX_DATA !== 'undefined' && APEX_DATA.notifications) {
          this.notifications = JSON.parse(JSON.stringify(APEX_DATA.notifications));
        } else {
          this.notifications = [
            { id: 1, title: 'New order #ORD-9821 received', time: '5m ago', icon: 'shopping-bag', unread: true },
            { id: 2, title: 'Stock low on Sony WH-1000XM5', time: '35m ago', icon: 'alert-triangle', unread: true },
            { id: 3, title: 'Monthly payout processed ($18,420)', time: '2h ago', icon: 'check-circle-2', unread: false },
            { id: 4, title: 'New customer registration: Emma Watson', time: '4h ago', icon: 'user-plus', unread: false }
          ];
        }
      } catch (err) {
        console.error('AJAX notifications error:', err);
      } finally {
        this.loadingNotifications = false;
        if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
      }
    },

    get unreadNotificationsCount() {
      return this.notifications.filter(n => n.unread).length;
    },

    markAllNotificationsRead() {
      this.notifications.forEach(n => n.unread = false);
      if (window.showToast) {
        window.showToast({
          title: 'Notifications Cleared',
          message: 'All notifications marked as read',
          type: 'info'
        });
      }
    }
  });

  // Initialize theme & notifications immediately
  Alpine.store('app').initTheme();
  Alpine.store('app').fetchNotifications();

  // <body> has no x-data, so Alpine never runs its :class binding.
  Alpine.effect(() => {
    const { sidebarCollapsed, sidebarMobileOpen } = Alpine.store('app');
    document.body.classList.toggle('sidebar-collapsed', sidebarCollapsed);
    document.body.classList.toggle('sidebar-mobile-open', sidebarMobileOpen);
  });

  // Keyboard Shortcut: Ctrl + B or Cmd + B to toggle sidebar
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      Alpine.store('app').toggleSidebar();
    }
  });

  // ==========================================================================
  // 2. Component: Dashboard Overview (`index.html`)
  // ==========================================================================
  Alpine.data('dashboardOverview', () => ({
    dateRange: '30d',
    isLoadingStats: false,
    stats: {
      totalRevenue: '$128,430',
      revenueChange: '+12.5%',
      totalOrders: '1,429',
      ordersChange: '+8.2%',
      conversionRate: '3.82%',
      conversionChange: '+1.4%',
      activeCustomers: '892',
      customersChange: '+24.1%'
    },
    recentOrders: [
      { id: '#ORD-9821', customer: 'Sophia Martinez', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', product: 'MacBook Pro 16" M3 Max', date: 'Just now', amount: '$3,499.00', status: 'Paid', statusClass: 'badge-success' },
      { id: '#ORD-9820', customer: 'David Chen', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', product: 'Sony WH-1000XM5 ANC', date: '14 min ago', amount: '$398.00', status: 'Pending', statusClass: 'badge-warning' },
      { id: '#ORD-9819', customer: 'Emma Watson', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=80', product: 'Apple Watch Ultra 2 GPS', date: '45 min ago', amount: '$799.00', status: 'Paid', statusClass: 'badge-success' },
      { id: '#ORD-9818', customer: 'Marcus Aurelius', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80', product: 'iPad Pro 13" M4 OLED', date: '2 hours ago', amount: '$1,299.00', status: 'Shipped', statusClass: 'badge-info' },
      { id: '#ORD-9817', customer: 'Liam Neeson', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80', product: 'AirPods Max USB-C', date: '5 hours ago', amount: '$549.00', status: 'Paid', statusClass: 'badge-success' }
    ],

    async setDateRange(range) {
      if (this.dateRange === range) return;
      this.dateRange = range;
      this.isLoadingStats = true;
      if (window.startTopProgress) window.startTopProgress();

      // Simulated AJAX Fetch
      await new Promise(r => setTimeout(r, 350));

      if (range === 'today') {
        this.stats = { totalRevenue: '$4,820', revenueChange: '+18.4%', totalOrders: '42', ordersChange: '+15.0%', conversionRate: '4.10%', conversionChange: '+0.5%', activeCustomers: '128', customersChange: '+32.0%' };
      } else if (range === '7d') {
        this.stats = { totalRevenue: '$32,150', revenueChange: '+9.2%', totalOrders: '318', ordersChange: '+6.1%', conversionRate: '3.75%', conversionChange: '+0.8%', activeCustomers: '412', customersChange: '+14.5%' };
      } else if (range === '30d') {
        this.stats = { totalRevenue: '$128,430', revenueChange: '+12.5%', totalOrders: '1,429', ordersChange: '+8.2%', conversionRate: '3.82%', conversionChange: '+1.4%', activeCustomers: '892', customersChange: '+24.1%' };
      } else if (range === 'ytd') {
        this.stats = { totalRevenue: '$940,200', revenueChange: '+28.0%', totalOrders: '11,480', ordersChange: '+22.5%', conversionRate: '3.95%', conversionChange: '+2.1%', activeCustomers: '5,840', customersChange: '+45.8%' };
      }

      this.isLoadingStats = false;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Metrics Synchronized',
          message: `Dashboard data recalculated for period: ${range.toUpperCase()}`,
          type: 'info'
        });
      }

      if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
    },

    async markOrderFulfilled(orderId) {
      const ord = this.recentOrders.find(o => o.id === orderId);
      if (!ord) return;
      ord.status = 'Shipped';
      ord.statusClass = 'badge-info';

      if (window.showToast) {
        window.showToast({
          title: 'Order Updated',
          message: `Order ${orderId} marked as Shipped`,
          type: 'success'
        });
      }
    }
  }));

  // ==========================================================================
  // 3. Component: AJAX Orders Management (`orders.html`)
  // ==========================================================================
  Alpine.data('ajaxOrders', () => ({
    orders: [],
    search: '',
    statusFilter: 'all',
    isLoading: false,
    selectedOrders: [],
    selectedOrder: null,
    modalOpen: false,

    async init() {
      await this.loadOrdersAJAX();
    },

    async loadOrdersAJAX() {
      this.isLoading = true;
      try {
        await new Promise(r => setTimeout(r, 200));
        if (typeof APEX_DATA !== 'undefined' && APEX_DATA.orders) {
          this.orders = JSON.parse(JSON.stringify(APEX_DATA.orders));
        }
      } catch (e) {
        console.error('AJAX Orders error:', e);
      } finally {
        this.isLoading = false;
        if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
      }
    },

    get filteredOrders() {
      return this.orders.filter(order => {
        const matchesSearch = !this.search || 
          order.id.toLowerCase().includes(this.search.toLowerCase()) ||
          order.customer.name.toLowerCase().includes(this.search.toLowerCase()) ||
          order.productName.toLowerCase().includes(this.search.toLowerCase());

        const matchesStatus = this.statusFilter === 'all' || 
          order.status.toLowerCase() === this.statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
      });
    },

    viewDetails(order) {
      this.selectedOrder = order;
      this.modalOpen = true;
      if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
    },

    async updateStatus(orderId, newStatus) {
      const ord = this.orders.find(o => o.id === orderId);
      if (!ord) return;

      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 300));
      ord.status = newStatus;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Status Updated',
          message: `${orderId} status changed to ${newStatus}`,
          type: 'success'
        });
      }
    }
  }));

  // ==========================================================================
  // 4. Component: AJAX Products Catalog (`products.html`)
  // ==========================================================================
  Alpine.data('ajaxProducts', () => ({
    products: [],
    search: '',
    categoryFilter: 'all',
    isLoading: false,
    async init() {
      await this.loadProductsAJAX();
    },

    async loadProductsAJAX() {
      this.isLoading = true;
      try {
        await new Promise(r => setTimeout(r, 200));
        if (typeof APEX_DATA !== 'undefined' && APEX_DATA.topProducts) {
          this.products = JSON.parse(JSON.stringify(APEX_DATA.topProducts));
        }
      } catch (e) {
        console.error('AJAX Products error:', e);
      } finally {
        this.isLoading = false;
        if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
      }
    },

    get filteredProducts() {
      return this.products.filter(p => {
        const matchesSearch = !this.search || 
          p.name.toLowerCase().includes(this.search.toLowerCase()) ||
          p.category.toLowerCase().includes(this.search.toLowerCase());

        const matchesCategory = this.categoryFilter === 'all' ||
          p.category.toLowerCase() === this.categoryFilter.toLowerCase();

        return matchesSearch && matchesCategory;
      });
    }
  }));

  // ==========================================================================
  // 4b. Component: Product Entry Form (`add-product.html`)
  // ==========================================================================
  Alpine.data('productEntry', () => ({
    maxImages: 6,
    maxImageMb: 5,
    form: {
      name: '',
      slug: '',
      summary: '',
      description: '',
      price: '',
      comparePrice: '',
      cost: '',
      sku: '',
      barcode: '',
      stock: '',
      lowStock: 10,
      weight: '',
      warehouse: 'Dhaka Main Hub',
      metaTitle: '',
      metaDescription: '',
      category: '',
      brand: '',
      tags: '',
      featured: false,
      backorder: false
    },
    images: [],
    hasVariants: false,
    variants: [],
    errors: {},
    slugEdited: false,
    isDragging: false,
    isSaving: false,
    attemptedStatus: null,
    nextId: 1,

    // The cover URL lives on in the catalog after saving, so only unsaved previews are released.
    destroy() {
      this.images.forEach(image => {
        if (!image.keep) URL.revokeObjectURL(image.url);
      });
    },

    get profit() {
      return parseFloat(this.form.price) - parseFloat(this.form.cost);
    },

    get margin() {
      const price = parseFloat(this.form.price);
      if (!(price > 0) || this.form.cost === '' || Number.isNaN(this.profit)) return null;
      return Math.round((this.profit / price) * 1000) / 10;
    },

    get variantStock() {
      return this.variants.reduce((total, variant) => total + (parseInt(variant.stock, 10) || 0), 0);
    },

    syncSlug() {
      if (this.slugEdited) return;
      this.form.slug = this.form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    },

    refreshIcons() {
      if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
    },

    addImages(files) {
      delete this.errors.images;
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      for (const file of Array.from(files)) {
        if (this.images.length >= this.maxImages) {
          this.errors.images = `You can add ${this.maxImages} images at most.`;
          break;
        }
        if (!allowedTypes.includes(file.type)) {
          this.errors.images = `${file.name} is not a JPG, PNG or WebP image.`;
          continue;
        }
        if (file.size > this.maxImageMb * 1024 * 1024) {
          this.errors.images = `${file.name} is larger than ${this.maxImageMb} MB.`;
          continue;
        }
        this.images.push({ id: this.nextId++, name: file.name, url: URL.createObjectURL(file), keep: false });
      }
      this.refreshIcons();
    },

    removeImage(id) {
      const image = this.images.find(item => item.id === id);
      if (image) URL.revokeObjectURL(image.url);
      this.images = this.images.filter(item => item.id !== id);
    },

    addVariant() {
      this.variants.push({ id: this.nextId++, name: '', sku: '', price: '', stock: '' });
      this.refreshIcons();
    },

    removeVariant(id) {
      this.variants = this.variants.filter(variant => variant.id !== id);
    },

    onVariantToggle() {
      if (this.hasVariants && this.variants.length === 0) this.addVariant();
    },

    validate(status) {
      const errors = {};
      const form = this.form;
      const name = form.name.trim();
      const taken = APEX_DATA.topProducts.some(product => product.name.toLowerCase() === name.toLowerCase());

      if (!name) errors.name = 'Enter a product name.';
      else if (taken) errors.name = 'A product with this name already exists.';

      if (form.comparePrice !== '' && parseFloat(form.comparePrice) <= parseFloat(form.price)) {
        errors.comparePrice = 'Must be higher than the price.';
      }

      if (status === 'Active') {
        if (!(parseFloat(form.price) > 0)) errors.price = 'Enter a price above 0.';
        if (!/^[A-Za-z0-9._-]+$/.test(form.sku.trim())) errors.sku = 'Use letters, numbers, dots, dashes or underscores.';
        if (!form.category) errors.category = 'Choose a category.';
        if (this.images.length === 0) errors.images = 'Add at least one image.';

        if (this.hasVariants) {
          if (this.variants.some(variant => !variant.name.trim() || !(parseFloat(variant.price) > 0) || !(parseInt(variant.stock, 10) >= 0))) {
            errors.variants = 'Every variant needs a name, price and stock.';
          }
        } else if (!(parseInt(form.stock, 10) >= 0)) {
          errors.stock = 'Enter 0 or more.';
        }
      }

      this.errors = errors;
      return Object.keys(errors).length === 0;
    },

    // Errors only appear after a save attempt, then clear as each field gets fixed.
    revalidate() {
      if (this.attemptedStatus) this.validate(this.attemptedStatus);
    },

    focusFirstError() {
      this.$nextTick(() => {
        const field = this.$root.querySelector('.is-invalid');
        if (!field) return;
        field.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const input = field.matches('input, select, textarea') ? field : field.querySelector('input');
        if (input) input.focus({ preventScroll: true });
      });
    },

    async save(status) {
      if (this.isSaving) return;
      this.attemptedStatus = status;
      if (!this.validate(status)) {
        this.focusFirstError();
        return;
      }

      this.isSaving = true;
      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 500));

      const cover = this.images[0];
      if (cover) cover.keep = true;
      APEX_DATA.topProducts.unshift({
        name: this.form.name.trim(),
        category: this.form.category || 'Uncategorized',
        image: cover ? cover.url : '',
        price: parseFloat(this.form.price) || 0,
        sales: 0,
        revenue: '$0',
        stock: this.hasVariants ? this.variantStock : (parseInt(this.form.stock, 10) || 0),
        status
      });

      if (window.completeTopProgress) window.completeTopProgress();
      if (window.showToast) {
        window.showToast({
          title: status === 'Draft' ? 'Draft Saved' : 'Product Published',
          message: `"${this.form.name.trim()}" is now in your catalog.`,
          type: 'success'
        });
      }
      window.ApexSPA.navigate('products.html');
    }
  }));

  // ==========================================================================
  // 5. Component: AJAX Customers Directory (`customers.html`)
  // ==========================================================================
  Alpine.data('ajaxCustomers', () => ({
    customers: [
      { id: 1, name: 'Sophia Martinez', email: 'sophia.m@example.com', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', location: 'New York, US', orders: 18, spent: 2840.00, tier: 'VIP Gold', joined: 'Jan 14, 2024' },
      { id: 2, name: 'David Chen', email: 'david.chen@example.com', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', location: 'Toronto, CA', orders: 9, spent: 1290.50, tier: 'VIP Silver', joined: 'Mar 02, 2025' },
      { id: 3, name: 'Emma Watson', email: 'emma.watson@example.com', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80', location: 'London, UK', orders: 5, spent: 640.00, tier: 'Regular', joined: 'Jul 19, 2025' },
      { id: 4, name: 'Marcus Aurelius', email: 'marcus.a@example.com', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', location: 'Rome, IT', orders: 3, spent: 380.00, tier: 'Regular', joined: 'Aug 22, 2026' },
      { id: 5, name: 'Liam Neeson', email: 'liam.n@example.com', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80', location: 'Sydney, AU', orders: 1, spent: 42.00, tier: 'New', joined: 'Oct 29, 2026' }
    ],
    search: '',
    tierFilter: 'all',
    isLoading: false,
    modalOpen: false,

    get filteredCustomers() {
      return this.customers.filter(c => {
        const matchesSearch = !this.search ||
          c.name.toLowerCase().includes(this.search.toLowerCase()) ||
          c.email.toLowerCase().includes(this.search.toLowerCase());

        const matchesTier = this.tierFilter === 'all' ||
          c.tier.toLowerCase().includes(this.tierFilter.toLowerCase());

        return matchesSearch && matchesTier;
      });
    }
  }));

  // ==========================================================================
  // 6. Component: AJAX Inventory Management (`inventory.html`)
  // ==========================================================================
  Alpine.data('ajaxInventory', () => ({
    search: '',
    statusFilter: 'all',
    isAdjusting: false,
    inventory: [
      { id: 'SKU-8921', name: 'MacBook Pro 16" M3 Max', category: 'Laptops', stock: 14, minStock: 10, unitCost: '$2,850', price: '$3,499', status: 'In Stock', warehouse: 'US-East (NJ)' },
      { id: 'SKU-8922', name: 'Sony WH-1000XM5 ANC', category: 'Audio', stock: 4, minStock: 15, unitCost: '$260', price: '$398', status: 'Low Stock', warehouse: 'US-West (CA)' },
      { id: 'SKU-8923', name: 'Apple Watch Ultra 2 GPS', category: 'Wearables', stock: 22, minStock: 8, unitCost: '$580', price: '$799', status: 'In Stock', warehouse: 'EU-Central (FRA)' },
      { id: 'SKU-8924', name: 'iPad Pro 13" M4 OLED', category: 'Tablets', stock: 0, minStock: 12, unitCost: '$950', price: '$1,299', status: 'Out of Stock', warehouse: 'US-East (NJ)' },
      { id: 'SKU-8925', name: 'AirPods Max USB-C 2026', category: 'Audio', stock: 9, minStock: 10, unitCost: '$390', price: '$549', status: 'Low Stock', warehouse: 'AP-East (TYO)' },
      { id: 'SKU-8926', name: 'Samsung Galaxy S24 Ultra', category: 'Smartphones', stock: 35, minStock: 15, unitCost: '$890', price: '$1,199', status: 'In Stock', warehouse: 'US-West (CA)' }
    ],

    get filteredInventory() {
      return this.inventory.filter(item => {
        const matchesSearch = !this.search || 
          item.name.toLowerCase().includes(this.search.toLowerCase()) ||
          item.id.toLowerCase().includes(this.search.toLowerCase());

        let matchesStatus = true;
        if (this.statusFilter === 'in_stock') matchesStatus = item.stock > 10;
        else if (this.statusFilter === 'low') matchesStatus = item.stock > 0 && item.stock <= 10;
        else if (this.statusFilter === 'out_of_stock') matchesStatus = item.stock === 0;

        return matchesSearch && matchesStatus;
      });
    },

    async adjustStockAJAX(itemId, amount) {
      const item = this.inventory.find(i => i.id === itemId);
      if (!item) return;

      const newStock = Math.max(0, item.stock + amount);
      if (newStock === item.stock) return;

      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 200));

      item.stock = newStock;
      if (item.stock === 0) item.status = 'Out of Stock';
      else if (item.stock <= item.minStock) item.status = 'Low Stock';
      else item.status = 'In Stock';

      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Stock Updated',
          message: `${item.name} stock level: ${item.stock} units`,
          type: 'success'
        });
      }
    }
  }));

  // ==========================================================================
  // 7. Component: AJAX Discounts & Coupons (`discounts.html`)
  // ==========================================================================
  Alpine.data('ajaxDiscounts', () => ({
    search: '',
    statusFilter: 'all',
    modalOpen: false,
    isSubmitting: false,
    newCoupon: { code: '', discount: 15, type: 'Percentage', minOrder: 50, expires: '2026-12-31' },
    coupons: [
      { id: 1, code: 'FLASH20', discount: '20% OFF', type: 'Percentage', minSpend: '$75.00', used: 418, limit: 1000, expires: 'Nov 15, 2026', active: true },
      { id: 2, code: 'WELCOME10', discount: '$10.00 OFF', type: 'Fixed Amount', minSpend: '$30.00', used: 1240, limit: 5000, expires: 'Dec 31, 2026', active: true },
      { id: 3, code: 'FREESHIP', discount: 'Free Shipping', type: 'Shipping', minSpend: '$50.00', used: 890, limit: 2000, expires: 'Dec 01, 2026', active: true },
      { id: 4, code: 'BLACKFRIDAY', discount: '35% OFF', type: 'Percentage', minSpend: '$120.00', used: 3100, limit: 3000, expires: 'Oct 30, 2026', active: false }
    ],

    get filteredCoupons() {
      return this.coupons.filter(c => {
        const matchesSearch = !this.search || c.code.toLowerCase().includes(this.search.toLowerCase());
        const matchesStatus = this.statusFilter === 'all' || 
          (this.statusFilter === 'active' && c.active) || 
          (this.statusFilter === 'expired' && !c.active);
        return matchesSearch && matchesStatus;
      });
    },

    async toggleCouponAJAX(couponId) {
      const c = this.coupons.find(x => x.id === couponId);
      if (!c) return;

      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 250));
      c.active = !c.active;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Coupon Updated',
          message: `Coupon ${c.code} is now ${c.active ? 'ACTIVE' : 'PAUSED'}`,
          type: c.active ? 'success' : 'warning'
        });
      }
    },

    async createCouponAJAX() {
      this.isSubmitting = true;
      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 450));

      this.coupons.unshift({
        id: Date.now(),
        code: this.newCoupon.code.toUpperCase() || 'PROMO15',
        discount: `${this.newCoupon.discount}% OFF`,
        type: this.newCoupon.type,
        minSpend: `$${this.newCoupon.minOrder}.00`,
        used: 0,
        limit: 1000,
        expires: this.newCoupon.expires || 'Dec 31, 2026',
        active: true
      });

      this.isSubmitting = false;
      this.modalOpen = false;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Campaign Created',
          message: `Coupon ${this.newCoupon.code.toUpperCase()} is live now!`,
          type: 'success'
        });
      }

      this.newCoupon = { code: '', discount: 15, type: 'Percentage', minOrder: 50, expires: '2026-12-31' };
      if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
    }
  }));

  // ==========================================================================
  // 8. Component: AJAX Customer Reviews (`reviews.html`)
  // ==========================================================================
  Alpine.data('ajaxReviews', () => ({
    search: '',
    ratingFilter: 'all',
    replyModalOpen: false,
    selectedReview: null,
    replyText: '',
    isReplying: false,
    reviews: [
      { id: 1, author: 'Liam Neeson', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80', rating: 5, date: '2 hours ago', product: 'MacBook Pro 16" M3 Max', title: 'Absolute powerhouse machine!', comment: 'The M3 Max chip renders 8K video in Final Cut like butter. Battery life easily lasts 15+ hours. Exceptional service and fast delivery!', verified: true, replied: false },
      { id: 2, author: 'Emma Watson', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80', rating: 5, date: '1 day ago', product: 'Sony WH-1000XM5 ANC', title: 'Noise cancellation is supernatural', comment: 'I fly transatlantic regularly, and these headphones create utter silence on Boeing 777 flights. Extremely comfortable for long hours.', verified: true, replied: true },
      { id: 3, author: 'Marcus Aurelius', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80', rating: 4, date: '3 days ago', product: 'Apple Watch Ultra 2 GPS', title: 'Great watch, rugged and clear', comment: 'The screen brightness in direct desert sunlight is unbeatable. Wish battery lasted 5 days instead of 3, but overall top quality.', verified: true, replied: false },
      { id: 4, author: 'David Chen', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80', rating: 3, date: '1 week ago', product: 'iPad Pro 13" M4 OLED', title: 'Brilliant display, slight shipping delay', comment: 'The tandem OLED is breathtaking, but shipping took 6 business days instead of 2. Customer support was helpful though.', verified: true, replied: true }
    ],

    get filteredReviews() {
      return this.reviews.filter(r => {
        const matchesSearch = !this.search || 
          r.author.toLowerCase().includes(this.search.toLowerCase()) ||
          r.comment.toLowerCase().includes(this.search.toLowerCase()) ||
          r.product.toLowerCase().includes(this.search.toLowerCase());

        const matchesRating = this.ratingFilter === 'all' || r.rating === parseInt(this.ratingFilter);
        return matchesSearch && matchesRating;
      });
    },

    openReplyModal(review) {
      this.selectedReview = review;
      this.replyText = '';
      this.replyModalOpen = true;
    },

    async submitReplyAJAX() {
      if (!this.selectedReview) return;
      this.isReplying = true;
      if (window.startTopProgress) window.startTopProgress();

      await new Promise(r => setTimeout(r, 400));
      this.selectedReview.replied = true;
      this.isReplying = false;
      this.replyModalOpen = false;

      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Reply Sent',
          message: `Official store reply published for ${this.selectedReview.author}`,
          type: 'success'
        });
      }
    }
  }));

  // ==========================================================================
  // 9. Component: AJAX Transactions & Settlements (`transactions.html`)
  // ==========================================================================
  Alpine.data('ajaxTransactions', () => ({
    search: '',
    statusFilter: 'all',
    gatewayFilter: 'all',
    isExporting: false,
    transactions: [
      { id: 'TXN-98412', orderId: '#ORD-9821', customer: 'Sophia Martinez', gateway: 'Stripe', amount: 3499.00, fee: 98.42, net: 3400.58, status: 'Completed', date: 'Oct 31, 2026 14:22' },
      { id: 'TXN-98411', orderId: '#ORD-9820', customer: 'David Chen', gateway: 'PayPal', amount: 398.00, fee: 12.14, net: 385.86, status: 'Pending', date: 'Oct 31, 2026 13:58' },
      { id: 'TXN-98410', orderId: '#ORD-9819', customer: 'Emma Watson', gateway: 'Apple Pay', amount: 799.00, fee: 19.98, net: 779.02, status: 'Completed', date: 'Oct 31, 2026 11:30' },
      { id: 'TXN-98409', orderId: '#ORD-9818', customer: 'Marcus Aurelius', gateway: 'Stripe', amount: 1299.00, fee: 36.37, net: 1262.63, status: 'Completed', date: 'Oct 30, 2026 18:05' },
      { id: 'TXN-98408', orderId: '#ORD-9815', customer: 'Liam Neeson', gateway: 'PayPal', amount: 549.00, fee: 15.37, net: 533.63, status: 'Refunded', date: 'Oct 30, 2026 09:12' }
    ],

    get filteredTransactions() {
      return this.transactions.filter(t => {
        const matchesSearch = !this.search || 
          t.id.toLowerCase().includes(this.search.toLowerCase()) ||
          t.orderId.toLowerCase().includes(this.search.toLowerCase()) ||
          t.customer.toLowerCase().includes(this.search.toLowerCase());

        const matchesStatus = this.statusFilter === 'all' || t.status.toLowerCase() === this.statusFilter.toLowerCase();
        const matchesGateway = this.gatewayFilter === 'all' || t.gateway.toLowerCase() === this.gatewayFilter.toLowerCase();

        return matchesSearch && matchesStatus && matchesGateway;
      });
    },

    async exportCsvAJAX() {
      this.isExporting = true;
      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 600));

      this.isExporting = false;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Export Ready',
          message: 'Transactions ledger exported to CSV successfully.',
          type: 'success'
        });
      }
    }
  }));

  // ==========================================================================
  // 10. Component: Integrations & Webhooks (`integrations.html`)
  // ==========================================================================
  Alpine.data('ajaxIntegrations', () => ({
    search: '',
    activeTab: 'all', // 'all', 'mfs', 'courier'
    testingWebhook: false,
    integrations: [
      { id: 'bkash', name: 'bKash Merchant Checkout', type: 'mfs', category: 'Mobile Banking & MFS', description: 'Tokenized checkout, automated payment webhook, instant refund & 1.5% merchant rate.', icon: 'smartphone', connected: true, loading: false },
      { id: 'nagad', name: 'Nagad Direct Gateway', type: 'mfs', category: 'Mobile Financial Service', description: 'Direct API integration with OTP verification, dynamic QR code and instant cash-in callback.', icon: 'wallet', connected: true, loading: false },
      { id: 'rocket', name: 'Rocket (DBBL MFS)', type: 'mfs', category: 'Mobile Banking & Remittance', description: 'Dutch-Bangla Bank 16-digit account biller payment, corporate salary & merchant collection.', icon: 'landmark', connected: true, loading: false },
      { id: 'pathao', name: 'Pathao Courier API', type: 'courier', category: 'Logistics & Doorstep Delivery', description: 'Instant parcel consignment booking, live motorcycle tracking, 24-hr COD remittance.', icon: 'truck', connected: true, loading: false },
      { id: 'steadfast', name: 'Steadfast Courier', type: 'courier', category: 'Express Parcel Delivery', description: 'Nationwide 64-district parcel tracking, 0% COD charge promotion & auto parcel creation.', icon: 'package', connected: true, loading: false },
      { id: 'redx', name: 'REDX Delivery Hub', type: 'courier', category: 'E-Commerce Logistics', description: 'End-to-end doorstep pickup, automated OTP delivery confirmation & express reverse logistics.', icon: 'navigation', connected: true, loading: false },
      { id: 'sslcommerz', name: 'SSLCOMMERZ Gateway', type: 'mfs', category: 'Payment Aggregator', description: 'Bangladesh #1 aggregator: VISA, Mastercard, Amex, 30+ internet banks & EMI facilities.', icon: 'shield-check', connected: true, loading: false },
      { id: 'upay', name: 'Upay (UCB MFS)', type: 'mfs', category: 'Digital Mobile Wallet', description: 'Lowest cash-out charge, utility bill payment integration and multi-tier POS settlement.', icon: 'qr-code', connected: true, loading: false }
    ],

    init() {
      const urlParams = new URLSearchParams(window.location.search);
      const tabParam = urlParams.get('tab');
      if (tabParam === 'mfs' || tabParam === 'courier') {
        this.activeTab = tabParam;
      } else if (window.location.hash === '#mfs') {
        this.activeTab = 'mfs';
      } else if (window.location.hash === '#courier') {
        this.activeTab = 'courier';
      }

      if (window.lucide) setTimeout(() => window.lucide.createIcons(), 60);
      this.$watch('search', () => {
        if (window.lucide) setTimeout(() => window.lucide.createIcons(), 60);
      });
      this.$watch('activeTab', () => {
        if (window.lucide) setTimeout(() => window.lucide.createIcons(), 60);
      });
    },

    setTab(tab) {
      this.activeTab = tab;
      try {
        const url = new URL(window.location);
        url.searchParams.set('tab', tab);
        window.history.pushState({}, '', url);
      } catch (e) {}
      if (window.lucide) setTimeout(() => window.lucide.createIcons(), 60);
    },

    get allCount() {
      return this.integrations.length;
    },

    get mfsCount() {
      return this.integrations.filter(i => i.type === 'mfs').length;
    },

    get courierCount() {
      return this.integrations.filter(i => i.type === 'courier').length;
    },

    get filteredIntegrations() {
      return this.integrations.filter(i => {
        const matchesTab = this.activeTab === 'all' || i.type === this.activeTab;
        const matchesSearch = !this.search || 
          i.name.toLowerCase().includes(this.search.toLowerCase()) ||
          i.category.toLowerCase().includes(this.search.toLowerCase());
        return matchesTab && matchesSearch;
      });
    },

    async configureApp(app) {
      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 400));
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: app.name,
          message: 'API configuration verified & background sync is active.',
          type: 'success'
        });
      }
    },

    async toggleIntegration(appId) {
      const app = this.integrations.find(i => i.id === appId);
      if (!app) return;

      app.loading = true;
      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 450));

      app.connected = !app.connected;
      app.loading = false;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: app.connected ? 'App Connected' : 'App Disconnected',
          message: `${app.name} has been ${app.connected ? 'linked and verified' : 'deactivated'}`,
          type: app.connected ? 'success' : 'info'
        });
      }
    },

    async testWebhookAJAX() {
      this.testingWebhook = true;
      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 500));
      this.testingWebhook = false;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Webhook Ping 200 OK',
          message: 'Endpoint replied in 42ms with payload signature verified.',
          type: 'success'
        });
      }
    }
  }));

  // ==========================================================================
  // 11. Component: AJAX Analytics & Funnel (`analytics.html`)
  // ==========================================================================
  Alpine.data('ajaxAnalytics', () => ({
    dateRange: '30d',
    isLoading: false,
    metrics: {
      sessions: '184,920',
      avgOrderValue: '$89.87',
      bounceRate: '28.4%',
      conversionRate: '3.82%'
    },
    funnel: {
      visitors: '184,920',
      productViews: '98,420 (53.2%)',
      cartAdds: '28,140 (15.2%)',
      checkouts: '12,980 (7.0%)',
      purchased: '7,064 (3.82%)'
    },

    async setRange(range) {
      this.dateRange = range;
      this.isLoading = true;
      if (window.startTopProgress) window.startTopProgress();

      await new Promise(r => setTimeout(r, 300));

      if (range === '7d') {
        this.metrics = { sessions: '42,100', avgOrderValue: '$94.10', bounceRate: '26.1%', conversionRate: '4.02%' };
      } else if (range === '30d') {
        this.metrics = { sessions: '184,920', avgOrderValue: '$89.87', bounceRate: '28.4%', conversionRate: '3.82%' };
      } else if (range === '90d') {
        this.metrics = { sessions: '542,800', avgOrderValue: '$87.40', bounceRate: '29.8%', conversionRate: '3.65%' };
      }

      this.isLoading = false;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Analytics Refreshed',
          message: `Funnel and telemetry loaded for ${range.toUpperCase()}`,
          type: 'info'
        });
      }
    }
  }));

  // ==========================================================================
  // 12. Component: AJAX Support Desk & FAQ (`support.html`)
  // ==========================================================================
  Alpine.data('ajaxSupport', () => ({
    search: '',
    openFaq: 0,
    ticketModalOpen: false,
    isSubmitting: false,
    newTicket: { subject: '', department: 'Billing', message: '' },

    faqs: [
      { question: 'How do I synchronize inventory across multiple warehouses?', answer: 'ApexStore supports automated multi-location inventory sync. Navigate to Inventory > Manage Warehouses, assign priority tiers, and enable automated replenishment webhooks.' },
      { question: 'How are payment refunds and gateway chargebacks handled?', answer: 'Refunds initiated through the Orders or Transactions view are instantly posted to Stripe/PayPal via synchronous API endpoints, with customer receipts dispatched automatically.' },
      { question: 'Can I create customized roles and permissions for my staff?', answer: 'Yes! In Store Settings > Team & Permissions, you can create granular role access (Store Manager, Warehouse Clerk, Finance Auditor) with specific view and edit privileges.' },
      { question: 'What is the webhook response format and retry policy?', answer: 'All webhooks dispatch HMAC-SHA256 signed JSON payloads. In case of destination server downtime, our queuing broker performs exponential backoff retries for up to 72 hours.' }
    ],

    toggleFaq(i) {
      this.openFaq = this.openFaq === i ? null : i;
    },

    async submitTicketAJAX() {
      this.isSubmitting = true;
      if (window.startTopProgress) window.startTopProgress();
      await new Promise(r => setTimeout(r, 500));

      this.isSubmitting = false;
      this.ticketModalOpen = false;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Support Ticket #TK-4829 Logged',
          message: 'An engineer will review your issue within 1 business hour.',
          type: 'success'
        });
      }

      this.newTicket = { subject: '', department: 'Billing', message: '' };
    }
  }));

  // ==========================================================================
  // 13. Component: Settings Tabs & AJAX Save (`settings.html`)
  // ==========================================================================
  Alpine.data('settingsPanel', () => ({
    activeTab: window.location.hash ? window.location.hash.replace('#', '') : 'general',
    isSaving: false,

    setTab(tab) {
      this.activeTab = tab;
      history.replaceState(null, null, '#' + tab);
      if (window.lucide) setTimeout(() => window.lucide.createIcons(), 50);
    },

    async saveSettingsAJAX(tabName) {
      this.isSaving = true;
      if (window.startTopProgress) window.startTopProgress();

      await new Promise(r => setTimeout(r, 450));

      this.isSaving = false;
      if (window.completeTopProgress) window.completeTopProgress();

      if (window.showToast) {
        window.showToast({
          title: 'Settings Saved',
          message: `${tabName} preferences updated on server successfully!`,
          type: 'success'
        });
      }
    }
  }));

  // FAQ Accordion helper component
  Alpine.data('faqAccordion', () => ({
    openIndex: 0,
    toggle(i) {
      this.openIndex = this.openIndex === i ? null : i;
    }
  }));
});
