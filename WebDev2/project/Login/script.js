// ==========================================
// BREW & CO. LOGIN SYSTEM
// ==========================================

let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let address = JSON.parse(localStorage.getItem("address")) || null;

// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
    checkFlow();
    setupEventListeners();
});

// ================= EVENT LISTENERS =================
function setupEventListeners() {
    const loginForm = document.getElementById("login-form");
    const addressForm = document.getElementById("address-form");
    
    if (loginForm) loginForm.addEventListener("submit", handleLogin);
    if (addressForm) addressForm.addEventListener("submit", handleAddress);
}

// ================= FLOW MANAGEMENT =================
function checkFlow() {
    if (!currentUser) {
        showPage("login-page");
    } else if (!address) {
        showPage("location-page");
    } else {
        redirectToCoffeeShop();
    }
}

function showPage(id) {
    document.querySelectorAll("#login-page, #location-page")
        .forEach(p => {
            p.classList.remove("active-page");
            p.classList.add("hidden-page");
        });

    let el = document.getElementById(id);
    if (el) {
        el.classList.remove("hidden-page");
        el.classList.add("active-page");
    }
}

// ================= LOGIN =================
function handleLogin(e) {
    e.preventDefault();

    let email = document.getElementById("login-email").value.trim();
    let pass = document.getElementById("login-password").value.trim();

    if (!email || !pass) {
        toast("Please fill all fields");
        return;
    }

    let found = users.find(u => u.email === email && u.pass === pass);

    if (!found) {
        toast("Account not found 😢");
        return;
    }

    currentUser = found;
    localStorage.setItem("currentUser", JSON.stringify(found));
    toast("Welcome back ☕");
    checkFlow();
}

// ================= REGISTER =================
function toggleRegister() {
    document.getElementById("register-modal").classList.toggle("hidden");
}

function submitRegister() {
    let email = document.getElementById("reg-email").value.trim();
    let pass = document.getElementById("reg-pass").value.trim();

    if (!email || !pass) {
        toast("Fill all fields");
        return;
    }

    let exist = users.find(u => u.email === email);
    if (exist) {
        toast("Account already exists");
        return;
    }

    let newUser = { email, pass };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    document.getElementById("reg-email").value = "";
    document.getElementById("reg-pass").value = "";

    toggleRegister();
    toast("Account created successfully 🎉 Please login with your credentials");
}

// ================= ADDRESS =================
function handleAddress(e) {
    e.preventDefault();

    let name = document.getElementById("addr-name").value.trim();
    let phone = document.getElementById("addr-phone").value.trim();
    let street = document.getElementById("addr-street").value.trim();
    let city = document.getElementById("addr-city").value.trim();

    if (!name || !phone || !street || !city) {
        toast("Please fill all address fields");
        return;
    }

    address = {
        name: name,
        phone: phone,
        street: street,
        city: city
    };

    localStorage.setItem("address", JSON.stringify(address));
    toast("Address saved 📍");
    redirectToCoffeeShop();
}

// ================= REDIRECT =================
function redirectToCoffeeShop() {
    window.location.href = "../CoffeeShop/index.html";
}

// ================= UTILITIES =================
function showToast(msg) {
    toast(msg);
}

function toast(msg) {
    let t = document.getElementById("toast");
    document.getElementById("toast-message").innerText = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2500);
}