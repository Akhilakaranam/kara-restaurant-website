"use strict";

/* =========================================================
   KARA RESTAURANT WEBSITE
   Complete frontend application
   Requires: index.html, config.js, menu.js, style.css
   Supabase JS v2 must load before this file.
========================================================= */

const $ = selector => document.querySelector(selector);

const CART_KEY = "kara_cart_v1";
const LOCAL_ORDERS_KEY = "kara_orders_v1";
const LOCAL_REVIEWS_KEY = "kara_reviews_v1";

const ORDER_STATUSES = [
  "Received",
  "Preparing",
  "Ready",
  "Out for delivery",
  "Delivered",
  "Received by customer"
];

const CONFIG = window.KARA_CONFIG || {};

let cart = readStorage(CART_KEY, []);
let selectedCategory = KARA_CATEGORIES?.[0]?.id || "seafood";
let menuSearchTerm = "";
let selectedDish = null;
let dishQuantity = 1;
let supabaseClient = null;

/* -------------------- STORAGE -------------------- */

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getLocalOrders() {
  return readStorage(LOCAL_ORDERS_KEY, []);
}

function getLocalReviews() {
  return readStorage(LOCAL_REVIEWS_KEY, []);
}

/* -------------------- SUPABASE CONNECTION -------------------- */

function initializeSupabase() {
  if (CONFIG.demoMode) {
    console.info("KARA is in demo mode. Orders and reviews stay in this browser.");
    return;
  }

  const url = CONFIG.supabaseUrl || "";
  const key = CONFIG.supabaseKey || CONFIG.supabaseAnonKey || "";

  if (
    window.supabase &&
    typeof window.supabase.createClient === "function" &&
    url.startsWith("https://") &&
    key.length > 20 &&
    !key.includes("PASTE_")
  ) {
    try {
      supabaseClient = window.supabase.createClient(url, key);
      console.info("KARA: Supabase connected.");
    } catch (error) {
      console.error("KARA Supabase initialization error:", error);
      supabaseClient = null;
    }
  } else {
    console.warn(
      "KARA: Supabase is not configured. Check config.js and its publishable key."
    );
  }
}

initializeSupabase();

function databaseRequired() {
  if (!supabaseClient) {
    showToast("Database connection unavailable. Check config.js.");
    return false;
  }
  return true;
}

/* -------------------- GENERAL HELPERS -------------------- */

function money(value) {
  return "₹" + Number(value || 0).toFixed(0);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) {
    console.log(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  window.setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function makeOrderNumber() {
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return "KARA-" + Date.now().toString().slice(-8) + random;
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function getCategory(id) {
  return (window.KARA_CATEGORIES || []).find(item => item.id === id);
}

function getDish(id) {
  return (window.KARA_DISHES || []).find(item => item.id === id);
}

/* -------------------- CART -------------------- */

function saveCart() {
  writeStorage(CART_KEY, cart);
  updateCartCount();
}

function updateCartCount() {
  const count = $("#cartCount");
  if (!count) return;

  count.textContent = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );
}

function cartTotal() {
  return cart.reduce((sum, item) => {
    const dish = getDish(item.dishId);
    return sum + (dish ? Number(dish.price) * Number(item.quantity) : 0);
  }, 0);
}

function addToCart(dishId, quantity = 1) {
  const dish = getDish(dishId);
  if (!dish) return;

  const amount = Math.max(1, Number(quantity) || 1);
  const existing = cart.find(item => item.dishId === dishId);

  if (existing) {
    existing.quantity += amount;
  } else {
    cart.push({ dishId, quantity: amount });
  }

  saveCart();
  showToast(dish.name + " added to your cart");
}

function renderCart() {
  const container = $("#cartContents");
  if (!container) return;

  cart = cart.filter(item => getDish(item.dishId));

  if (!cart.length) {
    container.innerHTML = `
      <div class="empty-state">
        Your cart is empty. Explore the menu and add your favourites.
      </div>
      <p><a class="button button-outline" href="#menu">Explore menu</a></p>
    `;
    saveCart();
    return;
  }

  container.innerHTML = cart.map(item => {
    const dish = getDish(item.dishId);

    return `
      <div class="cart-row">
        <div>
          <h3>${escapeHTML(dish.name)}</h3>
          <p>
            ${money(dish.price)} each ·
            ${money(dish.price * item.quantity)}
          </p>
        </div>

        <div class="cart-controls">
          <button type="button" data-action="minus" data-id="${escapeHTML(dish.id)}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="plus" data-id="${escapeHTML(dish.id)}">+</button>
          <button type="button" data-action="remove" data-id="${escapeHTML(dish.id)}">Remove</button>
        </div>
      </div>
    `;
  }).join("") + `
    <div class="cart-total">
      <span>Total</span>
      <strong>${money(cartTotal())}</strong>
    </div>
    <button class="button button-gold" id="goCheckout" type="button">
      Continue to checkout
    </button>
  `;

  container.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
      const item = cart.find(row => row.dishId === button.dataset.id);
      if (!item) return;

      const action = button.dataset.action;

      if (action === "plus") item.quantity++;
      if (action === "minus") item.quantity--;

      if (action === "remove" || item.quantity <= 0) {
        cart = cart.filter(row => row.dishId !== button.dataset.id);
      }

      saveCart();
      renderCart();
    });
  });

  $("#goCheckout")?.addEventListener("click", () => {
    if (cart.length) location.hash = "checkout";
  });
}

