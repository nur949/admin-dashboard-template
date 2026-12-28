# ApexStore - Ultra-Modern Animated E-Commerce Admin Template

A complete, responsive, animated, and dynamic E-Commerce Admin Dashboard Template built purely with clean **HTML5**, **CSS3**, **Vanilla JavaScript**, and **Alpine.js**.

---

## 🚀 Key Highlights & Features

### 1. 📂 Complete Multi-Page Suite (All 12 Sidebar Menu Items have Dedicated Pages!):
- 📊 **[index.html](file:///d:/my%20project/admin%20template/index.html)**: Main Overview Dashboard (KPI cards, Chart.js revenue area chart, category doughnut chart, top products, recent orders with AJAX fulfill).
- 🛒 **[orders.html](file:///d:/my%20project/admin%20template/orders.html)**: Full Orders Management (live search, status filters, order detail drawer, invoice generator, bulk actions).
- 📦 **[products.html](file:///d:/my%20project/admin%20template/products.html)**: Product Catalog (card grid, stock alerts, SKU tags, live search, "+ Add Product" modal with AJAX submit).
- 👥 **[customers.html](file:///d:/my%20project/admin%20template/customers.html)**: Customer Directory (VIP tiers, customer spend metrics, location tags, live filter).
- 📈 **[analytics.html](file:///d:/my%20project/admin%20template/analytics.html)**: Store Intelligence (conversion funnel stages, traffic acquisition channels, device usage, regional breakdown).
- 🗄️ **[inventory.html](file:///d:/my%20project/admin%20template/inventory.html)**: Warehouse Inventory (low stock alerts, warehouse locations, live +/- AJAX stock adjustments).
- 🏷️ **[discounts.html](file:///d:/my%20project/admin%20template/discounts.html)**: Promotions & Coupons (active campaigns, click-to-copy code pills, usage limit progress bars, coupon generator modal).
- ⭐ **[reviews.html](file:///d:/my%20project/admin%20template/reviews.html)**: Customer Feedback (rating distribution, verified buyer reviews, public reply action).
- 💳 **[transactions.html](file:///d:/my%20project/admin%20template/transactions.html)**: Gateways & Payouts (Stripe, PayPal, Apple Pay breakdown, gross/fee/net calculation, instant payout trigger).
- ⚙️ **[settings.html](file:///d:/my%20project/admin%20template/settings.html)**: Store Configuration (5 functional tabs: General, Payments, Shipping, Notifications, Security).
- 🧩 **[integrations.html](file:///d:/my%20project/admin%20template/integrations.html)**: Apps & Connectors (Stripe, Shopify, Google Analytics 4, Mailchimp, Slack with interactive Connect/Disconnect buttons).
- ❓ **[support.html](file:///d:/my%20project/admin%20template/support.html)**: Help & Knowledge Desk (searchable hero, contact cards, interactive accordion FAQ, ticket modal).

---

### 2. ⚡ Clean, Uncluttered Sidebar Toggle:
- **Header Toggle Button (☰)**: Simply click the hamburger menu icon in the top header to expand or collapse the sidebar on desktop, or open/close the mobile drawer.
- **Brand Logo Click**: When collapsed, clicking the brand logo icon (⚡) will also expand the sidebar.
- **Keyboard Shortcut**: Press <kbd>Ctrl</kbd> + <kbd>B</kbd> (or <kbd>Cmd</kbd> + <kbd>B</kbd>) from anywhere.
- **No Redundant Buttons**: No extra floating border buttons or bottom arrows cluttering the sidebar.

---

### 3. 💧 UI Micro-Interactions, Click & Loading Effects:
- 💧 **Water Drop Liquid Click Effect**: Clicking anywhere triggers a fluid water droplet ripple wave (`.water-drop-wave`) followed by delayed concentric liquid ripples and tiny droplet splash beads (`.water-droplet-bead`).
- 🔍 **Direct Inline Header Search**: No popup modals! Type directly into the header search bar to live-filter store items or press <kbd>Ctrl</kbd> + <kbd>K</kbd> to focus the search field instantly.
- ⚡ **Top Loading Progress Bar (NProgress / Vercel style)**: A gradient progress line at the very top of the screen that animates on page loads, link clicks, and action dispatches.
- 💫 **Elegant Page Preloader**: Glowing brand icon and radial spinner that dissolves smoothly on entry.
- 🎯 **Tactile Spring Bounce**: Buttons depress with a realistic spring bounce (`scale(0.94)`) on click.
- 💡 **Interactive Card Spotlight**: Radial gradient light dynamically tracks mouse movement inside stat cards and product cards.
- 📐 **Interactive 3D Tilt**: Cards subtly tilt in 3D perspective (`rotateX`, `rotateY`) on hover.
- 🖱️ **Natural OS Cursor**: Standard cursor pointer is preserved without laggy follower dots.

---

### 4. 🌓 Dynamic 3-Way Theme Switcher (Dark / Light / System):
- ☀️ **Light**: Clean, crisp typography, soft borders, and delicate shadows.
- 🌙 **Dark**: Rich slate/zinc surfaces, glowing accents, and high-contrast typography.
- 💻 **System**: Automatically matches operating system preference (`prefers-color-scheme`) in real-time.
- Persisted in `localStorage` with zero flicker on page refresh.

---

### 5. ⚡ Reactive Alpine.js Store & Simulated AJAX Engine:
- **Zero Build Tools Required**: Alpine.js v3 via CDN runs directly in browser.
- Works flawlessly both under `http://localhost` and directly via `file:///` protocol.
- Asynchronous data operations simulate realistic network latency (200-500ms) with animated top progress bar.

---

## 🚀 How to Run

Just double-click `index.html` to open directly in any browser, or run a local dev server:

```powershell
# Using Python
python -m http.server 3000
```
Open `http://localhost:3000` in your web browser.
