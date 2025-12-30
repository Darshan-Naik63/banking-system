// Dashboard JavaScript

// Check authentication
const userId = checkAuth();
if (!userId) {
    window.location.href = 'index.html';
}

// Load dashboard data
function loadDashboard() {
    const user = db.getUserById(userId);
    const account = db.getAccountByUserId(userId);

    if (!user || !account) {
        logout();
        return;
    }

    // Update user info
    document.getElementById('user-name').textContent = user.fullName;
    document.getElementById('balance').textContent = formatCurrency(account.balance);
    document.getElementById('account-number').textContent = account.accountNumber;
    document.getElementById('account-type').textContent = account.accountType;
    document.getElementById('user-email').textContent = user.email;
    document.getElementById('user-phone').textContent = user.phone;
    document.getElementById('account-status').textContent = account.status;

    // Update date
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-IN', options);

    // Load recent transactions
    loadRecentTransactions();
}

function loadRecentTransactions() {
    const account = db.getAccountByUserId(userId);
    const transactions = db.getTransactionsByAccountId(account.accountId);
    const container = document.getElementById('recent-transactions');

    if (transactions.length === 0) {
        container.innerHTML = '<p class="no-data">No transactions yet</p>';
        return;
    }

    // Show only last 5 transactions
    const recentTransactions = transactions.slice(0, 5);

    let html = '<div class="transaction-items">';
    recentTransactions.forEach(trans => {
        const isCredit = trans.toAccountId === account.accountId;
        const icon = trans.type === 'Deposit' ? '📥' : trans.type === 'Withdrawal' ? '📤' : '💸';
        const amountClass = isCredit ? 'credit' : 'debit';
        const sign = isCredit ? '+' : '-';

        html += `
            <div class="transaction-item">
                <div class="trans-icon">${icon}</div>
                <div class="trans-details">
                    <div class="trans-desc">${trans.description}</div>
                    <div class="trans-date">${formatDate(trans.date)}</div>
                </div>
                <div class="trans-amount ${amountClass}">
                    ${sign}₹${formatCurrency(trans.amount)}
                </div>
            </div>
        `;
    });
    html += '</div>';

    container.innerHTML = html;
}

// Deposit modal
function showDepositModal() {
    showModal('depositModal');
}

document.getElementById('depositForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const amount = parseFloat(document.getElementById('deposit-amount').value);
    const description = document.getElementById('deposit-description').value;
    const messageDiv = document.getElementById('deposit-message');

    if (amount <= 0) {
        showMessage(messageDiv, 'Invalid amount', 'error');
        return;
    }

    const account = getCurrentUserAccount();
    const result = db.deposit(account.accountId, amount, description);

    if (result.success) {
        showMessage(messageDiv, result.message, 'success');
        setTimeout(() => {
            closeModal('depositModal');
            loadDashboard();
        }, 1500);
    } else {
        showMessage(messageDiv, result.message, 'error');
    }
});

// Withdraw modal
function showWithdrawModal() {
    showModal('withdrawModal');
}

document.getElementById('withdrawForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const amount = parseFloat(document.getElementById('withdraw-amount').value);
    const description = document.getElementById('withdraw-description').value;
    const messageDiv = document.getElementById('withdraw-message');

    if (amount <= 0) {
        showMessage(messageDiv, 'Invalid amount', 'error');
        return;
    }

    const account = getCurrentUserAccount();
    const result = db.withdraw(account.accountId, amount, description);

    if (result.success) {
        showMessage(messageDiv, result.message, 'success');
        setTimeout(() => {
            closeModal('withdrawModal');
            loadDashboard();
        }, 1500);
    } else {
        showMessage(messageDiv, result.message, 'error');
    }
});

// Load dashboard on page load
loadDashboard();
