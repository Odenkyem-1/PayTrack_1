// Personal Info Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const backBtn = document.getElementById('backBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const personalInfoForm = document.getElementById('personalInfoForm');
    const changePhotoBtn = document.querySelector('.change-photo-btn');
    const downloadDataBtn = document.querySelector('.option-btn:not(.delete-btn)');
    const deleteAccountBtn = document.querySelector('.delete-btn');

    // Navigation functions
    function goBack() {
        window.history.back();
    }

    function goToAccounts() {
        window.location.href = 'accounts.html';
    }

    // Back button functionality
    backBtn.addEventListener('click', goBack);
    cancelBtn.addEventListener('click', goBack);

    // Form submission handling
    personalInfoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(personalInfoForm);
        const data = Object.fromEntries(formData);
        
        // Validate form
        if (validateForm(data)) {
            // Show loading state
            const submitBtn = personalInfoForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
            submitBtn.disabled = true;
            
            // Simulate API call
            setTimeout(() => {
                // Save data to localStorage (in a real app, this would be an API call)
                saveUserData(data);
                
                // Trigger storage event for other pages to detect the change
                window.dispatchEvent(new StorageEvent('storage', {
                    key: 'paytrack_user_data',
                    newValue: JSON.stringify(data),
                    url: window.location.href
                }));
                
                // Show success message
                showNotification('Personal information updated successfully!', 'success');
                
                // Reset button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Add success animation
                personalInfoForm.classList.add('form-success');
                setTimeout(() => {
                    personalInfoForm.classList.remove('form-success');
                }, 500);
                
            }, 1500);
        }
    });

    // Form validation
    function validateForm(data) {
        const errors = [];
        
        // Required fields validation
        if (!data.fullName || data.fullName.trim().length < 2) {
            errors.push('Full name must be at least 2 characters long');
        }
        
        if (!data.email || !isValidEmail(data.email)) {
            errors.push('Please enter a valid email address');
        }
        
        if (!data.phone || !isValidPhone(data.phone)) {
            errors.push('Please enter a valid phone number');
        }
        
        if (!data.dateOfBirth) {
            errors.push('Please select your date of birth');
        }
        
        if (!data.gender) {
            errors.push('Please select your gender');
        }
        
        if (!data.city || data.city.trim().length < 2) {
            errors.push('Please enter a valid city');
        }
        
        if (!data.region) {
            errors.push('Please select your region');
        }
        
        // Show errors if any
        if (errors.length > 0) {
            showNotification(errors.join('\n'), 'error');
            return false;
        }
        
        return true;
    }

    // Email validation
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Phone validation (Ghana format)
    function isValidPhone(phone) {
        const phoneRegex = /^(\+233|0)[0-9]{9}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    // Save user data to localStorage
    function saveUserData(data) {
        const userData = {
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            dateOfBirth: data.dateOfBirth,
            gender: data.gender,
            address: data.address,
            city: data.city,
            region: data.region,
            postalCode: data.postalCode,
            emergencyContact: data.emergencyContact,
            marketingConsent: data.marketingConsent === 'on',
            dataConsent: data.dataConsent === 'on',
            lastUpdated: new Date().toISOString()
        };
        
        localStorage.setItem('paytrack_user_data', JSON.stringify(userData));
    }

    // Load user data from localStorage
    function loadUserData() {
        const savedData = localStorage.getItem('paytrack_user_data');
        if (savedData) {
            const userData = JSON.parse(savedData);
            
            // Populate form fields
            document.getElementById('fullName').value = userData.fullName || '';
            document.getElementById('email').value = userData.email || '';
            document.getElementById('phone').value = userData.phone || '';
            document.getElementById('dateOfBirth').value = userData.dateOfBirth || '';
            document.getElementById('gender').value = userData.gender || 'male';
            document.getElementById('address').value = userData.address || '';
            document.getElementById('city').value = userData.city || '';
            document.getElementById('region').value = userData.region || 'greater-accra';
            document.getElementById('postalCode').value = userData.postalCode || '';
            document.getElementById('emergencyContact').value = userData.emergencyContact || '';
            document.getElementById('marketingConsent').checked = userData.marketingConsent || false;
            document.getElementById('dataConsent').checked = userData.dataConsent !== false; // Default to true
        }
    }

    // Change photo functionality
    changePhotoBtn.addEventListener('click', function() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const profilePhoto = document.querySelector('.profile-photo');
                    profilePhoto.innerHTML = `<img src="${e.target.result}" alt="Profile Photo" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
                    
                    // Save profile photo to localStorage
                    const userData = JSON.parse(localStorage.getItem('paytrack_user_data') || '{}');
                    userData.profilePhoto = e.target.result;
                    localStorage.setItem('paytrack_user_data', JSON.stringify(userData));
                    
                    // Trigger storage event
                    window.dispatchEvent(new StorageEvent('storage', {
                        key: 'paytrack_user_data',
                        newValue: JSON.stringify(userData),
                        url: window.location.href
                    }));
                };
                reader.readAsDataURL(file);
                showNotification('Profile photo updated successfully!', 'success');
            }
        };
        input.click();
    });

    // Download data functionality
    downloadDataBtn.addEventListener('click', function() {
        const userData = localStorage.getItem('paytrack_user_data');
        if (userData) {
            const data = JSON.parse(userData);
            const dataStr = JSON.stringify(data, null, 2);
            const dataBlob = new Blob([dataStr], {type: 'application/json'});
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'paytrack_user_data.json';
            link.click();
            URL.revokeObjectURL(url);
            showNotification('Data downloaded successfully!', 'success');
        } else {
            showNotification('No data available to download', 'error');
        }
    });

    // Delete account functionality
    deleteAccountBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            if (confirm('This will permanently delete all your data. Are you absolutely sure?')) {
                // Clear all user data
                localStorage.removeItem('paytrack_user_data');
                localStorage.removeItem('paytrack_saved_places');
                localStorage.removeItem('paytrack_preferences');
                
                showNotification('Account deleted successfully', 'success');
                
                // Redirect to home page after a delay
                setTimeout(() => {
                    window.location.href = 'home.html';
                }, 2000);
            }
        }
    });

    // Notification system
    function showNotification(message, type = 'info') {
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

    // Initialize page
    loadUserData();
    
    // Load profile photo if available
    const userData = localStorage.getItem('paytrack_user_data');
    if (userData) {
        const data = JSON.parse(userData);
        if (data.profilePhoto) {
            const profilePhoto = document.querySelector('.profile-photo');
            if (profilePhoto) {
                profilePhoto.innerHTML = `<img src="${data.profilePhoto}" alt="Profile Photo" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
            }
        }
    }

    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + S to save
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            personalInfoForm.dispatchEvent(new Event('submit'));
        }
        
        // Escape to go back
        if (e.key === 'Escape') {
            goBack();
        }
    });

    // Add form field auto-save (every 30 seconds)
    let autoSaveTimer;
    const formFields = personalInfoForm.querySelectorAll('input, select, textarea');
    
    formFields.forEach(field => {
        field.addEventListener('input', function() {
            clearTimeout(autoSaveTimer);
            autoSaveTimer = setTimeout(() => {
                const formData = new FormData(personalInfoForm);
                const data = Object.fromEntries(formData);
                saveUserData(data);
                
                // Trigger storage event for auto-save
                window.dispatchEvent(new StorageEvent('storage', {
                    key: 'paytrack_user_data',
                    newValue: JSON.stringify(data),
                    url: window.location.href
                }));
            }, 30000); // 30 seconds
        });
    });
});
