// Transfer JavaScript

// Check authentication
const userId = checkAuth();
if (!userId) {
    window.location.href = 'index.html';
}

// Load transfer page
function loadTransferPage() {
    const account = getCurrentUserAccount();

    if (!account) {
        logout();
        return;
    }

    document.getElementById('available-balance').textContent = formatCurrency(account.balance);
    document.getElementById('my-account-number').textContent = account.accountNumber;
}

// Transfer form handler
document.getElementById('transferForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const toAccount = document.getElementById('to-account').value.trim();
    const amount = parseFloat(document.getElementById('transfer-amount').value);
    const description = document.getElementById('transfer-description').value;
    const messageDiv = document.getElementById('transfer-message');

    // Validation
    if (!toAccount) {
        showMessage(messageDiv, 'Please enter recipient account number', 'error');
        return;
    }

    if (amount <= 0) {
        showMessage(messageDiv, 'Invalid amount', 'error');
        return;
    }

    if (!description) {
        showMessage(messageDiv, 'Please enter description', 'error');
        return;
    }

    const account = getCurrentUserAccount();

    // Check if trying to transfer to own account
    if (toAccount === account.accountNumber) {
        showMessage(messageDiv, 'Cannot transfer to your own account', 'error');
        return;
    }

    // Perform transfer
    const result = db.transferMoney(account.accountId, toAccount, amount, description);

    if (result.success) {
        showMessage(messageDiv, result.message + '! Redirecting to dashboard...', 'success');

        // Clear form
        document.getElementById('transferForm').reset();

        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
    } else {
        showMessage(messageDiv, result.message, 'error');
    }
});

// Load page on load
loadTransferPage();