/* -------------------- NAVIGATION -------------------- */

function navigate(page) {
  const pageId = page + "Page";

  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === pageId);
  });

  document.querySelectorAll(".main-nav a").forEach(link => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === "#" + page
    );
  });

  $("#mainNav")?.classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (page === "cart") renderCart();
  if (page === "checkout") renderCheckoutSummary();
  if (page === "orders") renderOrders();
  if (page === "reviews") renderReviews();
}

function routeFromHash() {
  const [page, id] = location.hash.slice(1).split("/");

  if (page === "category") {
    const category = getCategory(id);
    if (!category) {
      location.hash = "home";
      return;
    }

    selectedCategory = category.id;
    navigate("menu");
    renderMenu();
    return;
  }

  if (page === "dish") {
    const dish = getDish(id);
    if (!dish) {
      location.hash = "menu";
      return;
    }

    selectedDish = dish;
    selectedCategory = dish.category;
    dishQuantity = 1;
    renderDishDetail();
    navigate("dish");
    return;
  }

  const hash = page || "home";

  const allowed = [
    "home",
    "menu",
    "dish",
    "cart",
    "checkout",
    "orders",
    "reviews",
    "confirmation"
  ];

  const route = allowed.includes(hash) ? hash : "home";
  navigate(route);
  if (route === "menu") renderMenu();
}

window.addEventListener("hashchange", routeFromHash);

/* -------------------- CATEGORIES -------------------- */

function renderCategoryButtons(containerId, selected = "") {
  const container = $("#" + containerId);
  if (!container) return;

  container.innerHTML = "";

  (window.KARA_CATEGORIES || []).forEach(category => {
    const button = document.createElement("button");

    button.type = "button";
    button.className =
      "category-pill" +
      (category.id === selected ? " selected" : "");

    button.textContent = category.name;

    button.addEventListener("click", () => {
      openCategory(category.id);
    });

    container.appendChild(button);
  });
}

function openCategory(id) {
  if (!getCategory(id)) return;

  selectedCategory = id;
  menuSearchTerm = "";
  const search = $("#menuSearch");
  if (search) search.value = "";

  const route = "#category/" + encodeURIComponent(id);

  if (location.hash === route) {
    renderMenu();
  } else {
    location.hash = route;
  }
}

function renderHomeCategories() {
  const container = $("#homeCategories");
  if (!container) return;

  container.innerHTML = "";

  (window.KARA_CATEGORIES || []).forEach(category => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "category-card";
    card.style.setProperty("--card-index", container.children.length);
    card.innerHTML = `
      <img src="${escapeHTML(category.image)}" alt="" loading="lazy">
      <span class="category-card-copy">
        <strong>${escapeHTML(category.name)}</strong>
        <small>${escapeHTML(category.description)}</small>
      </span>
      <span class="category-card-arrow" aria-hidden="true">↗</span>
    `;
    card.addEventListener("click", () => openCategory(category.id));
    container.appendChild(card);
  });
}

function renderHeroDish() {
  const container = $("#heroPopularDish");
  if (!container) return;

  const dish = getDish("chicken-dum-biryani");
  if (!dish) return;

  container.href = "#dish/" + encodeURIComponent(dish.id);
  container.setAttribute("aria-label", `View ${dish.name}, ${money(dish.price)}`);
  container.innerHTML = `
    <span class="hero-dish-frame">
      <img src="images/dishes/hero-chicken-biryani.png" alt="" loading="eager">
      <span class="hero-dish-stamp" aria-hidden="true">KARA'S SIGNATURE PICK</span>
      <span class="hero-dish-info">
        <span class="eyebrow">A CUSTOMER FAVOURITE</span>
        <strong>${escapeHTML(dish.name)}</strong>
        <span class="hero-dish-meta">
          <span class="price">${money(dish.price)}</span>
          <span>View dish ↗</span>
        </span>
      </span>
    </span>
  `;
}

