// Transactions JavaScript

// Check authentication
const userId = checkAuth();
if (!userId) {
    window.location.href = 'index.html';
}

let allTransactions = [];

// Load transactions
function loadTransactions() {
    const account = getCurrentUserAccount();

    if (!account) {
        logout();
        return;
    }

    allTransactions = db.getTransactionsByAccountId(account.accountId);
    displayTransactions(allTransactions);
}

function displayTransactions(transactions) {
    const container = document.getElementById('transactions-list');
    const account = getCurrentUserAccount();

    if (transactions.length === 0) {
        container.innerHTML = '<p class="no-data">No transactions found</p>';
        return;
    }

    let html = '';
    transactions.forEach(trans => {
        const isCredit = trans.toAccountId === account.accountId;
        const icon = trans.type === 'Deposit' ? '📥' : trans.type === 'Withdrawal' ? '📤' : '💸';
        const amountClass = isCredit ? 'credit' : 'debit';
        const sign = isCredit ? '+' : '-';

        // Get account numbers for display
        let accountInfo = '';
        if (trans.type === 'Transfer') {
            if (isCredit) {
                const fromAcc = db.getAccounts().find(a => a.accountId === trans.fromAccountId);
                accountInfo = fromAcc ? `From: ${fromAcc.accountNumber}` : 'From: Unknown';
            } else {
                const toAcc = db.getAccounts().find(a => a.accountId === trans.toAccountId);
                accountInfo = toAcc ? `To: ${toAcc.accountNumber}` : 'To: Unknown';
            }
        }

        html += `
            <div class="transaction-card">
                <div class="trans-header">
                    <div class="trans-icon-large">${icon}</div>
                    <div class="trans-info">
                        <h4>${trans.type}</h4>
                        <p class="trans-desc">${trans.description}</p>
                        ${accountInfo ? `<p class="trans-account">${accountInfo}</p>` : ''}
                    </div>
                    <div class="trans-amount-large ${amountClass}">
                        ${sign}₹${formatCurrency(trans.amount)}
                    </div>
                </div>
                <div class="trans-footer">
                    <span class="trans-date">${formatDate(trans.date)}</span>
                    <span class="trans-status ${trans.status.toLowerCase()}">${trans.status}</span>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// Filter transactions
function filterTransactions() {
    const filterType = document.getElementById('filter-type').value;

    if (filterType === 'all') {
        displayTransactions(allTransactions);
    } else {
        const filtered = allTransactions.filter(trans => trans.type === filterType);
        displayTransactions(filtered);
    }
}

// Load transactions on page load
loadTransactions();
