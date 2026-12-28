/**
 * ApexStore - Mock E-Commerce Datasets & Utilities
 */

const APEX_DATA = {
  stats: {
    revenue: 48920,
    orders: 1428,
    customers: 3890,
    conversionRate: 3.42
  },

  orders: [
    {
      id: "ORD-9482",
      customer: {
        name: "Sophia Martinez",
        email: "sophia.m@example.com",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
      },
      productName: "Ultra Wireless Pro Headphones",
      date: "Oct 31, 2026",
      amount: 289.00,
      paymentStatus: "Paid",
      fulfillment: "Completed",
      paymentMethod: "Credit Card"
    },
    {
      id: "ORD-9481",
      customer: {
        name: "David Chen",
        email: "david.chen@example.com",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
      },
      productName: "Ergonomic Mechanical Keyboard",
      date: "Oct 31, 2026",
      amount: 145.50,
      paymentStatus: "Paid",
      fulfillment: "Processing",
      paymentMethod: "PayPal"
    },
    {
      id: "ORD-9480",
      customer: {
        name: "Emma Watson",
        email: "emma.watson@example.com",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80"
      },
      productName: "Leather Minimalist Backpack",
      date: "Oct 30, 2026",
      amount: 119.99,
      paymentStatus: "Pending",
      fulfillment: "Pending",
      paymentMethod: "Apple Pay"
    },
    {
      id: "ORD-9479",
      customer: {
        name: "Marcus Aurelius",
        email: "marcus.a@example.com",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
      },
      productName: "Smart Fitness Tracker 4",
      date: "Oct 30, 2026",
      amount: 89.00,
      paymentStatus: "Paid",
      fulfillment: "Completed",
      paymentMethod: "Credit Card"
    },
    {
      id: "ORD-9478",
      customer: {
        name: "Zoe Kravitz",
        email: "zoe.k@example.com",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
      },
      productName: "Titanium Polarized Sunglasses",
      date: "Oct 29, 2026",
      amount: 165.00,
      paymentStatus: "Failed",
      fulfillment: "Cancelled",
      paymentMethod: "Credit Card"
    },
    {
      id: "ORD-9477",
      customer: {
        name: "Liam Neeson",
        email: "liam.n@example.com",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"
      },
      productName: "Ceramic Minimal Coffee Dripper",
      date: "Oct 29, 2026",
      amount: 42.00,
      paymentStatus: "Paid",
      fulfillment: "Completed",
      paymentMethod: "Google Pay"
    }
  ],

  topProducts: [
    {
      name: "Ultra Wireless Pro Headphones",
      category: "Electronics",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
      price: 289.00,
      sales: 482,
      revenue: "$139,298",
      stock: 45
    },
    {
      name: "Ergonomic Mechanical Keyboard",
      category: "Accessories",
      image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
      price: 145.50,
      sales: 391,
      revenue: "$56,889",
      stock: 18
    },
    {
      name: "Smart Fitness Watch Gen 4",
      category: "Wearables",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
      price: 199.00,
      sales: 312,
      revenue: "$62,088",
      stock: 62
    },
    {
      name: "Leather Minimalist Backpack",
      category: "Fashion",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
      price: 119.99,
      sales: 245,
      revenue: "$29,397",
      stock: 12
    }
  ],

  notifications: [
    {
      id: 1,
      type: "order",
      title: "New order received!",
      message: "Order #ORD-9482 from Sophia Martinez ($289.00)",
      time: "2 minutes ago",
      unread: true,
      iconClass: "primary",
      icon: "shopping-bag"
    },
    {
      id: 2,
      type: "stock",
      title: "Low stock alert",
      message: "Leather Minimalist Backpack has only 12 items left.",
      time: "45 minutes ago",
      unread: true,
      iconClass: "warning",
      icon: "alert-triangle"
    },
    {
      id: 3,
      type: "review",
      title: "5-star Review submitted",
      message: "Emma Watson reviewed 'Ergonomic Mechanical Keyboard'",
      time: "2 hours ago",
      unread: true,
      iconClass: "success",
      icon: "star"
    },
    {
      id: 4,
      type: "system",
      title: "Backup completed",
      message: "Store automated database snapshot created successfully.",
      time: "5 hours ago",
      unread: false,
      iconClass: "info",
      icon: "shield-check"
    }
  ]
};
