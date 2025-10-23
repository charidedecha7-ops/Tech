/* script.js - Zemene Gebeya */
/* Products sample data */
const PRODUCTS = [
  { id: "p1", title: "Traditional Ethiopian Shawl", category: "Traditional", price: 25.00, img: "https://picsum.photos/seed/shawl/600/400", desc: "Handmade cloth, perfect for ceremonies." },
  { id: "p2", title: "Men's Cotton Shirt", category: "Clothing", price: 18.50, img: "https://picsum.photos/seed/shirt/600/400", desc: "Comfortable daily wear." },
  { id: "p3", title: "Wireless Earbuds", category: "Electronics", price: 45.00, img: "https://picsum.photos/seed/earbuds/600/400", desc: "Bluetooth earbuds with good battery life." },
  { id: "p4", title: "Handmade Jewelry", category: "Traditional", price: 12.00, img: "https://picsum.photos/seed/jewelry/600/400", desc: "Beautiful local designs." },
  { id: "p5", title: "Women's Dress", category: "Clothing", price: 34.00, img: "https://picsum.photos/seed/dress/600/400", desc: "Elegant traditional dress." },
  { id: "p6", title: "Solar Phone Charger", category: "Electronics", price: 29.00, img: "https://picsum.photos/seed/solar/600/400", desc: "Portable charger for remote areas." }
];

/* ----- State & Helpers ----- */
const STORAGE_KEY = "zg_cart_v1";
let cart = loadCart();

function saveCart() { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }
function loadCart() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch(e){ return {}; } }
function getCartCount(){ return Object.values(cart).reduce((s,n)=>s+n.qty,0); }
function formatPrice(p){ return `${p.toFixed(2)} USD`; } // replace currency if needed

/* ----- DOM Elements ----- */
const productsGrid = document.getElementById("products-grid");
const categoryFilter = document.getElementById("category-filter");
const sortFilter = document.getElementById("sort-filter");
const searchInput = document.getElementById("search");
const cartCountEl = document.getElementById("cart-count");
const carousel = document.getElementById("carousel");
const cartContainer = document.getElementById("cart-container");
const cartSummary = document.getElementById("cart-summary");
const modal = document.getElementById("product-modal");
const modalContent = document.getElementById("modal-content");
const modalClose = document.getElementById("modal-close");
const checkoutForm = document.getElementById("checkout-form");
const orderIdEl = document.getElementById("order-id");
const estimatedDeliveryEl = document.getElementById("estimated-delivery");
const yearEl = document.getElementById("year");

/* ----- Init ----- */
document.addEventListener("DOMContentLoaded", () => {
  yearEl.textContent = new Date().getFullYear();
  populateCategoryFilter();
  renderProducts(PRODUCTS);
  renderCarousel();
  updateCartCount();
  handleRouting();
  bindEvents();
});

/* ----- Rendering ----- */
function populateCategoryFilter(){
  const cats = Array.from(new Set(PRODUCTS.map(p=>p.category)));
  cats.forEach(c=>{
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    categoryFilter.appendChild(opt);
  });
}

function renderProducts(list){
  productsGrid.innerHTML = "";
  for(const p of list){
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}" loading="lazy" />
      <div class="title">${p.title}</div>
      <div class="meta">${p.category}</div>
      <div class="price">${formatPrice(p.price)}</div>
      <div style="margin-top:auto;display:flex;gap:8px;">
        <button class="btn" data-action="view" data-id="${p.id}">View</button>
        <button class="btn btn-primary" data-action="add" data-id="${p.id}">Add to Cart</button>
      </div>
    `;
    productsGrid.appendChild(card);
  }
}

/* small hero carousel */
function renderCarousel(){
  carousel.innerHTML = "";
  const sample = PRODUCTS.slice(0,4);
  sample.forEach(p=>{
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = `<img src="${p.img}" alt=""><div class="title">${p.title}</div><div class="price">${formatPrice(p.price)}</div>`;
    carousel.appendChild(c);
  });
}

/* ----- Cart UI ----- */
function updateCartCount(){
  cartCountEl.textContent = getCartCount();
}

function renderCart(){
  cartContainer.innerHTML = "";
  const keys = Object.keys(cart);
  if(keys.length === 0){
    cartContainer.innerHTML = `<p>Your cart is empty.</p>`;
    cartSummary.innerHTML = `<p>Total: ${formatPrice(0)}</p>`;
    return;
  }
  let subtotal = 0;
  keys.forEach(id => {
    const item = cart[id];
    const product = PRODUCTS.find(p=>p.id===id);
    if(!product) return;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${product.img}" alt="${product.title}" />
      <div style="flex:1;">
        <div style="font-weight:700">${product.title}</div>
        <div class="meta">${product.category}</div>
        <div class="price">${formatPrice(product.price)}</div>
      </div>
      <div>
        <div class="qty">
          <button data-action="dec" data-id="${id}">-</button>
          <div style="min-width:28px;text-align:center;">${item.qty}</div>
          <button data-action="inc" data-id="${id}">+</button>
        </div>
        <div style="margin-top:8px;">
          <button data-action="remove" data-id="${id}" class="btn">Remove</button>
        </div>
      </div>
    `;
    cartContainer.appendChild(row);
    subtotal += product.price * item.qty;
  });
  cartSummary.innerHTML = `
    <div><strong>Subtotal:</strong> ${formatPrice(subtotal)}</div>
    <div style="margin-top:8px;">
      <a href="#checkout" class="btn btn-primary">Proceed to Checkout</a>
    </div>
  `;
}

