let menu = document.querySelector('#menu-bar');
let navbar = document.querySelector('.navbar');

// Create notification div
const notification = document.createElement('div');
notification.className = 'cart-notification';
document.body.appendChild(notification);

// Handle smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const section = document.querySelector(this.getAttribute('href'));
        if (section) {
            section.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

menu.onclick = () => {
    menu.classList.toggle('fa-times');
    navbar.classList.toggle('active');
}

window.onscroll = () => {
    menu.classList.remove('fa-times');
    navbar.classList.remove('active');
}

// Show notification
function showNotification(message) {
    notification.textContent = message;
    notification.classList.add('show');
    setTimeout(() => {
        notification.classList.remove('show');
    }, 2000);
}

// --- Cart functionality ---
const CART_KEY = 'project1_cart_v1';

function getCart(){
    try{
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    }catch(e){
        return [];
    }
}

function saveCart(cart){
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatPrice(n){
    return '$' + Number(n).toFixed(2);
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const countEl = document.querySelector('.cart-count');
    if (countEl) {
        countEl.textContent = count;
    }
}

function renderCart(){
    const cart = getCart();
    const list = document.querySelector('.cart-items');
    const totalEl = document.querySelector('.cart-total');
    if(!list) return;
    list.innerHTML = '';
    let total = 0;
    updateCartCount();
    cart.forEach((item, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <div style="font-size:1.4rem;color:#666">Qty: ${item.qty}</div>
            </div>
            <div style="text-align:right">
                <div style="font-weight:700">${formatPrice(item.price * item.qty)}</div>
                <button data-index="${idx}" class="remove-item" style="margin-top:.5rem;padding:.4rem .6rem;border:.1rem solid #ccc;background:#fff;cursor:pointer">Remove</button>
            </div>
        `;
        list.appendChild(li);
        total += item.price * item.qty;
    });
    totalEl.textContent = 'Total: ' + formatPrice(total);

    // bind remove buttons
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.onclick = (e) =>{
            const idx = Number(btn.getAttribute('data-index'));
            const cart = getCart();
            cart.splice(idx,1);
            saveCart(cart);
            renderCart();
            showNotification('Item removed from cart');
        }
    });
}

function addToCart(name, price){
    const cart = getCart();
    const existing = cart.find(i => i.name === name);
    if(existing){ existing.qty += 1; }
    else { cart.push({name, price: Number(price), qty:1}); }
    saveCart(cart);
    renderCart();
}

document.addEventListener('DOMContentLoaded', ()=>{
    renderCart();

    // bind order-now buttons
    document.querySelectorAll('a.btn[data-name][data-price]').forEach(btn => {
        btn.addEventListener('click', e => {
            e.preventDefault();
            const name = btn.getAttribute('data-name');
            const price = btn.getAttribute('data-price');
            addToCart(name, price);
            // Show notification and update button text
            showNotification(name + ' added to cart!');
            btn.textContent = 'added';
            setTimeout(()=> btn.textContent = 'order now', 800);
        });
    });

    // place order (validate order details first)
    const placeOrder = document.getElementById('place-order');
    if(placeOrder){
        placeOrder.addEventListener('click', ()=>{
            const cart = getCart();
            if(cart.length === 0){ alert('Your cart is empty'); return; }

            const orderForm = document.getElementById('order-form');
            if(orderForm){
                const nameEl = document.getElementById('cust-name');
                const addrEl = document.getElementById('cust-address');
                const phoneEl = document.getElementById('cust-phone');
                const name = nameEl ? nameEl.value.trim() : '';
                const address = addrEl ? addrEl.value.trim() : '';
                const phone = phoneEl ? phoneEl.value.trim() : '';

                if(!name || !address || !phone){
                    // scroll to order section and focus first empty field
                    const orderSection = document.getElementById('Order');
                    if(orderSection) orderSection.scrollIntoView({behavior: 'smooth'});
                    showNotification('Please fill your name, address and phone before placing the order.');
                    if(!name && nameEl) nameEl.focus();
                    else if(!address && addrEl) addrEl.focus();
                    else if(!phone && phoneEl) phoneEl.focus();
                    return;
                }

                // All details present — process the order (same as form submit)
                console.log('Order details', {name, address, phone, cart});
                alert('Thanks ' + name + '! Your order has been received.');
                orderForm.reset();
                localStorage.removeItem(CART_KEY);
                renderCart();
            }else{
                // no order form on page — fallback to quick confirmation
                alert('Order placed! We will contact you shortly.');
                localStorage.removeItem(CART_KEY);
                renderCart();
            }
        });
    }

    const clearBtn = document.getElementById('clear-cart');
    if(clearBtn){
        clearBtn.addEventListener('click', ()=>{
            if(confirm('Clear cart?')){
                localStorage.removeItem(CART_KEY);
                renderCart();
            }
        });
    }

    // order form submit
    const orderForm = document.getElementById('order-form');
    if(orderForm){
        orderForm.addEventListener('submit', (e)=>{
            e.preventDefault();
            const name = document.getElementById('cust-name').value.trim();
            const address = document.getElementById('cust-address').value.trim();
            const phone = document.getElementById('cust-phone').value.trim();
            const cart = getCart();
            if(cart.length === 0){ alert('Your cart is empty'); return; }
            // fake order processing
            console.log('Order details', {name, address, phone, cart});
            alert('Thanks ' + name + '! Your order has been received.');
            orderForm.reset();
            localStorage.removeItem(CART_KEY);
            renderCart();
        });
    }

    /* ---------------------- Auth (signup/login) ---------------------- */
    const USERS_KEY = 'project1_users_v1';
    const CURRENT_KEY = 'project1_current_user';

    function getUsers(){
        try{ return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
        catch(e){ return []; }
    }
    function saveUsers(u){ localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

    function validateEmail(email){ return /^\S+@\S+\.\S+$/.test(email); }
    function validatePhone(phone){ return /^\d{10}$/.test(phone); }
    function validateUsername(u){ return /^[a-zA-Z0-9._-]{3,20}$/.test(u); }
    function validatePassword(p){ return p && p.length >= 6; }

    function clearErrors(form){ form.querySelectorAll('.error').forEach(el => el.textContent = ''); }

    // tab switching in auth section
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', ()=>{
            document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
            btn.classList.add('active');
            const target = btn.getAttribute('data-target');
            document.querySelectorAll('.auth-forms .form').forEach(f=>f.classList.remove('active'));
            const t = document.getElementById(target + '-form');
            if(t) t.classList.add('active');
        });
    });

    // handle account button and auth panel (open inline, no page jump)
    const authPanel = document.getElementById('auth-panel');
    function openAuthPanel(tab = 'login'){
        if(!authPanel) return;
        authPanel.classList.add('open');
        authPanel.setAttribute('aria-hidden','false');
        const btn = document.querySelector('.tab-btn[data-target="' + tab + '"]');
        if(btn) btn.click();
        // mark account button expanded
        const accountBtn = document.querySelector('.account-btn');
        if(accountBtn) accountBtn.setAttribute('aria-expanded','true');
    }
    function closeAuthPanel(){
        if(!authPanel) return;
        authPanel.classList.remove('open');
        authPanel.setAttribute('aria-hidden','true');
        const accountBtn = document.querySelector('.account-btn');
        if(accountBtn) accountBtn.setAttribute('aria-expanded','false');
    }

    const accountBtn = document.querySelector('.account-btn');
    if(accountBtn){
        accountBtn.addEventListener('click', (e)=>{
            e.preventDefault();
            if(authPanel && authPanel.classList.contains('open')) closeAuthPanel();
            else openAuthPanel('login');
        });
    }

    // close button inside panel
    const authClose = document.querySelector('.auth-panel .close-btn');
    if(authClose) authClose.addEventListener('click', ()=> closeAuthPanel());

    // click outside to close
    document.addEventListener('click', (e)=>{
        if(!authPanel || !authPanel.classList.contains('open')) return;
        const card = authPanel.querySelector('.auth-card');
        if(card && !card.contains(e.target)){
            if(e.target.closest('.account-btn')) return;
            closeAuthPanel();
        }
    });

    // escape to close
    document.addEventListener('keydown', (e)=>{
        if(e.key === 'Escape') closeAuthPanel();
    });

    // switch links inside forms
    document.querySelectorAll('.switch-to-signup').forEach(a => {
        a.addEventListener('click', (e)=>{ e.preventDefault(); const btn = document.querySelector('.tab-btn[data-target="signup"]'); if(btn) btn.click(); });
    });
    document.querySelectorAll('.switch-to-login').forEach(a => {
        a.addEventListener('click', (e)=>{ e.preventDefault(); const btn = document.querySelector('.tab-btn[data-target="login"]'); if(btn) btn.click(); });
    });

    // Signup
    const signupForm = document.getElementById('signup-form');
    if(signupForm){
        signupForm.addEventListener('submit', (e)=>{
            e.preventDefault();
            clearErrors(signupForm);
            const username = document.getElementById('signup-username').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const phone = document.getElementById('signup-phone').value.trim();
            const password = document.getElementById('signup-password').value;
            const passwordConfirm = document.getElementById('signup-password-confirm').value;

            let ok = true;
            if(!validateUsername(username)){
                document.getElementById('signup-username-error').textContent = 'Username: 3-20 chars, letters/numbers/._- allowed';
                ok = false;
            }
            if(!validateEmail(email)){
                document.getElementById('signup-email-error').textContent = 'Enter a valid email address';
                ok = false;
            }
            if(!validatePhone(phone)){
                document.getElementById('signup-phone-error').textContent = 'Phone must be 10 digits';
                ok = false;
            }
            if(!validatePassword(password)){
                document.getElementById('signup-password-error').textContent = 'Password must be at least 6 characters';
                ok = false;
            }
            if(password !== passwordConfirm){
                document.getElementById('signup-password-confirm-error').textContent = 'Passwords do not match';
                ok = false;
            }

            if(!ok) return;

            const users = getUsers();
            if(users.find(u => u.username.toLowerCase() === username.toLowerCase())){
                document.getElementById('signup-username-error').textContent = 'Username already taken';
                return;
            }
            if(users.find(u => u.email.toLowerCase() === email.toLowerCase())){
                document.getElementById('signup-email-error').textContent = 'Email already registered';
                return;
            }

            users.push({username, email, phone, password});
            saveUsers(users);
            showNotification('Account created — you can now log in');
            // switch to login tab and prefill identifier
            const loginBtn = document.querySelector('.tab-btn[data-target="login"]');
            if(loginBtn) loginBtn.click();
            document.getElementById('login-identifier').value = username;
            signupForm.reset();
        });
    }

    // Login
    const loginForm = document.getElementById('login-form');
    function updateAuthUI(){
        const current = JSON.parse(localStorage.getItem(CURRENT_KEY) || 'null');
    const accountBtn = document.querySelector('.account-btn');
        if(current && current.username){
            // hide login/signup and show logout
            if(accountBtn) accountBtn.style.display = 'none';
            let exist = document.querySelector('.logout-link');
            if(!exist){
                const a = document.createElement('a');
                a.href = '#';
                a.className = 'logout-link';
                a.textContent = 'Logout (' + current.username + ')';
                a.addEventListener('click',(e)=>{ e.preventDefault(); localStorage.removeItem(CURRENT_KEY); updateAuthUI(); showNotification('Logged out'); });
                const cart = document.querySelector('.cart-link');
                if(cart) cart.parentNode.insertBefore(a, cart);
            }else{
                exist.textContent = 'Logout (' + current.username + ')';
                exist.style.display = 'inline-block';
            }
        }else{
            if(accountBtn) accountBtn.style.display = '';
            const exist = document.querySelector('.logout-link');
            if(exist) exist.style.display = 'none';
        }
    }
    updateAuthUI();

    if(loginForm){
        loginForm.addEventListener('submit', (e)=>{
            e.preventDefault();
            clearErrors(loginForm);
            const identifier = document.getElementById('login-identifier').value.trim();
            const password = document.getElementById('login-password').value;
            if(!identifier){ document.getElementById('login-identifier-error').textContent = 'Enter username or email'; return; }
            if(!password){ document.getElementById('login-password-error').textContent = 'Enter password'; return; }

            const users = getUsers();
            const user = users.find(u => (u.username.toLowerCase() === identifier.toLowerCase()) || (u.email.toLowerCase() === identifier.toLowerCase()));
            if(!user){ document.getElementById('login-identifier-error').textContent = 'User not found'; return; }
            if(user.password !== password){ document.getElementById('login-password-error').textContent = 'Incorrect password'; return; }

            localStorage.setItem(CURRENT_KEY, JSON.stringify({username: user.username, email: user.email}));
            showNotification('Welcome back, ' + user.username);
            loginForm.reset();
            updateAuthUI();
        });
    }
});