/* -------------------- MENU -------------------- */

function renderMenu() {
  const category = getCategory(selectedCategory);
  const query = menuSearchTerm.trim().toLowerCase();
  const allDishes = window.KARA_DISHES || [];
  const dishes = query
    ? allDishes.filter(dish => {
        const categoryName = getCategory(dish.category)?.name || "";
        return [
          dish.name,
          dish.description,
          categoryName
        ].join(" ").toLowerCase().includes(query);
      })
    : allDishes.filter(dish => dish.category === selectedCategory);

  const eyebrow = $("#categoryEyebrow");
  const title = $("#categoryTitle");
  const count = $("#dishCount");
  const grid = $("#dishGrid");
  const clearSearch = $("#clearMenuSearch");

  if (!grid) return;

  renderCategoryButtons("menuCategories", query ? "" : selectedCategory);
  clearSearch?.classList.toggle("hidden", !query);

  if (eyebrow) {
    eyebrow.textContent = query
      ? "SEARCH THE MENU"
      : category ? category.name.toUpperCase() : "MENU";
  }

  if (title) {
    title.textContent = query
      ? "Search results"
      : category ? category.name : "Menu";
  }
  if (count) {
    count.textContent = query
      ? `${dishes.length} result${dishes.length === 1 ? "" : "s"}`
      : dishes.length + " dishes";
  }

  grid.innerHTML = "";

  if (!dishes.length) {
    grid.innerHTML = `
      <div class="empty-state">
        ${query
          ? "No dishes match your search. Try another name or browse the categories."
          : "Dishes for this category will be added soon."}
      </div>
    `;
    return;
  }

  dishes.forEach(dish => {
    const card = document.createElement("article");
    const dishCategory = getCategory(dish.category);
    card.className = "dish-card";

    card.style.setProperty("--card-index", grid.children.length);
    card.innerHTML = `
      <a class="dish-card-image" href="#dish/${encodeURIComponent(dish.id)}"
        aria-label="View ${escapeHTML(dish.name)} details">
        <img
          src="${escapeHTML(dish.image)}"
          alt="${escapeHTML(dish.name)}"
          loading="lazy"
          style="object-position: ${escapeHTML(dish.imagePosition || "center")};"
        >
      </a>

      <div class="dish-card-body">
        <span class="dish-category">
          ${escapeHTML(dishCategory?.name || "KARA")}
        </span>

        <a class="dish-name-link" href="#dish/${encodeURIComponent(dish.id)}">
          <h3>${escapeHTML(dish.name)}</h3>
        </a>
        <p>${escapeHTML(dish.description)}</p>

        <div class="dish-card-bottom">
          <span class="price">${money(dish.price)}</span>
          <button class="add-button" type="button"
            aria-label="Add ${escapeHTML(dish.name)} to cart">+</button>
        </div>
      </div>
    `;

    card.querySelector(".add-button")
      .addEventListener("click", () => addToCart(dish.id, 1));

    grid.appendChild(card);
  });
}

function setupMenuSearch() {
  const input = $("#menuSearch");
  const clearButton = $("#clearMenuSearch");
  if (!input || !clearButton) return;

  input.addEventListener("input", () => {
    menuSearchTerm = input.value;
    renderMenu();
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    menuSearchTerm = "";
    renderMenu();
    input.focus();
  });
}

/* -------------------- INDIVIDUAL DISH PAGE -------------------- */

function renderDishDetail() {
  if (!selectedDish) return;
  const category = getCategory(selectedDish.category);
  const detail = $("#dishDetail");

  if (!detail) return;

  detail.innerHTML = `
    <div class="dish-detail-layout">
      <div class="dish-detail-photo">
        <img
          src="${escapeHTML(selectedDish.image)}"
          alt="${escapeHTML(selectedDish.name)}"
          style="object-position: ${escapeHTML(selectedDish.imagePosition || "center")};"
        >
      </div>

      <div class="dish-detail-copy">
        <p class="eyebrow">
          ${escapeHTML(category?.name || "KARA")}
        </p>

        <h1>${escapeHTML(selectedDish.name)}</h1>
        <p>${escapeHTML(selectedDish.description)}</p>

        <div class="price">${money(selectedDish.price)}</div>

        <div class="quantity-row">
          <button id="dishMinus" type="button">−</button>
          <span id="dishQuantity">1</span>
          <button id="dishPlus" type="button">+</button>
        </div>

        <button class="button button-gold" id="detailAdd" type="button">
          Add to cart
        </button>
      </div>
    </div>
  `;

  $("#dishMinus").onclick = () => {
    dishQuantity = Math.max(1, dishQuantity - 1);
    $("#dishQuantity").textContent = dishQuantity;
  };

  $("#dishPlus").onclick = () => {
    dishQuantity++;
    $("#dishQuantity").textContent = dishQuantity;
  };

  $("#detailAdd").onclick = () => {
    addToCart(selectedDish.id, dishQuantity);
    location.hash = "cart";
  };
}

