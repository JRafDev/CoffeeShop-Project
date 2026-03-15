// ==========================================
// BREW & CO. COFFEE SHOP SYSTEM
// ==========================================

const products = [
    { id: 1, name: "Caramel Macchiato", price: 120, rating: 4.9, type: "hot", image: "https://images.unsplash.com/photo-1521305916504-4a1121188589?q=80&w=600" },
    { id: 2, name: "Iced Vanilla Latte", price: 110, rating: 4.8, type: "cold", image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=600" },
    { id: 3, name: "Cappuccino", price: 95, rating: 4.7, type: "hot", image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=600" },
    { id: 4, name: "Cold Brew", price: 105, rating: 4.8, type: "cold", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=600" },
    { id: 5, name: "Mocha Frappe", price: 130, rating: 4.9, type: "cold", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=600" },
    { id: 6, name: "Americano", price: 85, rating: 4.6, type: "hot", image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=600" }
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let address = JSON.parse(localStorage.getItem("address")) || null;
let filter = "all";

// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
    checkAuth();
    renderProducts();
    updateCartUI();
    scrollReveal();
    setupEventListeners();
});

// ================= AUTHENTICATION =================
function checkAuth() {
    if (!currentUser || !address) {
        redirectToLogin();
    }
}

function redirectToLogin() {
    window.location.href = "../Login/index.html";
}

// ================= EVENT LISTENERS =================
function setupEventListeners() {
    const mobileLinks = document.querySelectorAll("#mobile-menu a");
    mobileLinks.forEach(link => {
        link.addEventListener("click", () => {
            document.getElementById("mobile-menu").classList.add("hidden");
        });
    });
}

// ================= PRODUCTS =================
function renderProducts() {
    let grid = document.getElementById("product-grid");
    if (!grid) return;

    grid.innerHTML = "";

    let list = filter === "all" ? products : products.filter(p => p.type === filter);

    list.forEach((p, index) => {
        let card = document.createElement("div");
        card.className = "coffee-card bg-white rounded-3xl overflow-hidden shadow-soft product-card-animate";
        card.style.animationDelay = (index * 0.1) + "s";
        card.innerHTML = `
            <img src="${p.image}" class="h-48 w-full object-cover">
            <div class="p-6">
                <h3 class="font-bold text-lg text-amber-900">${p.name}</h3>
                <p class="text-sm text-amber-700">⭐ ${p.rating}</p>
                <div class="flex justify-between items-center mt-4">
                    <span class="font-bold text-amber-900">₱${p.price}</span>
                    <button onclick="addToCart(${p.id})" class="btn-primary px-4 py-2 rounded-full text-white text-sm font-medium">
                        Add
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    lucide.createIcons();
}

function filterProducts(f) {
    filter = f;
    
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active", "bg-amber-800", "text-white");
        btn.classList.add("bg-amber-100", "text-amber-800");
    });
    document.querySelector(`[data-filter="${f}"]`).classList.add("active", "bg-amber-800", "text-white");
    
    renderProducts();
}

function scrollToProducts() {
    let section = document.getElementById("products");
    if (section) section.scrollIntoView({ behavior: "smooth" });
}

function scrollToHome() {
    let section = document.getElementById("home");
    if (section) section.scrollIntoView({ behavior: "smooth" });
}

// ================= CART MANAGEMENT =================
function addToCart(id) {
    let p = products.find(x => x.id === id);
    if (!p) {
        toast("Product not found");
        return;
    }

    let item = cart.find(i => i.id === id);
    if (item) {
        item.qty++;
    } else {
        cart.push({ id, qty: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartUI();
    toast("Added to cart ☕");
}

function updateCartUI() {
    let badge = document.getElementById("cart-badge");
    let items = document.getElementById("cart-items");
    let subtotal = document.getElementById("cart-subtotal");
    let total = document.getElementById("cart-total");
    let count = document.getElementById("cart-count");
    let checkoutBtn = document.getElementById("checkout-btn");

    if (!badge) return;

    let qty = cart.reduce((a, b) => a + b.qty, 0);
    badge.innerText = qty;
    badge.style.transform = qty ? "scale(1)" : "scale(0)";
    
    if (count) count.innerText = qty;

    items.innerHTML = "";
    let sub = 0;

    if (cart.length === 0) {
        items.innerHTML = `
            <div class="text-center py-12 text-amber-700/50">
                <i data-lucide="shopping-bag" class="w-16 h-16 mx-auto mb-4 opacity-30"></i>
                <p>Your cart is empty</p>
                <button onclick="toggleCart(); scrollToProducts()" class="mt-4 text-amber-700 font-medium hover:underline">Browse Products</button>
            </div>
        `;
        if (checkoutBtn) checkoutBtn.disabled = true;
        lucide.createIcons();
        return;
    }

    cart.forEach(c => {
        let p = products.find(x => x.id === c.id);
        if (!p) return;
        sub += p.price * c.qty;

        let cartItem = document.createElement("div");
        cartItem.className = "flex justify-between items-center p-3 bg-amber-50 rounded-lg border border-amber-200";
        cartItem.innerHTML = `
            <div class="flex-1">
                <p class="font-semibold text-amber-900">${p.name}</p>
                <p class="text-sm text-amber-700">₱${p.price}</p>
            </div>
            <div class="flex items-center gap-2 bg-white rounded-lg border border-amber-200 p-1">
                <button onclick="changeQty(${p.id}, -1)" class="w-6 h-6 flex items-center justify-center text-amber-700 hover:bg-amber-100 rounded">−</button>
                <span class="w-6 text-center font-medium">${c.qty}</span>
                <button onclick="changeQty(${p.id}, 1)" class="w-6 h-6 flex items-center justify-center text-amber-700 hover:bg-amber-100 rounded">+</button>
            </div>
        `;
        items.appendChild(cartItem);
    });

    subtotal.innerText = "₱" + sub.toFixed(2);
    let totalPrice = sub + 50;
    total.innerText = "₱" + totalPrice.toFixed(2);
    
    if (checkoutBtn) checkoutBtn.disabled = false;
    
    document.getElementById("payment-total").innerText = "₱" + totalPrice.toFixed(2);
    
    lucide.createIcons();
}

function changeQty(id, d) {
    let item = cart.find(i => i.id === id);
    if (!item) return;
    
    item.qty += d;
    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== id);
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartUI();
}

function toggleCart() {
    let modal = document.getElementById("cart-modal");
    let panel = document.getElementById("cart-panel");
    
    modal.classList.toggle("hidden");
    
    if (!modal.classList.contains("hidden")) {
        setTimeout(() => {
            panel.style.transform = "translateX(0)";
        }, 10);
    } else {
        panel.style.transform = "translateX(100%)";
    }
}

function proceedToCheckout() {
    if (cart.length === 0) {
        toast("Your cart is empty");
        return;
    }
    
    toggleCart();
    setTimeout(() => {
        document.getElementById("payment-modal").classList.remove("hidden");
        setTimeout(() => {
            document.getElementById("payment-content").style.transform = "scale(1)";
            document.getElementById("payment-content").style.opacity = "1";
        }, 10);
    }, 300);
}

// ================= PAYMENT =================
function selectPayment(element) {
    let cardForm = document.getElementById("card-form");
    if (element.value === "card") {
        cardForm.style.display = "block";
    } else {
        cardForm.style.display = "none";
    }
}

function closePayment() {
    let modal = document.getElementById("payment-modal");
    let content = document.getElementById("payment-content");
    content.style.transform = "scale(0.95)";
    content.style.opacity = "0";
    setTimeout(() => {
        modal.classList.add("hidden");
    }, 300);
}

function placeOrder() {
    if (cart.length === 0) {
        toast("Your cart is empty");
        return;
    }

    let id = "ORD" + Math.floor(Math.random() * 99999999);
    let total = cart.reduce((sum, item) => {
        let product = products.find(p => p.id === item.id);
        return sum + (product ? product.price * item.qty : 0);
    }, 0) + 50;

    orders.push({
        id: id,
        date: new Date().toLocaleString(),
        items: [...cart],
        total: total
    });
    localStorage.setItem("orders", JSON.stringify(orders));

    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartUI();

    closePayment();
    
    setTimeout(() => {
        document.getElementById("success-modal").classList.remove("hidden");
        setTimeout(() => {
            document.getElementById("success-content").style.transform = "scale(1)";
            document.getElementById("success-content").style.opacity = "1";
        }, 10);
        document.getElementById("success-order-id").innerText = "#" + id;
    }, 300);
}

function closeSuccess() {
    let modal = document.getElementById("success-modal");
    let content = document.getElementById("success-content");
    content.style.transform = "scale(0.95)";
    content.style.opacity = "0";
    setTimeout(() => {
        modal.classList.add("hidden");
    }, 300);
}

// ================= ORDER HISTORY =================
function toggleOrderHistory() {
    let modal = document.getElementById("history-modal");
    modal.classList.toggle("hidden");
    
    if (!modal.classList.contains("hidden")) {
        loadOrderHistory();
    }
}

function loadOrderHistory() {
    let list = document.getElementById("history-list");
    list.innerHTML = "";

    if (orders.length === 0) {
        list.innerHTML = `
            <div class="text-center py-12 text-amber-700/50">
                <i data-lucide="package" class="w-16 h-16 mx-auto mb-4 opacity-30"></i>
                <p>No orders yet</p>
                <button onclick="toggleOrderHistory(); scrollToProducts()" class="mt-4 text-amber-700 font-medium hover:underline">Start ordering</button>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    orders.forEach(o => {
        let orderItem = document.createElement("div");
        orderItem.className = "p-4 border border-amber-200 rounded-xl bg-amber-50 hover:bg-amber-100 transition-colors";
        orderItem.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <div>
                    <p class="font-bold text-amber-900">${o.id}</p>
                    <p class="text-xs text-amber-700">${o.date}</p>
                </div>
                <span class="text-lg font-bold text-amber-700">₱${(o.total || 0).toFixed(2)}</span>
            </div>
            <div class="text-sm text-amber-700 mb-3">
                ${o.items ? o.items.length + " item(s)" : "Order details"}
            </div>
            <button class="text-amber-700 font-medium text-sm hover:text-amber-900">View Details</button>
        `;
        list.appendChild(orderItem);
    });
    
    lucide.createIcons();
}

// ================= SETTINGS =================
function openSettings() {
    let modal = document.getElementById("settings-modal");
    modal.classList.remove("hidden");
    
    if (currentUser) {
        document.getElementById("settings-email").value = currentUser.email || "";
    }
    if (address) {
        document.getElementById("settings-name").value = address.name || "";
        document.getElementById("settings-phone").value = address.phone || "";
        document.getElementById("settings-address").value = address.street + ", " + address.city || "";
    }
}

function closeSettings() {
    document.getElementById("settings-modal").classList.add("hidden");
}

function saveSettings() {
    let email = document.getElementById("settings-email").value.trim();
    let password = document.getElementById("settings-password").value.trim();
    let name = document.getElementById("settings-name").value.trim();
    let phone = document.getElementById("settings-phone").value.trim();
    let addressText = document.getElementById("settings-address").value.trim();

    if (email && currentUser) {
        currentUser.email = email;
        if (password) currentUser.pass = password;
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
    }

    if (name && addressText) {
        address.name = name;
        address.phone = phone;
        let parts = addressText.split(",");
        address.street = parts[0] || "";
        address.city = parts[1] || "";
        localStorage.setItem("address", JSON.stringify(address));
    }

    toast("Settings saved ✓");
    closeSettings();
}

// ================= UTILITIES =================
function toast(msg) {
    let t = document.getElementById("toast");
    document.getElementById("toast-message").innerText = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2500);
}

function toggleMobileMenu() {
    document.getElementById("mobile-menu").classList.toggle("hidden");
}

function logout() {
    localStorage.clear();
    currentUser = null;
    address = null;
    cart = [];
    redirectToLogin();
}

function scrollReveal() {
    window.addEventListener("scroll", () => {
        document.querySelectorAll(".reveal").forEach(el => {
            if (el.getBoundingClientRect().top < window.innerHeight - 100) {
                el.classList.add("active");
            }
        });
    });
}