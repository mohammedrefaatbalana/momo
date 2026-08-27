// ===== PRODUCTS DATA =====
// يتم تحميلها من localStorage (Admin يتحكم فيها)
const defaultProducts = [
  { id: 1, name: "تيرتلنك أسود كلاسيك", category: "men", price: 450, oldPrice: null, badge: null, img: "images/product2.png" },
  { id: 2, name: "قميص أوفرسايز أبيض", category: "men", price: 520, oldPrice: null, badge: "الأكثر مبيعاً", img: "images/product4.png" },
  { id: 3, name: "جاكيت ستريت داكن", category: "men", price: 980, oldPrice: 1300, badge: "خصم", img: "images/product1.png" },
  { id: 4, name: "بليزر رجالي بيج", category: "men", price: 1200, oldPrice: 1600, badge: "جديد", img: "images/product1.png" },
];

function getProducts() {
  const stored = localStorage.getItem("momo-products");
  return stored ? JSON.parse(stored) : defaultProducts;
}
let products = getProducts();

let cart = JSON.parse(localStorage.getItem("momo-cart") || "[]");
let currentFilter = "all";
let wishlist = JSON.parse(localStorage.getItem("momo-wish") || "[]");

// ===== NAVBAR SCROLL =====
window.addEventListener("scroll", () => {
  document.getElementById("navbar").classList.toggle("scrolled", window.scrollY > 60);
});

// ===== HAMBURGER =====
const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobile-menu");
hamburger.addEventListener("click", () => {
  mobileMenu.classList.toggle("open");
});
document.addEventListener("click", (e) => {
  if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
    mobileMenu.classList.remove("open");
  }
});

// ===== RENDER PRODUCTS =====
function renderProducts(filter = "all") {
  const grid = document.getElementById("products-grid");
  const filtered = filter === "all" ? products : products.filter(p => p.category === filter);
  grid.innerHTML = filtered.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 0.07}s">
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.display='none'" />
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
        <button class="product-wish ${wishlist.includes(p.id) ? "active" : ""}" onclick="toggleWish(${p.id}, this)">
          <svg viewBox="0 0 24 24" fill="${wishlist.includes(p.id) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-category">${p.category === "men" ? "رجالي" : p.category === "women" ? "حريمي" : "إكسسوارات"}</div>
        <div class="product-bottom">
          <div class="product-price">
            ${p.oldPrice ? `<span class="old-price">${p.oldPrice} ج.م</span>` : ""}
            ${p.price} ج.م
          </div>
          <button class="add-to-cart" onclick="addToCart(${p.id})" aria-label="أضف للعربة">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

// ===== FILTER TABS =====
document.querySelectorAll(".filter-tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-tab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.tab;
    renderProducts(currentFilter);
  });
});

// ===== CATEGORY CARDS =====
document.querySelectorAll(".cat-card").forEach(card => {
  card.addEventListener("click", () => {
    currentFilter = card.dataset.filter;
    document.querySelectorAll(".filter-tab").forEach(b => {
      b.classList.toggle("active", b.dataset.tab === currentFilter);
    });
    renderProducts(currentFilter);
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
  });
});

// ===== CART =====
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) { existing.qty++; }
  else { cart.push({ ...product, qty: 1 }); }
  saveCart();
  updateCartUI();
  showToast(`✓ "${product.name}" اتضافت للعربة`);
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart(); updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty < 1) removeFromCart(id);
  else { saveCart(); updateCartUI(); }
}

function saveCart() { localStorage.setItem("momo-cart", JSON.stringify(cart)); }

function updateCartUI() {
  const count = cart.reduce((a, c) => a + c.qty, 0);
  document.getElementById("cart-count").textContent = count;
  const total = cart.reduce((a, c) => a + c.price * c.qty, 0);
  document.getElementById("cart-total").textContent = total.toLocaleString("ar-EG") + " ج.م";
  const itemsEl = document.getElementById("cart-items");
  if (cart.length === 0) {
    itemsEl.innerHTML = `<div class="cart-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg><p>العربة فاضية</p></div>`;
    return;
  }
  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}" onerror="this.style.display='none'" />
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${(item.price * item.qty).toLocaleString("ar-EG")} ج.م</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
          <button class="qty-btn" onclick="removeFromCart(${item.id})" style="margin-right:auto; color:#e74c3c">✕</button>
        </div>
      </div>
    </div>
  `).join("");
}

// ===== CART DRAWER TOGGLE =====
const cartBtn = document.getElementById("cart-btn");
const closeCart = document.getElementById("close-cart");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");

function openCart() { cartDrawer.classList.add("open"); cartOverlay.classList.add("open"); }
function closeCartFn() { cartDrawer.classList.remove("open"); cartOverlay.classList.remove("open"); }
cartBtn.addEventListener("click", openCart);
closeCart.addEventListener("click", closeCartFn);
cartOverlay.addEventListener("click", closeCartFn);
document.getElementById("checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) { showToast("العربة فاضية!"); return; }
  showToast("🎉 شكراً! طلبك اتسجل بنجاح");
  cart = []; saveCart(); updateCartUI(); closeCartFn();
});

// ===== WISHLIST =====
function toggleWish(id, btn) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(w => w !== id);
    btn.classList.remove("active");
    btn.querySelector("path").setAttribute("fill", "none");
  } else {
    wishlist.push(id);
    btn.classList.add("active");
    btn.querySelector("path").setAttribute("fill", "currentColor");
    showToast("❤️ اتضافت للمفضلة");
  }
  localStorage.setItem("momo-wish", JSON.stringify(wishlist));
}

// ===== TOAST =====
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3000);
}

// ===== STATS COUNTER =====
function animateCounters() {
  document.querySelectorAll(".stat-num").forEach(el => {
    const target = +el.dataset.target;
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current).toLocaleString("ar-EG");
    }, 20);
  });
}
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounters(); observer.disconnect(); } });
}, { threshold: 0.3 });
const aboutSection = document.querySelector(".about-stats");
if (aboutSection) observer.observe(aboutSection);

// ===== NEWSLETTER =====
document.getElementById("newsletter-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("newsletter-email").value;
  showToast(`✓ شكراً! ${email} اتضاف للنشرة البريدية`);
  e.target.reset();
});

// ===== INIT =====
renderProducts();
updateCartUI();