/* -------------------- CHECKOUT SUMMARY -------------------- */

function renderCheckoutSummary() {
  const summary = $("#checkoutSummary");
  if (!summary) return;

  if (!cart.length) {
    summary.innerHTML = `
      <p>Your cart is empty. Please add dishes before checkout.</p>
    `;
    return;
  }

  const items = cart.map(item => {
    const dish = getDish(item.dishId);
    if (!dish) return "";

    return `
      <div>
        ${escapeHTML(dish.name)} × ${item.quantity}
        — ${money(dish.price * item.quantity)}
      </div>
    `;
  }).join("");

  summary.innerHTML = `
    ${items}
    <hr>
    <strong>Food total: ${money(cartTotal())}</strong>
  `;
}

/* -------------------- CHECKOUT FORM -------------------- */

function getInPersonPaymentMethod(orderType) {
  const methods = {
    Pickup: { value: "Cash at pickup", label: "Cash at pickup" },
    Delivery: { value: "Cash on delivery", label: "Cash on delivery" },
    "Dine-in": { value: "Cash at restaurant", label: "Cash at restaurant" }
  };

  return methods[orderType] || null;
}

function setupCheckoutForm() {
  const formElement = $("#checkoutForm");
  if (!formElement) return;

  const orderType = formElement.elements.order_type;
  const paymentMethod = formElement.elements.payment_method;

  const updatePaymentMethod = () => {
    const option = getInPersonPaymentMethod(orderType?.value);

    paymentMethod.innerHTML = option
      ? `<option value="${escapeHTML(option.value)}">${escapeHTML(option.label)}</option>`
      : '<option value="">Choose an order type first</option>';
    paymentMethod.disabled = !option;
  };

  if (orderType) {
    orderType.addEventListener("change", event => {
      $("#addressField")?.classList.toggle(
        "hidden",
        event.target.value !== "Delivery"
      );
      updatePaymentMethod();
    });
  }

  updatePaymentMethod();
  formElement.addEventListener("submit", submitOrder);
}

