// Common app functions

// Check if user is logged in
function checkAuth() {
    const userId = sessionStorage.getItem('currentUserId');
    if (!userId) {
        window.location.href = 'index.html';
        return null;
    }
    return parseInt(userId);
}

// Logout function
function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// Format currency
function formatCurrency(amount) {
    return parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-IN', options);
}

// Show message
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = 'message ' + type;
    element.style.display = 'block';

    // Auto hide after 5 seconds
    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

// Modal functions
function showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    // Clear form if exists
    const form = document.getElementById(modalId).querySelector('form');
    if (form) {
        form.reset();
        const messageDiv = form.querySelector('.message');
        if (messageDiv) {
            messageDiv.style.display = 'none';
        }
    }
}

// Close modal when clicking outside
window.onclick = function (event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// Get current user account
function getCurrentUserAccount() {
    const userId = checkAuth();
    if (!userId) return null;

    return db.getAccountByUserId(userId);
}
