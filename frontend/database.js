// Database simulation using localStorage
// This simulates SQL database operations

class BankDatabase {
    constructor() {
        this.initializeDatabase();
    }

    // Initialize database with demo data
    initializeDatabase() {
        if (!localStorage.getItem('users')) {
            const demoUsers = [
                {
                    userId: 1,
                    fullName: 'Demo User',
                    email: 'demo@bank.com',
                    password: 'demo123', // In production, this should be hashed
                    phone: '9876543210',
                    createdAt: new Date().toISOString()
                },
                {
                    userId: 2,
                    fullName: 'John Doe',
                    email: 'john@bank.com',
                    password: 'john123',
                    phone: '9876543211',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('users', JSON.stringify(demoUsers));
        }

        if (!localStorage.getItem('accounts')) {
            const demoAccounts = [
                {
                    accountId: 1,
                    userId: 1,
                    accountNumber: 'ACC0000000001',
                    accountType: 'Savings',
                    balance: 50000.00,
                    status: 'Active',
                    createdAt: new Date().toISOString()
                },
                {
                    accountId: 2,
                    userId: 2,
                    accountNumber: 'ACC0000000002',
                    accountType: 'Current',
                    balance: 75000.00,
                    status: 'Active',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('accounts', JSON.stringify(demoAccounts));
        }

        if (!localStorage.getItem('transactions')) {
            const demoTransactions = [
                {
                    transactionId: 1,
                    fromAccountId: null,
                    toAccountId: 1,
                    type: 'Deposit',
                    amount: 50000.00,
                    description: 'Initial deposit',
                    date: new Date().toISOString(),
                    status: 'Success'
                },
                {
                    transactionId: 2,
                    fromAccountId: null,
                    toAccountId: 2,
                    type: 'Deposit',
                    amount: 75000.00,
                    description: 'Initial deposit',
                    date: new Date().toISOString(),
                    status: 'Success'
                }
            ];
            localStorage.setItem('transactions', JSON.stringify(demoTransactions));
            localStorage.setItem('transactionCounter', '2');
        }

        if (!localStorage.getItem('userCounter')) {
            localStorage.setItem('userCounter', '2');
        }

        if (!localStorage.getItem('accountCounter')) {
            localStorage.setItem('accountCounter', '2');
        }
    }

    // User operations
    getUsers() {
        return JSON.parse(localStorage.getItem('users') || '[]');
    }

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(user => user.email === email);
    }

    getUserById(userId) {
        const users = this.getUsers();
        return users.find(user => user.userId === userId);
    }

    createUser(userData) {
        const users = this.getUsers();
        let counter = parseInt(localStorage.getItem('userCounter')) + 1;

        const newUser = {
            userId: counter,
            fullName: userData.fullName,
            email: userData.email,
            password: userData.password, // In production, hash this
            phone: userData.phone,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('userCounter', counter.toString());

        return newUser;
    }

    // Account operations
    getAccounts() {
        return JSON.parse(localStorage.getItem('accounts') || '[]');
    }

    getAccountByUserId(userId) {
        const accounts = this.getAccounts();
        return accounts.find(account => account.userId === userId);
    }

    getAccountByNumber(accountNumber) {
        const accounts = this.getAccounts();
        return accounts.find(account => account.accountNumber === accountNumber);
    }

    createAccount(userId, accountType = 'Savings') {
        const accounts = this.getAccounts();
        let counter = parseInt(localStorage.getItem('accountCounter')) + 1;

        const newAccount = {
            accountId: counter,
            userId: userId,
            accountNumber: 'ACC' + counter.toString().padStart(10, '0'),
            accountType: accountType,
            balance: 1000.00, // Initial bonus
            status: 'Active',
            createdAt: new Date().toISOString()
        };

        accounts.push(newAccount);
        localStorage.setItem('accounts', JSON.stringify(accounts));
        localStorage.setItem('accountCounter', counter.toString());

        return newAccount;
    }

    updateAccountBalance(accountId, newBalance) {
        const accounts = this.getAccounts();
        const accountIndex = accounts.findIndex(acc => acc.accountId === accountId);

        if (accountIndex !== -1) {
            accounts[accountIndex].balance = newBalance;
            localStorage.setItem('accounts', JSON.stringify(accounts));
            return true;
        }
        return false;
    }

    // Transaction operations
    getTransactions() {
        return JSON.parse(localStorage.getItem('transactions') || '[]');
    }

    getTransactionsByAccountId(accountId) {
        const transactions = this.getTransactions();
        return transactions.filter(trans =>
            trans.fromAccountId === accountId || trans.toAccountId === accountId
        ).sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    createTransaction(transactionData) {
        const transactions = this.getTransactions();
        let counter = parseInt(localStorage.getItem('transactionCounter')) + 1;

        const newTransaction = {
            transactionId: counter,
            fromAccountId: transactionData.fromAccountId || null,
            toAccountId: transactionData.toAccountId || null,
            type: transactionData.type,
            amount: parseFloat(transactionData.amount),
            description: transactionData.description,
            date: new Date().toISOString(),
            status: 'Success'
        };

        transactions.push(newTransaction);
        localStorage.setItem('transactions', JSON.stringify(transactions));
        localStorage.setItem('transactionCounter', counter.toString());

        return newTransaction;
    }

    // Transfer money between accounts
    transferMoney(fromAccountId, toAccountNumber, amount, description) {
        const fromAccount = this.getAccounts().find(acc => acc.accountId === fromAccountId);
        const toAccount = this.getAccountByNumber(toAccountNumber);

        if (!fromAccount) {
            return { success: false, message: 'Sender account not found' };
        }

        if (!toAccount) {
            return { success: false, message: 'Recipient account not found' };
        }

        if (fromAccount.accountId === toAccount.accountId) {
            return { success: false, message: 'Cannot transfer to same account' };
        }

        if (fromAccount.balance < amount) {
            return { success: false, message: 'Insufficient balance' };
        }

        // Update balances
        this.updateAccountBalance(fromAccount.accountId, fromAccount.balance - amount);
        this.updateAccountBalance(toAccount.accountId, toAccount.balance + amount);

        // Create transaction record
        this.createTransaction({
            fromAccountId: fromAccount.accountId,
            toAccountId: toAccount.accountId,
            type: 'Transfer',
            amount: amount,
            description: description
        });

        return { success: true, message: 'Transfer successful' };
    }

    // Deposit money
    deposit(accountId, amount, description) {
        const account = this.getAccounts().find(acc => acc.accountId === accountId);

        if (!account) {
            return { success: false, message: 'Account not found' };
        }

        this.updateAccountBalance(account.accountId, account.balance + amount);

        this.createTransaction({
            toAccountId: account.accountId,
            type: 'Deposit',
            amount: amount,
            description: description
        });

        return { success: true, message: 'Deposit successful' };
    }

    // Withdraw money
    withdraw(accountId, amount, description) {
        const account = this.getAccounts().find(acc => acc.accountId === accountId);

        if (!account) {
            return { success: false, message: 'Account not found' };
        }

        if (account.balance < amount) {
            return { success: false, message: 'Insufficient balance' };
        }

        this.updateAccountBalance(account.accountId, account.balance - amount);

        this.createTransaction({
            fromAccountId: account.accountId,
            type: 'Withdrawal',
            amount: amount,
            description: description
        });

        return { success: true, message: 'Withdrawal successful' };
    }
}

// Initialize database
const db = new BankDatabase();