async function submitOrder(event) {
  event.preventDefault();

  if (!cart.length) {
    showToast("Your cart is empty");
    location.hash = "menu";
    return;
  }

  const formElement = event.currentTarget;
  const form = new FormData(formElement);

  const customerName = String(form.get("customer_name") || "").trim();
  const phone = String(form.get("phone") || "").trim();
  const orderType = String(form.get("order_type") || "").trim();
  const paymentMethod = String(form.get("payment_method") || "").trim();
  const address = String(form.get("delivery_address") || "").trim();
  const expectedPaymentMethod = getInPersonPaymentMethod(orderType);

  if (!customerName || !phone || !orderType || !paymentMethod) {
    showToast("Please complete all required details");
    return;
  }

  if (!expectedPaymentMethod || paymentMethod !== expectedPaymentMethod.value) {
    showToast("Please select a valid payment method");
    return;
  }

  if (normalizePhone(phone).length < 10) {
    showToast("Please enter a valid phone number");
    return;
  }

  if (orderType === "Delivery" && !address) {
    showToast("Please enter your delivery address");
    return;
  }

  const items = cart.map(item => {
    const dish = getDish(item.dishId);

    return {
      dish_id: dish.id,
      dish_name: dish.name,
      unit_price: Number(dish.price),
      quantity: Number(item.quantity),
      line_total: Number(dish.price) * Number(item.quantity)
    };
  });

  const order = {
    order_number: makeOrderNumber(),
    customer_name: customerName,
    phone,
    email: String(form.get("email") || "").trim(),
    order_type: orderType,
    payment_method: paymentMethod,
    delivery_address: address,
    notes: String(form.get("notes") || "").trim(),
    items,
    total: cartTotal(),
    status: "Received",
    created_at: new Date().toISOString()
  };

  if (CONFIG.demoMode) {
    const localOrders = getLocalOrders();
    localOrders.unshift(order);
    writeStorage(LOCAL_ORDERS_KEY, localOrders);

    cart = [];
    saveCart();

    formElement.reset();
    $("#addressField")?.classList.add("hidden");
    formElement.elements.payment_method.disabled = true;
    formElement.elements.payment_method.innerHTML =
      '<option value="">Choose an order type first</option>';

    showConfirmation(order);
    showToast("Demo order saved only in this browser");
    return;
  }

  if (!databaseRequired()) return;

  const submitButton = formElement.querySelector(
    'button[type="submit"], button:not([type])'
  );

  if (submitButton) submitButton.disabled = true;

  try {
    const { data, error } = await supabaseClient
      .from("orders")
      .insert({
        order_number: order.order_number,
        customer_name: order.customer_name,
        phone: order.phone,
        email: order.email || null,
        order_type: order.order_type,
        delivery_address: order.delivery_address || null,
        notes: order.notes || null,
        items: order.items,
        total: order.total,
        status: "Received"
      })
      .select()
      .single();

    if (error) throw error;

    order.created_at = data.created_at || order.created_at;
    order.status = data.status || "Received";

    const localOrders = getLocalOrders();
    localOrders.unshift(order);
    writeStorage(LOCAL_ORDERS_KEY, localOrders);

    cart = [];
    saveCart();

    formElement.reset();
    $("#addressField")?.classList.add("hidden");

    showConfirmation(order);
    if (!CONFIG.demoMode) sendWhatsAppOrder(order);

  } catch (error) {
    console.error("KARA order submission error:", error);
    showToast(
      "Order could not be saved. Check Supabase connection and database policies."
    );
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
}

/* -------------------- WHATSAPP HANDOFF -------------------- */

function sendWhatsAppOrder(order) {
  const number = String(CONFIG.whatsappNumber || "").replace(/\D/g, "");

  if (!number || number.includes("YOUR")) return;

  const message = [
    "New KARA order: " + order.order_number,
    "",
    ...order.items.map(item =>
      `${item.dish_name} x ${item.quantity} - ${money(item.line_total)}`
    ),
    "",
    "Total: " + money(order.total),
    "Name: " + order.customer_name,
    "Phone: " + order.phone,
    "Order type: " + order.order_type,
    "Address: " + (order.delivery_address || "Not applicable"),
    "Notes: " + (order.notes || "None")
  ].join("\n");

  const url = "https://wa.me/" + number +
    "?text=" + encodeURIComponent(message);

  window.open(url, "_blank", "noopener");
}

/* -------------------- ORDER CONFIRMATION -------------------- */

function showConfirmation(order) {
  const container = $("#confirmationContent");
  if (!container) return;

  container.innerHTML = `
    <div class="page-intro">
      <p class="eyebrow">THANK YOU FOR CHOOSING KARA</p>
      <h1>Order <em>received.</em></h1>
      <p>
        ${CONFIG.demoMode
          ? "Demo only: this order is saved in this browser. The restaurant was not notified and no payment was taken."
          : "Your order has been saved. Keep this order number for tracking."}
      </p>
    </div>

    <div class="form-card">
      <h2>${escapeHTML(order.order_number)}</h2>

      ${order.items.map(item => `
        <p>
          ${escapeHTML(item.dish_name)} × ${item.quantity}
          — ${money(item.line_total)}
        </p>
      `).join("")}

      <p>Payment: ${escapeHTML(order.payment_method || "Pay in person")}</p>

      <div class="cart-total">
        <span>Total</span>
        <strong>${money(order.total)}</strong>
      </div>

      <p>Current status: <strong>${escapeHTML(order.status)}</strong></p>

      <button class="button button-outline" id="viewMyOrders" type="button">
        View my orders
      </button>
    </div>
  `;

  $("#viewMyOrders").onclick = () => {
    location.hash = "orders";
  };

  location.hash = "confirmation";
}

/* -------------------- ORDER HISTORY -------------------- */

function setupOrderHistoryForm() {
  const container = $("#ordersList");
  if (!container) return;

  container.innerHTML = `
    <div class="form-card">
      <h3>Find your KARA orders</h3>
      <p>Enter the phone number used when placing your orders.</p>

      <form id="orderHistoryForm">
        <label for="historyPhone">Phone number</label>
        <input
          id="historyPhone"
          name="phone"
          type="tel"
          placeholder="Enter your phone number"
          required
        >
        <button class="button button-gold" type="submit">
          Find my orders
        </button>
      </form>
    </div>

    <div id="orderHistoryResults">
      <div class="empty-state">
        Enter your phone number to view your orders.
      </div>
    </div>
  `;

  $("#orderHistoryForm").addEventListener("submit", loadCustomerOrders);
}

async function loadCustomerOrders(event) {
  event.preventDefault();

  const phone = String(
    new FormData(event.currentTarget).get("phone") || ""
  ).trim();

  if (normalizePhone(phone).length < 10) {
    showToast("Enter a valid phone number");
    return;
  }

  const results = $("#orderHistoryResults");
  if (!results) return;

  if (CONFIG.demoMode) {
    const orders = getLocalOrders().filter(
      order => normalizePhone(order.phone) === normalizePhone(phone)
    );
    renderOrderHistoryResults(orders, phone);
    return;
  }

  if (!databaseRequired()) return;

  results.innerHTML = '<div class="empty-state">Loading your orders...</div>';

  try {
    const { data, error } = await supabaseClient.rpc(
      "kara_customer_orders",
      { p_phone: phone }
    );

    if (error) throw error;

    let orders = data;

    if (typeof orders === "string") {
      orders = JSON.parse(orders);
    }

    if (orders && !Array.isArray(orders) && Array.isArray(orders.orders)) {
      orders = orders.orders;
    }

    if (!Array.isArray(orders)) {
      orders = orders ? [orders] : [];
    }

    renderOrderHistoryResults(orders, phone);

  } catch (error) {
    console.error("KARA order history error:", error);
    results.innerHTML = `
      <div class="empty-state">
        Could not retrieve orders. Check the kara_customer_orders
        database function and Supabase permissions.
      </div>
    `;
  }
}

function renderOrderHistoryResults(orders, phone) {
  const results = $("#orderHistoryResults");
  if (!results) return;

  if (!orders.length) {
    results.innerHTML = `
      <div class="empty-state">
        No orders were found for this phone number.
      </div>
    `;
    return;
  }

  results.innerHTML = orders.map(order => {
    const items = Array.isArray(order.items) ? order.items : [];

    return `
      <article class="order-card">
        <div>
          <h3>${escapeHTML(order.order_number)}</h3>
          <p>${new Date(order.created_at).toLocaleString()}</p>
          <p>${escapeHTML(order.order_type || "")}</p>
          <p>Payment: ${escapeHTML(order.payment_method || "Pay in person")}</p>
          <p>
            ${items.map(item =>
              `${escapeHTML(item.dish_name)} × ${item.quantity}`
            ).join(", ")}
          </p>
          <p>Status: <strong>${escapeHTML(order.status)}</strong></p>
        </div>

        <div>
          <strong class="price">${money(order.total)}</strong>
          <br>
          <button
            class="button button-outline"
            type="button"
            data-order="${escapeHTML(order.order_number)}"
            data-phone="${escapeHTML(phone)}"
          >
            Track
          </button>
        </div>
      </article>
    `;
  }).join("");

  results.querySelectorAll("[data-order]").forEach(button => {
    button.addEventListener("click", () => {
      const orderNumber = button.dataset.order;
      const phoneNumber = button.dataset.phone;

      $("#trackForm").elements.order_id.value = orderNumber;

      const phoneInput = $("#trackForm").elements.phone;
      if (phoneInput) phoneInput.value = phoneNumber;

      trackOnlineOrder(orderNumber, phoneNumber);
    });
  });
}

function renderOrders() {
  setupOrderHistoryForm();
}

/* -------------------- TRACKING FORM -------------------- */

function setupTrackingForm() {
  const form = $("#trackForm");
  if (!form) return;

  if (!form.elements.phone) {
    const phoneField = document.createElement("div");
    phoneField.className = "form-field";

    phoneField.innerHTML = `
      <label for="trackPhone">Phone number used for the order</label>
      <input
        id="trackPhone"
        name="phone"
        type="tel"
        placeholder="Enter your phone number"
        required
      >
    `;

    const submitButton = form.querySelector(
      'button[type="submit"], button:not([type])'
    );

    if (submitButton) {
      form.insertBefore(phoneField, submitButton);
    } else {
      form.appendChild(phoneField);
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const formData = new FormData(form);
    const orderNumber = String(formData.get("order_id") || "").trim();
    const phone = String(formData.get("phone") || "").trim();

    if (!orderNumber || !phone) {
      showToast("Enter your order number and phone number");
      return;
    }

    await trackOnlineOrder(orderNumber, phone);
  });
}

async function trackOnlineOrder(orderNumber, phone) {
  const result = $("#trackingResult");
  if (!result) return;

  if (CONFIG.demoMode) {
    const order = getLocalOrders().find(
      item => item.order_number === orderNumber &&
        normalizePhone(item.phone) === normalizePhone(phone)
    );

    if (!order) {
      result.innerHTML = `
        <div class="empty-state">
          Order not found. Check your order number and phone number.
        </div>
      `;
      return;
    }

    renderTracking(order, result, phone);
    return;
  }

  if (!databaseRequired()) return;

  result.innerHTML = '<div class="empty-state">Checking order status...</div>';

  try {
    const { data, error } = await supabaseClient.rpc(
      "track_kara_order",
      {
        p_order_number: orderNumber,
        p_phone: phone
      }
    );

    if (error) throw error;

    let order = data;

    if (typeof order === "string") {
      order = JSON.parse(order);
    }

    if (order && !Array.isArray(order) && order.order) {
      order = order.order;
    }

    if (Array.isArray(order)) {
      order = order[0];
    }

    if (!order || !order.order_number) {
      result.innerHTML = `
        <div class="empty-state">
          Order not found. Check your order number and phone number.
        </div>
      `;
      return;
    }

    renderTracking(order, result, phone);

  } catch (error) {
    console.error("KARA tracking error:", error);
    result.innerHTML = `
      <div class="empty-state">
        Tracking failed. Check your order details and database function.
      </div>
    `;
  }
}

/* -------------------- TRACKING DISPLAY -------------------- */

function renderTracking(order, container, phone = "") {
  const current = ORDER_STATUSES.indexOf(order.status);

  container.innerHTML = `
    <div class="form-card">
      <h3>Order ${escapeHTML(order.order_number)}</h3>

      <p>
        Current status:
        <strong>${escapeHTML(order.status)}</strong>
      </p>
      <p>Payment: ${escapeHTML(order.payment_method || "Pay in person")}</p>

      <div class="status-track">
        ${ORDER_STATUSES.map((step, index) => `
          <span class="status-step ${index <= current ? "done" : ""}">
            ${escapeHTML(step)}
          </span>
        `).join("")}
      </div>

      <h4>Order items</h4>

      ${(Array.isArray(order.items) ? order.items : []).map(item => `
        <p>
          ${escapeHTML(item.dish_name)} × ${item.quantity}
          — ${money(item.line_total)}
        </p>
      `).join("")}

      <div class="cart-total">
        <span>Total</span>
        <strong>${money(order.total)}</strong>
      </div>

      ${
        order.status === "Delivered"
          ? `
            <p>Please confirm when you have received your order.</p>
            <button
              class="button button-gold"
              id="confirmReceived"
              type="button"
            >
              Confirm I received my order
            </button>
          `
          : ""
      }

      ${
        order.status === "Received by customer"
          ? "<strong>Thank you. Your order is marked as received.</strong>"
          : ""
      }
    </div>
  `;

  const confirmButton = $("#confirmReceived");

  if (confirmButton) {
    confirmButton.addEventListener("click", async () => {
      await confirmOnlineReceipt(order.order_number, phone);
    });
  }
}

/* -------------------- CUSTOMER RECEIPT CONFIRMATION -------------------- */

async function confirmOnlineReceipt(orderNumber, phone) {
  if (CONFIG.demoMode) return;
  if (!databaseRequired()) return;

  const button = $("#confirmReceived");
  if (button) button.disabled = true;

  try {
    const { data, error } = await supabaseClient.rpc(
      "confirm_kara_received",
      {
        p_order_number: orderNumber,
        p_phone: phone
      }
    );

    if (error) throw error;

    if (data === false) {
      throw new Error("The order could not be confirmed.");
    }

    showToast("Thank you for confirming receipt");

    await trackOnlineOrder(orderNumber, phone);

  } catch (error) {
    console.error("KARA receipt confirmation error:", error);
    showToast(
      "Could not confirm receipt. Check the database function and permissions."
    );

    if (button) button.disabled = false;
  }
}

/* -------------------- REVIEWS -------------------- */

function setupReviewForm() {
  const formElement = $("#reviewForm");
  if (!formElement) return;

  formElement.addEventListener("submit", async event => {
    event.preventDefault();

    if (!CONFIG.demoMode && !databaseRequired()) return;

    const form = new FormData(formElement);

    const review = {
      name: String(form.get("name") || "").trim(),
      rating: Number(form.get("rating")),
      comment: String(form.get("comment") || "").trim()
    };

    if (!review.name || !review.comment ||
        review.rating < 1 || review.rating > 5) {
      showToast("Please complete your review");
      return;
    }

    try {
      if (!CONFIG.demoMode) {
        const { error } = await supabaseClient
          .from("reviews")
          .insert(review);

        if (error) throw error;
      }

      const reviews = getLocalReviews();
      reviews.unshift({
        ...review,
        created_at: new Date().toISOString()
      });
      writeStorage(LOCAL_REVIEWS_KEY, reviews);

      formElement.reset();
      await renderReviews();

      showToast("Thank you for your review");

    } catch (error) {
      console.error("KARA review submission error:", error);
      showToast("Review could not be saved. Check database policies.");
    }
  });
}

async function renderReviews() {
  const container = $("#reviewsList");
  if (!container) return;

  let reviews = getLocalReviews();

  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from("reviews")
        .select("name,rating,comment,created_at")
        .order("created_at", { ascending: false })
        .limit(30);

      if (!error && data) reviews = data;
    } catch (error) {
      console.error("KARA review loading error:", error);
    }
  }

  if (!reviews.length) {
    container.innerHTML = `
      <div class="empty-state">
        Be the first to share your KARA experience.
      </div>
    `;
    return;
  }

  container.innerHTML = reviews.map(review => `
    <article class="review-item">
      <div class="stars">
        ${"★".repeat(Math.max(0, Math.min(5, Number(review.rating))))}
        ${"☆".repeat(5 - Math.max(0, Math.min(5, Number(review.rating))))}
      </div>

      <strong>${escapeHTML(review.name)}</strong>
      <p>${escapeHTML(review.comment)}</p>
    </article>
  `).join("");
}

