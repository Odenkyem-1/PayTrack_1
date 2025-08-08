// Contact Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const backBtn = document.getElementById('backBtn');
    const contactForm = document.getElementById('contactForm');
    const socialLinks = document.querySelectorAll('.social-link');
    const faqLinks = document.querySelectorAll('.faq-link');

    // Navigation functions
    function goBack() {
        window.history.back();
    }

    // Back button functionality
    backBtn.addEventListener('click', goBack);

    // Form submission handling
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);
        
        // Validate form
        if (validateForm(data)) {
            // Show loading state
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            submitBtn.disabled = true;
            
            // Simulate API call
            setTimeout(() => {
                // Save contact data to localStorage (in a real app, this would be an API call)
                saveContactData(data);
                
                // Show success message
                showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
                
                // Reset form
                contactForm.reset();
                
                // Reset button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Add success animation
                contactForm.classList.add('form-success');
                setTimeout(() => {
                    contactForm.classList.remove('form-success');
                }, 500);
                
            }, 2000);
        }
    });

    // Form validation
    function validateForm(data) {
        const errors = [];
        
        // Required fields validation
        if (!data.firstName || data.firstName.trim().length < 2) {
            errors.push('First name must be at least 2 characters long');
        }
        
        if (!data.lastName || data.lastName.trim().length < 2) {
            errors.push('Last name must be at least 2 characters long');
        }
        
        if (!data.email || !isValidEmail(data.email)) {
            errors.push('Please enter a valid email address');
        }
        
        if (!data.subject) {
            errors.push('Please select a subject');
        }
        
        if (!data.message || data.message.trim().length < 10) {
            errors.push('Message must be at least 10 characters long');
        }
        
        // Phone validation (optional but if provided, must be valid)
        if (data.phone && !isValidPhone(data.phone)) {
            errors.push('Please enter a valid phone number');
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

    // Save contact data to localStorage
    function saveContactData(data) {
        const contactData = {
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone || '',
            subject: data.subject,
            message: data.message,
            newsletter: data.newsletter === 'on',
            timestamp: new Date().toISOString()
        };
        
        // Get existing contacts or create new array
        const existingContacts = JSON.parse(localStorage.getItem('paytrack_contacts') || '[]');
        existingContacts.push(contactData);
        
        // Keep only last 50 contacts
        if (existingContacts.length > 50) {
            existingContacts.splice(0, existingContacts.length - 50);
        }
        
        localStorage.setItem('paytrack_contacts', JSON.stringify(existingContacts));
    }

    // Social media link handlers
    socialLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const platform = this.classList[1]; // facebook, twitter, etc.
            const platformName = this.querySelector('span').textContent;
            
            // In a real app, these would link to actual social media profiles
            showNotification(`${platformName} link coming soon!`, 'info');
        });
    });

    // FAQ link handlers
    faqLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Let the link work normally for internal pages
            if (this.href.includes('support.html') || this.href.includes('about.html')) {
                return;
            }
            
            e.preventDefault();
            const linkText = this.querySelector('h3').textContent;
            showNotification(`${linkText} page coming soon!`, 'info');
        });
    });

    // Contact card click handlers
    const contactCards = document.querySelectorAll('.contact-card');
    contactCards.forEach(card => {
        card.addEventListener('click', function() {
            const details = this.querySelector('.contact-details');
            const title = details.querySelector('h3').textContent;
            const info = details.querySelector('p').textContent;
            
            if (title === 'Email') {
                // Copy email to clipboard
                navigator.clipboard.writeText(info).then(() => {
                    showNotification('Email copied to clipboard!', 'success');
                }).catch(() => {
                    showNotification('Email: ' + info, 'info');
                });
            } else if (title === 'Phone') {
                // Copy phone to clipboard
                navigator.clipboard.writeText(info).then(() => {
                    showNotification('Phone number copied to clipboard!', 'success');
                }).catch(() => {
                    showNotification('Phone: ' + info, 'info');
                });
            }
        });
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

    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + Enter to submit form
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            contactForm.dispatchEvent(new Event('submit'));
        }
        
        // Escape to go back
        if (e.key === 'Escape') {
            goBack();
        }
    });

    // Add form field auto-save (every 30 seconds)
    let autoSaveTimer;
    const formFields = contactForm.querySelectorAll('input, select, textarea');
    
    formFields.forEach(field => {
        field.addEventListener('input', function() {
            clearTimeout(autoSaveTimer);
            autoSaveTimer = setTimeout(() => {
                const formData = new FormData(contactForm);
                const data = Object.fromEntries(formData);
                localStorage.setItem('paytrack_contact_draft', JSON.stringify(data));
            }, 30000); // 30 seconds
        });
    });

    // Load draft data if available
    const savedDraft = localStorage.getItem('paytrack_contact_draft');
    if (savedDraft) {
        const draftData = JSON.parse(savedDraft);
        Object.keys(draftData).forEach(key => {
            const field = contactForm.querySelector(`[name="${key}"]`);
            if (field) {
                if (field.type === 'checkbox') {
                    field.checked = draftData[key] === 'on';
                } else {
                    field.value = draftData[key];
                }
            }
        });
        
        // Clear draft after loading
        localStorage.removeItem('paytrack_contact_draft');
    }

    // Add hover effects to contact cards
    contactCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.cursor = 'pointer';
        });
    });

    // Add click animations to social links
    socialLinks.forEach(link => {
        link.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });

    // Add loading animation
    window.addEventListener('load', function() {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
            document.body.style.opacity = '1';
        }, 100);
    });
});
