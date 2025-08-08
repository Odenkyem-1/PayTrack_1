// Payment Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const backBtn = document.getElementById('backBtn');
    const addMoneyBtn = document.getElementById('addMoneyBtn');
    const walletBalance = document.getElementById('walletBalance');
    const transactionsList = document.getElementById('transactionsList');
    const addMoneyModal = document.getElementById('addMoneyModal');
    const paymentMethodModal = document.getElementById('paymentMethodModal');
    const addMoneyForm = document.getElementById('addMoneyForm');
    const paymentMethodForm = document.getElementById('paymentMethodForm');
    
    // Quick action buttons
    const topUpBtn = document.getElementById('topUpBtn');
    const sendMoneyBtn = document.getElementById('sendMoneyBtn');
    const withdrawBtn = document.getElementById('withdrawBtn');
    const payBillsBtn = document.getElementById('payBillsBtn');
    
    // Payment method buttons
    const mobileMoneyBtn = document.getElementById('mobileMoneyBtn');
    const cardBtn = document.getElementById('cardBtn');
    const bankBtn = document.getElementById('bankBtn');
    const cashBtn = document.getElementById('cashBtn');
    
    // Modal close buttons
    const closeAddMoneyModal = document.getElementById('closeAddMoneyModal');
    const closePaymentMethodModal = document.getElementById('closePaymentMethodModal');
    const cancelAddMoney = document.getElementById('cancelAddMoney');
    const cancelPaymentMethod = document.getElementById('cancelPaymentMethod');
    
    // Form submit buttons
    const confirmAddMoney = document.getElementById('confirmAddMoney');
    const savePaymentMethod = document.getElementById('savePaymentMethod');
    
    // Navigation functions
    function goBack() {
        window.history.back();
    }
    
    // Back button functionality
    backBtn.addEventListener('click', goBack);
    
    // Initialize wallet data
    function initWallet() {
        const walletData = localStorage.getItem('paytrack_wallet');
        if (walletData) {
            const data = JSON.parse(walletData);
            updateWalletBalance(data.balance);
            loadTransactions(data.transactions || []);
        } else {
            // Initialize with default data
            const defaultWallet = {
                balance: 0.00,
                transactions: [],
                paymentMethods: [
                    { type: 'mobile-money', name: 'Mobile Money', status: 'active' },
                    { type: 'cash', name: 'Cash Payment', status: 'active' }
                ]
            };
            localStorage.setItem('paytrack_wallet', JSON.stringify(defaultWallet));
            updateWalletBalance(defaultWallet.balance);
            loadTransactions(defaultWallet.transactions);
        }
    }
    
    // Update wallet balance display
    function updateWalletBalance(balance) {
        walletBalance.textContent = balance.toFixed(2);
        walletBalance.parentElement.classList.add('balance-update');
        setTimeout(() => {
            walletBalance.parentElement.classList.remove('balance-update');
        }, 500);
    }
    
    // Load transactions
    function loadTransactions(transactions) {
        if (transactions.length === 0) {
            transactionsList.innerHTML = `
                <div class="no-transactions">
                    <i class="fas fa-receipt"></i>
                    <h3>No transactions yet</h3>
                    <p>Your transaction history will appear here</p>
                </div>
            `;
            return;
        }
        
        transactionsList.innerHTML = '';
        transactions.forEach(transaction => {
            const transactionItem = createTransactionItem(transaction);
            transactionsList.appendChild(transactionItem);
        });
    }
    
    // Create transaction item
    function createTransactionItem(transaction) {
        const item = document.createElement('div');
        item.className = 'transaction-item';
        
        const iconClass = transaction.type === 'credit' ? 'credit' : 'debit';
        const iconType = transaction.type === 'credit' ? 'plus' : 'minus';
        
        item.innerHTML = `
            <div class="transaction-icon ${iconClass}">
                <i class="fas fa-${iconType}"></i>
            </div>
            <div class="transaction-info">
                <h4>${transaction.description}</h4>
                <p>${transaction.date}</p>
            </div>
            <div class="transaction-amount ${iconClass}">
                ${transaction.type === 'credit' ? '+' : '-'}₵${transaction.amount.toFixed(2)}
            </div>
        `;
        
        return item;
    }
    
    // Add money to wallet
    function addMoneyToWallet(amount, method, phoneNumber = '') {
        const walletData = JSON.parse(localStorage.getItem('paytrack_wallet') || '{"balance": 0, "transactions": []}');
        
        // Update balance
        walletData.balance += parseFloat(amount);
        
        // Add transaction
        const transaction = {
            id: Date.now(),
            type: 'credit',
            amount: parseFloat(amount),
            description: `Added money via ${method}`,
            date: new Date().toLocaleDateString('en-GH', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }),
            method: method,
            phoneNumber: phoneNumber
        };
        
        walletData.transactions.unshift(transaction);
        
        // Keep only last 50 transactions
        if (walletData.transactions.length > 50) {
            walletData.transactions = walletData.transactions.slice(0, 50);
        }
        
        // Save to localStorage
        localStorage.setItem('paytrack_wallet', JSON.stringify(walletData));
        
        // Update UI
        updateWalletBalance(walletData.balance);
        loadTransactions(walletData.transactions);
        
        return transaction;
    }
    
    // Show notification
    function showNotification(message, type = 'success') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
            color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460'};
            border: 1px solid ${type === 'success' ? '#c3e6cb' : type === 'error' ? '#f5c6cb' : '#bee5eb'};
            border-radius: 8px;
            padding: 1rem;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            max-width: 400px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            animation: slideInRight 0.3s ease;
        `;
        
        // Add animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                flex: 1;
            }
            .notification-close {
                background: none;
                border: none;
                cursor: pointer;
                color: inherit;
                font-size: 0.9rem;
            }
        `;
        document.head.appendChild(style);
        
        // Add to page
        document.body.appendChild(notification);
        
        // Close button functionality
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.remove();
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }
    
    // Modal functions
    function openModal(modal) {
        modal.style.display = 'flex';
    }
    
    function closeModal(modal) {
        modal.style.display = 'none';
    }
    
    // Add money button
    addMoneyBtn.addEventListener('click', () => {
        openModal(addMoneyModal);
    });
    
    // Quick action buttons
    topUpBtn.addEventListener('click', () => {
        openModal(addMoneyModal);
    });
    
    sendMoneyBtn.addEventListener('click', () => {
        showNotification('Send money feature coming soon!', 'info');
    });
    
    withdrawBtn.addEventListener('click', () => {
        showNotification('Withdraw feature coming soon!', 'info');
    });
    
    payBillsBtn.addEventListener('click', () => {
        showNotification('Pay bills feature coming soon!', 'info');
    });
    
    // Payment method buttons
    mobileMoneyBtn.addEventListener('click', () => {
        showNotification('Mobile Money is already active', 'info');
    });
    
    cardBtn.addEventListener('click', () => {
        document.getElementById('paymentMethodTitle').textContent = 'Add Credit/Debit Card';
        openModal(paymentMethodModal);
    });
    
    bankBtn.addEventListener('click', () => {
        document.getElementById('paymentMethodTitle').textContent = 'Add Bank Account';
        openModal(paymentMethodModal);
    });
    
    cashBtn.addEventListener('click', () => {
        showNotification('Cash payment is already active', 'info');
    });
    
    // Modal close buttons
    closeAddMoneyModal.addEventListener('click', () => closeModal(addMoneyModal));
    closePaymentMethodModal.addEventListener('click', () => closeModal(paymentMethodModal));
    cancelAddMoney.addEventListener('click', () => closeModal(addMoneyModal));
    cancelPaymentMethod.addEventListener('click', () => closeModal(paymentMethodModal));
    
    // Close modals when clicking outside
    addMoneyModal.addEventListener('click', (e) => {
        if (e.target === addMoneyModal) {
            closeModal(addMoneyModal);
        }
    });
    
    paymentMethodModal.addEventListener('click', (e) => {
        if (e.target === paymentMethodModal) {
            closeModal(paymentMethodModal);
        }
    });
    
    // Add money form submission
    addMoneyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const amount = parseFloat(formData.get('amount'));
        const paymentMethod = formData.get('paymentMethod');
        const phoneNumber = formData.get('phoneNumber');
        
        if (amount <= 0) {
            showNotification('Please enter a valid amount', 'error');
            return;
        }
        
        // Show loading state
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;
        
        // Simulate payment processing
        setTimeout(() => {
            try {
                const transaction = addMoneyToWallet(amount, paymentMethod, phoneNumber);
                
                showNotification(`Successfully added ₵${amount.toFixed(2)} to your wallet!`, 'success');
                
                // Reset form
                this.reset();
                closeModal(addMoneyModal);
                
            } catch (error) {
                showNotification('Failed to add money. Please try again.', 'error');
            } finally {
                // Reset button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }, 2000);
    });
    
    // Payment method form submission
    paymentMethodForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const methodName = formData.get('methodName');
        const methodType = formData.get('methodType');
        const accountNumber = formData.get('accountNumber');
        const accountName = formData.get('accountName');
        
        // Show loading state
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        submitBtn.disabled = true;
        
        // Simulate saving payment method
        setTimeout(() => {
            try {
                // Save payment method to localStorage
                const walletData = JSON.parse(localStorage.getItem('paytrack_wallet') || '{"balance": 0, "transactions": [], "paymentMethods": []}');
                
                const newMethod = {
                    type: methodType,
                    name: methodName,
                    accountNumber: accountNumber,
                    accountName: accountName,
                    status: 'active'
                };
                
                walletData.paymentMethods.push(newMethod);
                localStorage.setItem('paytrack_wallet', JSON.stringify(walletData));
                
                showNotification('Payment method added successfully!', 'success');
                
                // Reset form
                this.reset();
                closeModal(paymentMethodModal);
                
            } catch (error) {
                showNotification('Failed to add payment method. Please try again.', 'error');
            } finally {
                // Reset button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }, 1500);
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Escape to close modals
        if (e.key === 'Escape') {
            if (addMoneyModal.style.display === 'flex') {
                closeModal(addMoneyModal);
            }
            if (paymentMethodModal.style.display === 'flex') {
                closeModal(paymentMethodModal);
            }
        }
    });
    
    // Initialize page
    initWallet();
    
    // Add click animations to payment method items
    const paymentMethodItems = document.querySelectorAll('.payment-method-item');
    paymentMethodItems.forEach(item => {
        item.addEventListener('click', function() {
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
    
    // Add click animations to quick action buttons
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
});