/* -------------------- RESTAURANT DETAILS -------------------- */

function setupRestaurantDetails() {
  const address = $("#restaurantAddress");
  const phone = $("#restaurantPhone");
  const hours = $("#restaurantHours");
  const mapLink = $("#restaurantMapLink");
  const callLink = $("#restaurantCallLink");
  const previewNote = $("#restaurantPreviewNote");
  const year = $("#year");
  const isConfigured = value => {
    const text = String(value || "").trim();
    return Boolean(text) && !/^your restaurant\b/i.test(text);
  };
  const addressValue = String(CONFIG.address || "").trim();
  const phoneValue = String(CONFIG.phone || "").trim();
  const hoursValue = String(CONFIG.openingHours || "").trim();
  const hasAddress = isConfigured(addressValue);
  const hasPhone = isConfigured(phoneValue) &&
    normalizePhone(phoneValue).length >= 7;
  const hasHours = isConfigured(hoursValue);

  if (address) {
    address.textContent = hasAddress
      ? addressValue
      : "Restaurant address to be added";
  }
  if (mapLink) {
    mapLink.classList.toggle("hidden", !hasAddress);
    if (hasAddress) {
      mapLink.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(addressValue);
    } else {
      mapLink.removeAttribute("href");
    }
  }
  if (phone) {
    phone.textContent = hasPhone
      ? phoneValue
      : "Restaurant contact to be added";
  }
  if (callLink) {
    callLink.classList.toggle("hidden", !hasPhone);
    if (hasPhone) {
      callLink.href = "tel:" + phoneValue.replace(/[^\d+]/g, "");
    } else {
      callLink.removeAttribute("href");
    }
  }
  if (hours) {
    hours.textContent = hasHours ? hoursValue : "Hours to be confirmed";
  }
  if (previewNote) {
    previewNote.classList.toggle(
      "hidden",
      hasAddress && hasPhone && hasHours
    );
  }
  if (year) year.textContent = new Date().getFullYear();
}

