// Authentication JavaScript

function showLogin() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('loginTab').classList.add('active');
    document.getElementById('registerTab').classList.remove('active');
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('loginTab').classList.remove('active');
    document.getElementById('registerTab').classList.add('active');
}

// Login form handler
document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const messageDiv = document.getElementById('login-message');

    // Find user
    const user = db.getUserByEmail(email);

    if (!user) {
        showMessage(messageDiv, 'Invalid email or password', 'error');
        return;
    }

    if (user.password !== password) {
        showMessage(messageDiv, 'Invalid email or password', 'error');
        return;
    }

    // Login successful
    sessionStorage.setItem('currentUserId', user.userId);
    sessionStorage.setItem('currentUserName', user.fullName);

    showMessage(messageDiv, 'Login successful! Redirecting...', 'success');

    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1000);
});

// Register form handler
document.getElementById('registerForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const fullName = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    const messageDiv = document.getElementById('register-message');

    // Validation
    if (password !== confirmPassword) {
        showMessage(messageDiv, 'Passwords do not match', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage(messageDiv, 'Password must be at least 6 characters', 'error');
        return;
    }

    // Check if email already exists
    if (db.getUserByEmail(email)) {
        showMessage(messageDiv, 'Email already registered', 'error');
        return;
    }

    // Create user
    const newUser = db.createUser({
        fullName: fullName,
        email: email,
        password: password,
        phone: phone
    });

    // Create account for user
    db.createAccount(newUser.userId, 'Savings');

    showMessage(messageDiv, 'Registration successful! You can now login. Initial balance: ₹1000', 'success');

    // Clear form
    document.getElementById('registerForm').reset();

    // Switch to login tab after 2 seconds
    setTimeout(() => {
        showLogin();
    }, 2000);
});

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = 'message ' + type;
    element.style.display = 'block';
}
