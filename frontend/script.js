const API_URL = '';

// Global State
let cart = JSON.parse(localStorage.getItem('aurelia_cart')) || [];

// DOM Elements
const cartCount = document.getElementById('cart-count');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total-amount');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    setupScrollEffects();
    setupIntersectionObserver();
    setupChat();

    // Page specific initialization
    if (document.getElementById('products-grid')) {
        fetchProducts();
    }
    
    if (document.getElementById('checkout-form')) {
        renderCheckoutCart();
        setupCheckoutForm();
    }

    if (document.getElementById('contact-form')) {
        setupContactForm();
    }
});

// Navigation Scroll Effect
function setupScrollEffects() {
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// Intersection Observer for Fade-in
function setupIntersectionObserver() {
    const fadeElements = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    fadeElements.forEach(el => observer.observe(el));
}

// Fetch Products
async function fetchProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        renderProducts(products);
    } catch (error) {
        console.error('Error fetching products:', error);
    }
}

function renderProducts(products) {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    grid.innerHTML = '';
    products.forEach((product, index) => {
        const delay = index * 0.1;
        const card = document.createElement('div');
        card.className = 'product-card fade-in';
        card.style.transitionDelay = `${delay}s`;
        
        card.innerHTML = `
            <img src="${product.image_url}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <button class="btn-primary" onclick="addToCart('${product.id}', '${product.name}', ${product.price})">Add to Cart</button>
            </div>
        `;
        grid.appendChild(card);
    });
    
    // Re-trigger observer for new elements
    setupIntersectionObserver();
}

// Cart Logic
function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.product_id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ product_id: id, name, price, quantity: 1 });
    }
    
    saveCart();
    updateCartCount();
    showNotification(`${name} added to cart`);
    openCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.product_id !== id);
    saveCart();
    updateCartCount();
    renderCart();
    if(document.getElementById('checkout-form')) renderCheckoutCart();
}

function saveCart() {
    localStorage.setItem('aurelia_cart', JSON.stringify(cart));
}

function updateCartCount() {
    if (cartCount) {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = total;
    }
}

function calculateTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function openCart() {
    if (cartDrawer && cartOverlay) {
        renderCart();
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('show');
    }
}

function closeCart() {
    if (cartDrawer && cartOverlay) {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('show');
    }
}

function renderCart() {
    if (!cartItemsContainer) return;
    
    cartItemsContainer.innerHTML = '';
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        if (cartTotalEl) cartTotalEl.textContent = '$0.00';
        return;
    }

    cart.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>Qty: ${item.quantity}</p>
            </div>
            <div class="cart-item-price">
                $${(item.price * item.quantity).toFixed(2)}
            </div>
            <button onclick="removeFromCart('${item.product_id}')" style="background:none; border:none; color:var(--color-gold); cursor:pointer;">&times;</button>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    if (cartTotalEl) {
        cartTotalEl.textContent = `$${calculateTotal().toFixed(2)}`;
    }
}

// Checkout Logic
function renderCheckoutCart() {
    const checkoutItems = document.getElementById('checkout-items');
    const checkoutTotal = document.getElementById('checkout-total');
    
    if (!checkoutItems || !checkoutTotal) return;

    checkoutItems.innerHTML = '';
    
    if (cart.length === 0) {
        checkoutItems.innerHTML = '<p>Your cart is empty.</p>';
        checkoutTotal.textContent = '$0.00';
        document.getElementById('checkout-btn').disabled = true;
        return;
    }
    
    document.getElementById('checkout-btn').disabled = false;

    cart.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>Qty: ${item.quantity}</p>
            </div>
            <div class="cart-item-price">
                $${(item.price * item.quantity).toFixed(2)}
            </div>
        `;
        checkoutItems.appendChild(itemEl);
    });

    checkoutTotal.textContent = `$${calculateTotal().toFixed(2)}`;
}

function setupCheckoutForm() {
    const form = document.getElementById('checkout-form');
    const btn = document.getElementById('checkout-btn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (cart.length === 0) return;

        btn.textContent = 'Processing...';
        btn.disabled = true;

        const formData = new FormData(form);
        const requestData = {
            cart_items: cart,
            total_amount: calculateTotal(),
            email: formData.get('email'),
            payment_method: formData.get('payment_method')
        };

        try {
            const response = await fetch(`${API_URL}/process-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });

            const result = await response.json();
            
            if (result.status === 'success') {
                showNotification(result.message);
                cart = [];
                saveCart();
                updateCartCount();
                renderCheckoutCart();
                form.reset();
            }
        } catch (error) {
            console.error('Payment Error:', error);
            showNotification('Payment failed. Please try again.');
        } finally {
            btn.textContent = 'Complete Purchase';
            btn.disabled = false;
        }
    });
}

// Contact Form Logic
function setupContactForm() {
    const form = document.getElementById('contact-form');
    const btn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        btn.textContent = 'Sending...';
        btn.disabled = true;

        const formData = new FormData(form);
        const requestData = {
            name: formData.get('name'),
            email: formData.get('email'),
            subject: formData.get('subject'),
            message: formData.get('message')
        };

        try {
            const response = await fetch(`${API_URL}/contact-submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });

            const result = await response.json();
            
            if (result.status === 'success') {
                showNotification(result.message);
                form.reset();
            }
        } catch (error) {
            console.error('Contact Error:', error);
            showNotification('Failed to send message.');
        } finally {
            btn.textContent = 'Send Inquiry';
            btn.disabled = false;
        }
    });
}

// Chat UI & Logic
function setupChat() {
    const fab = document.getElementById('chat-fab');
    const windowEl = document.getElementById('chat-window');
    const closeBtn = document.getElementById('chat-close');
    const input = document.getElementById('chat-input-field');
    const sendBtn = document.getElementById('chat-send');

    if (!fab || !windowEl) return;

    fab.addEventListener('click', () => {
        windowEl.classList.add('open');
        if(document.getElementById('chat-messages').children.length === 0) {
             appendChatMessage("Welcome to AURELIA. I am your personal concierge. How may I assist you with our collection today?", 'bot');
        }
    });

    closeBtn.addEventListener('click', () => {
        windowEl.classList.remove('open');
    });

    const sendMessage = async () => {
        const text = input.value.trim();
        if (!text) return;

        appendChatMessage(text, 'user');
        input.value = '';

        try {
            const response = await fetch(`${API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });

            const result = await response.json();
            setTimeout(() => {
                appendChatMessage(result.response, 'bot');
            }, 500); // slight delay for realism
            
        } catch (error) {
            console.error('Chat Error:', error);
            appendChatMessage("I'm currently experiencing a connection issue. Please try again shortly.", 'bot');
        }
    };

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

function appendChatMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    const msgEl = document.createElement('div');
    msgEl.className = `chat-message ${sender}`;
    msgEl.textContent = text;
    
    container.appendChild(msgEl);
    container.scrollTop = container.scrollHeight;
}

// Notification System
function showNotification(message) {
    let notif = document.getElementById('notification');
    if (!notif) {
        notif = document.createElement('div');
        notif.id = 'notification';
        notif.className = 'notification';
        document.body.appendChild(notif);
    }
    
    notif.textContent = message;
    notif.classList.add('show');
    
    setTimeout(() => {
        notif.classList.remove('show');
    }, 3000);
}