/* ----- Actions ----- */
function addToCart(id, qty = 1){
  if(!cart[id]) cart[id] = { qty: 0 };
  cart[id].qty += qty;
  saveCart();
  updateCartCount();
  renderCart();
}

function removeFromCart(id){
  delete cart[id];
  saveCart();
  updateCartCount();
  renderCart();
}

function changeQty(id, delta){
  if(!cart[id]) return;
  cart[id].qty += delta;
  if(cart[id].qty <= 0) removeFromCart(id);
  else { saveCart(); renderCart(); updateCartCount(); }
}

/* ----- Modal ----- */
function openProductModal(id){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return;
  modalContent.innerHTML = `
    <div style="display:flex;gap:14px;flex-wrap:wrap;">
      <img src="${p.img}" alt="${p.title}" style="width:320px;max-width:100%;border-radius:10px;" />
      <div style="flex:1;">
        <h3>${p.title}</h3>
        <p class="meta">${p.category}</p>
        <p style="margin-top:8px;">${p.desc}</p>
        <div style="margin-top:14px;font-weight:700">${formatPrice(p.price)}</div>
        <div style="margin-top:12px;display:flex;gap:8px;">
          <button id="modal-add" class="btn btn-primary">Add to Cart</button>
          <button id="modal-close-alt" class="btn">Close</button>
        </div>
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  document.getElementById("modal-add").addEventListener("click", () => {
    addToCart(id,1);
    closeModal();
  });
  document.getElementById("modal-close-alt").addEventListener("click", closeModal);
}
function closeModal(){
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

/* ----- Routing & Events ----- */
function handleRouting(){
  const pages = document.querySelectorAll(".page");
  function show(hash){
    pages.forEach(p=>p.classList.remove("active"));
    let targetId = hash ? hash.replace("#","") : "home";
    if(!document.getElementById(targetId)) targetId = "home";
    document.getElementById(targetId).classList.add("active");
    // render cart when cart page active
    if(targetId === "cart") renderCart();
  }
  window.addEventListener("hashchange", () => show(location.hash));
  show(location.hash);
}

function bindEvents(){
  document.addEventListener("click", (e)=>{
    const action = e.target.dataset?.action;
    const id = e.target.dataset?.id;
    if(action === "add") { addToCart(id,1); showToast("Added to cart"); }
    if(action === "view") { openProductModal(id); }
    if(action === "remove") { removeFromCart(id); }
    if(action === "inc") { changeQty(id,1); }
    if(action === "dec") { changeQty(id,-1); }
  });

  modalClose.addEventListener("click", closeModal);

  // Search & filters
  searchInput.addEventListener("input", () => applyFilters());
  categoryFilter.addEventListener("change", () => applyFilters());
  sortFilter.addEventListener("change", () => applyFilters());

  // cart summary / initial render
  updateCartCount();
  renderCart();

  // mobile menu toggler (simple)
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    const menu = document.querySelector(".menu");
    menu.style.display = menu.style.display === "flex" ? "none" : "flex";
  });

  // checkout form submit
  checkoutForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const data = new FormData(checkoutForm);
    const payload = {
      name: data.get("name"),
      phone: data.get("phone"),
      address: data.get("address"),
      payment: data.get("payment"),
      items: cart,
      total: calculateTotal()
    };
    if(Object.keys(cart).length === 0){
      alert("Your cart is empty.");
      return;
    }
    // Simulate order placement
    const orderId = `ZG-${Date.now().toString(36).toUpperCase().slice(-8)}`;
    orderIdEl.textContent = orderId;
    // estimated delivery = today + 3 days
    const est = new Date();
    est.setDate(est.getDate() + 3);
    estimatedDeliveryEl.textContent = `Estimated delivery: ${est.toDateString()}`;
    // clear cart
    cart = {};
    saveCart();
    updateCartCount();
    renderCart();
    // navigate to confirmation
    location.hash = "#confirmation";
    checkoutForm.reset();
  });
}

/* ----- Filters ----- */
function applyFilters(){
  const q = searchInput.value.trim().toLowerCase();
  const cat = categoryFilter.value;
  const sort = sortFilter.value;
  let res = PRODUCTS.filter(p => {
    const matchesQ = !q || p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
    const matchesCat = cat === "all" || p.category === cat;
    return matchesQ && matchesCat;
  });
  if(sort === "price-asc") res.sort((a,b)=>a.price-b.price);
  if(sort === "price-desc") res.sort((a,b)=>b.price-a.price);
  renderProducts(res);
}

/* ----- Utilities ----- */
function calculateTotal(){
  let total = 0;
  for(const id of Object.keys(cart)){
    const prod = PRODUCTS.find(p=>p.id===id);
    if(prod) total += prod.price * cart[id].qty;
  }
  return total;
}

function showToast(msg){
  // tiny non-blocking toast
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.position = "fixed";
  t.style.right = "20px";
  t.style.bottom = "20px";
  t.style.background = "rgba(0,0,0,0.8)";
  t.style.color = "#fff";
  t.style.padding = "10px 14px";
  t.style.borderRadius = "8px";
  t.style.zIndex = 9999;
  document.body.appendChild(t);
  setTimeout(()=> t.style.opacity = 0, 1800);
  setTimeout(()=> document.body.removeChild(t), 2400);
}
