document.addEventListener('DOMContentLoaded', () => {
    
    checkAuthStatus();
    
    
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});


function checkAuthStatus() {
    const currentUser = localStorage.getItem('currentUser');
    
    // If user is logged in and trying to access login/register page, redirect to calendar
    if (currentUser) {
        const path = window.location.pathname;
        if (path.includes('login.html') || path.includes('register.html')) {
            window.location.href = 'index.html';
        }
    } else {
        // If user is not logged in and trying to access calendar, redirect to login
        const path = window.location.pathname;
        if (path.includes('index.html') || path === '/' || path === '/CalendarApp/') {
            window.location.href = 'login.html';
        }
    }
}

/**
 * Handle user registration
 * @param {Event} e - Form submit event
 */
function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (!name || !email || !password || !confirmPassword) {
        showError('Please fill in all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        showError('Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        showError('Password must be at least 6 characters');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const existingUser = users.find(user => user.email === email);
    
    if (existingUser) {
        showError('User with this email already exists');
        return;
    }
    
    const newUser = {
        id: generateUserId(),
        name,
        email,
        password: hashPassword(password),
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showSuccess('Registration successful! Redirecting to login...');
    
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
}

/**
 * Handle user login
 * @param {Event} e - Form submit event
 */
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('remember')?.checked || false;
    
    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(user => user.email === email && user.password === hashPassword(password));
    
    if (!user) {
        showError('Invalid email or password');
        return;
    }
    
    const session = {
        userId: user.id,
        name: user.name,
        email: user.email,
        loggedInAt: new Date().toISOString(),
        expiresAt: rememberMe ? null : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours if not remember me
    };
    
    localStorage.setItem('currentUser', JSON.stringify(session));
    
    window.location.href = 'index.html';
}

/**
 
 * @param {string} message 
 */
function showError(message) {

    let errorElement = document.querySelector('.error-message');
    
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        
        const form = document.querySelector('.auth-form');
        if (form) {
            form.appendChild(errorElement);
        }
    }
    
    errorElement.textContent = message;
    errorElement.classList.add('show');
    
    setTimeout(() => {
        errorElement.classList.remove('show');
    }, 3000);
}

/**
 * Show success message
 * @param {string} message 
 */
function showSuccess(message) {

    let successElement = document.querySelector('.success-message');
    
    if (!successElement) {
        successElement = document.createElement('div');
        successElement.className = 'success-message';
        
        const form = document.querySelector('.auth-form');
        if (form) {
            form.appendChild(successElement);
        }
    }
    

    successElement.textContent = message;
    successElement.classList.add('show');
}

/**
 * @returns {string}
 */
function generateUserId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

/**
 * @param {string} password
 * @returns {string}
 */
function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString(16);
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}