/* -------------------- MOBILE MENU AND BUTTONS -------------------- */

function setupNavigationControls() {
  $("#mobileMenuButton")?.addEventListener("click", () => {
    $("#mainNav")?.classList.toggle("open");
  });

  document.querySelectorAll("[data-back]").forEach(button => {
    button.addEventListener("click", () => {
      location.hash = button.dataset.back === "category"
        ? "category/" + encodeURIComponent(selectedCategory)
        : button.dataset.back;
    });
  });
}

/* -------------------- INITIALIZE WEBSITE -------------------- */

function initializeKaraWebsite() {
  if (!Array.isArray(window.KARA_CATEGORIES) ||
      !Array.isArray(window.KARA_DISHES)) {
    console.error("KARA menu.js is missing or has invalid data.");
    showToast("Menu data could not be loaded. Check menu.js.");
    return;
  }

  renderHomeCategories();
  renderHeroDish();
  renderCategoryButtons("menuCategories", selectedCategory);
  renderMenu();

  setupCheckoutForm();
  setupTrackingForm();
  setupReviewForm();
  setupMenuSearch();
  setupNavigationControls();
  setupRestaurantDetails();

  updateCartCount();
  routeFromHash();

  console.info("KARA website initialized.");
}

document.addEventListener("DOMContentLoaded", initializeKaraWebsite);
