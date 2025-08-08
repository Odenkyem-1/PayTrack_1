// DOM elements
const backBtn = document.getElementById('backBtn');
const personalInfoBtn = document.getElementById('personalInfoBtn');
const securityBtn = document.getElementById('securityBtn');
const privacyBtn = document.getElementById('privacyBtn');
const logoutBtn = document.getElementById('logoutBtn');
const homeLocation = document.getElementById('homeLocation');
const workLocation = document.getElementById('workLocation');
const addPlace = document.getElementById('addPlace');
const savedPlacesList = document.getElementById('savedPlacesList');

// Modals
const personalInfoModal = document.getElementById('personalInfoModal');
const securityModal = document.getElementById('securityModal');
const privacyModal = document.getElementById('privacyModal');
const locationModal = document.getElementById('locationModal');
const aboutModal = document.getElementById('aboutModal');
const supportModal = document.getElementById('supportModal');
const contactModal = document.getElementById('contactModal');

// Location modal elements
const locationModalTitle = document.getElementById('locationModalTitle');
const locationType = document.getElementById('locationType');
const locationName = document.getElementById('locationName');
const locationAddress = document.getElementById('locationAddress');
const saveLocationBtn = document.getElementById('saveLocation');

// Personal Info form elements
const personalInfoForm = document.getElementById('personalInfoForm');
const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('emailAddress');
const phoneInput = document.getElementById('phoneNumber');
const dobInput = document.getElementById('dateOfBirth');
const genderInput = document.getElementById('gender');
const addressInput = document.getElementById('address');

// Contact form elements
const contactForm = document.getElementById('contactForm');
const contactSubject = document.getElementById('contactSubject');
const contactName = document.getElementById('contactName');
const contactEmail = document.getElementById('contactEmail');
const contactPhone = document.getElementById('contactPhone');
const contactMessage = document.getElementById('contactMessage');
const contactPriority = document.getElementById('contactPriority');

// User data
let savedLocations = {
    home: { name: "Home", address: "" },
    work: { name: "Work", address: "" },
    places: [] // Additional saved places
};

// Personal info data
let personalInfo = {
    fullName: "John Mensah",
    email: "john.mensah@example.com",
    phone: "+233 24 123 4567",
    dob: "1990-01-01",
    gender: "male",
    address: "Accra, Greater Accra, Ghana"
};

// Back button functionality
if (backBtn) {
    backBtn.addEventListener('click', function() {
        // Add loading animation
        this.classList.add('loading');
        setTimeout(() => {
            window.history.back();
        }, 300);
    });
}

// Initialize saved places from localStorage
function initSavedLocations() {
    const saved = localStorage.getItem('paytrackSavedLocations');
    if (saved) {
        savedLocations = JSON.parse(saved);
        updateSavedPlacesUI();
    }
}

// Initialize personal info from localStorage
function initPersonalInfo() {
    // Check for data from personal-info page first
    const userData = localStorage.getItem('paytrack_user_data');
    if (userData) {
        const data = JSON.parse(userData);
        personalInfo = {
            fullName: data.fullName || "John Mensah",
            email: data.email || "john.mensah@example.com",
            phone: data.phone || "+233 24 123 4567",
            dob: data.dateOfBirth || "1990-01-01",
            gender: data.gender || "male",
            address: data.address || "Accra, Greater Accra, Ghana"
        };
        updatePersonalInfoUI();
    } else {
        // Fallback to old localStorage key
        const saved = localStorage.getItem('paytrackPersonalInfo');
        if (saved) {
            personalInfo = JSON.parse(saved);
            updatePersonalInfoUI();
        }
    }
}

// Update UI with personal info
function updatePersonalInfoUI() {
    if (fullNameInput) fullNameInput.value = personalInfo.fullName;
    if (emailInput) emailInput.value = personalInfo.email;
    if (phoneInput) phoneInput.value = personalInfo.phone;
    if (dobInput) dobInput.value = personalInfo.dob;
    if (genderInput) genderInput.value = personalInfo.gender;
    if (addressInput) addressInput.value = personalInfo.address;
    
    // Update header user info
    const userNameElement = document.querySelector('.user-name');
    if (userNameElement) {
        userNameElement.textContent = personalInfo.fullName;
    }
    
    const userEmailElement = document.querySelector('.user-email');
    if (userEmailElement) {
        userEmailElement.textContent = personalInfo.email;
    }
    
    // Update profile photo if available
    const userData = localStorage.getItem('paytrack_user_data');
    if (userData) {
        const data = JSON.parse(userData);
        if (data.profilePhoto) {
            const profileIcon = document.querySelector('.profile-icon');
            if (profileIcon) {
                profileIcon.innerHTML = `<img src="${data.profilePhoto}" alt="Profile Photo" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
            }
        }
    }
}

// Update UI with saved places
function updateSavedPlacesUI() {
    // Update home and work
    document.getElementById('homeAddress').textContent = 
        savedLocations.home.address || "Not set";
    document.getElementById('workAddress').textContent = 
        savedLocations.work.address || "Not set";
    
    // Update saved places list
    savedPlacesList.innerHTML = '';
    
    if (savedLocations.places.length === 0) {
        savedPlacesList.innerHTML = `
            <div class="no-places">
                <i class="fas fa-map-marker-alt"></i>
                <p>No saved places yet</p>
            </div>
        `;
        return;
    }
    
    savedLocations.places.forEach((place, index) => {
        const placeItem = document.createElement('div');
        placeItem.className = 'saved-place-item';
        placeItem.innerHTML = `
            <div class="saved-place-icon">
                <i class="fas fa-map-marker-alt"></i>
            </div>
            <div class="saved-place-content">
                <div class="saved-place-title">${place.name}</div>
                <div class="saved-place-address">${place.address}</div>
            </div>
            <div class="saved-place-actions">
                <button class="saved-place-btn edit-btn" data-index="${index}" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="saved-place-btn delete-btn" data-index="${index}" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        savedPlacesList.appendChild(placeItem);
    });
    
    // Add event listeners to edit/delete buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const index = e.currentTarget.getAttribute('data-index');
            openLocationEditor('edit', index);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const index = e.currentTarget.getAttribute('data-index');
            deleteSavedPlace(index);
        });
    });
}

// Open location editor
function openLocationEditor(mode, index = null) {
    if (mode === 'home') {
        locationModalTitle.textContent = "Set Home Location";
        locationType.value = "home";
        locationType.disabled = true;
        locationName.value = savedLocations.home.name;
        locationAddress.value = savedLocations.home.address;
    }
    else if (mode === 'work') {
        locationModalTitle.textContent = "Set Work Location";
        locationType.value = "work";
        locationType.disabled = true;
        locationName.value = savedLocations.work.name;
        locationAddress.value = savedLocations.work.address;
    }
    else if (mode === 'add') {
        locationModalTitle.textContent = "Add a Place";
        locationType.value = "other";
        locationType.disabled = false;
        locationName.value = "";
        locationAddress.value = "";
    }
    else if (mode === 'edit') {
        const place = savedLocations.places[index];
        locationModalTitle.textContent = "Edit Place";
        locationType.value = "other";
        locationType.disabled = true;
        locationName.value = place.name;
        locationAddress.value = place.address;
        saveLocationBtn.setAttribute('data-index', index);
    }
    
    locationModal.style.display = 'flex';
    
    // Focus on the first input
    setTimeout(() => {
        locationName.focus();
    }, 100);
}

// Save location
function saveLocation() {
    const type = locationType.value;
    const name = locationName.value.trim();
    const address = locationAddress.value.trim();
    
    if (!name) {
        showNotification("Please enter a location name", "error");
        locationName.focus();
        return;
    }
    
    if (!address) {
        showNotification("Please enter an address", "error");
        locationAddress.focus();
        return;
    }
    
    if (type === 'home') {
        savedLocations.home = { name, address };
    }
    else if (type === 'work') {
        savedLocations.work = { name, address };
    }
    else if (type === 'other') {
        const index = saveLocationBtn.getAttribute('data-index');
        if (index !== null) {
            // Editing existing place
            savedLocations.places[index] = { name, address };
        } else {
            // Adding new place
            savedLocations.places.push({ name, address });
        }
    }
    
    // Save to localStorage
    localStorage.setItem('paytrackSavedLocations', JSON.stringify(savedLocations));
    
    // Update UI
    updateSavedPlacesUI();
    
    // Show success notification
    showNotification("Location saved successfully!", "success");
    
    // Close modal
    locationModal.style.display = 'none';
    
    // Add success animation to the saved item
    const savedItem = document.querySelector(`[data-index="${index || savedLocations.places.length - 1}"]`);
    if (savedItem) {
        savedItem.closest('.saved-place-item').classList.add('success');
        setTimeout(() => {
            savedItem.closest('.saved-place-item').classList.remove('success');
        }, 500);
    }
}

// Save personal info
function savePersonalInfo() {
    const formData = {
        fullName: fullNameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        dob: dobInput.value,
        gender: genderInput.value,
        address: addressInput.value.trim()
    };
    
    // Validation
    if (!formData.fullName) {
        showNotification("Please enter your full name", "error");
        fullNameInput.focus();
        return;
    }
    
    if (!formData.email) {
        showNotification("Please enter your email address", "error");
        emailInput.focus();
        return;
    }
    
    if (!formData.phone) {
        showNotification("Please enter your phone number", "error");
        phoneInput.focus();
        return;
    }
    
    // Update personal info
    personalInfo = formData;
    
    // Save to localStorage
    localStorage.setItem('paytrackPersonalInfo', JSON.stringify(personalInfo));
    
    // Update UI
    updatePersonalInfoUI();
    
    // Show success notification
    showNotification("Personal information updated successfully!", "success");
    
    // Close modal
    personalInfoModal.style.display = 'none';
}

// Send contact form
function sendContactForm() {
    const formData = {
        subject: contactSubject.value,
        name: contactName.value.trim(),
        email: contactEmail.value.trim(),
        phone: contactPhone.value.trim(),
        message: contactMessage.value.trim(),
        priority: contactPriority.value
    };
    
    // Validation
    if (!formData.subject) {
        showNotification("Please select a subject", "error");
        contactSubject.focus();
        return;
    }
    
    if (!formData.name) {
        showNotification("Please enter your name", "error");
        contactName.focus();
        return;
    }
    
    if (!formData.email) {
        showNotification("Please enter your email address", "error");
        contactEmail.focus();
        return;
    }
    
    if (!formData.message) {
        showNotification("Please enter your message", "error");
        contactMessage.focus();
        return;
    }
    
    // Simulate sending (in real app, this would send to server)
    showNotification("Message sent successfully! We'll get back to you soon.", "success");
    
    // Reset form
    contactForm.reset();
    contactName.value = personalInfo.fullName;
    contactEmail.value = personalInfo.email;
    contactPhone.value = personalInfo.phone;
    
    // Close modal
    contactModal.style.display = 'none';
}

// Delete saved place
function deleteSavedPlace(index) {
    if (confirm("Are you sure you want to delete this saved place?")) {
        savedLocations.places.splice(index, 1);
        localStorage.setItem('paytrackSavedLocations', JSON.stringify(savedLocations));
        updateSavedPlacesUI();
        showNotification("Place deleted successfully!", "success");
    }
}

// Show notification
function showNotification(message, type = "info") {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        padding: 12px 24px;
        background: ${type === 'error' ? '#FF6B6B' : type === 'success' ? '#4CAF50' : '#0A2463'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 2000;
        font-size: 14px;
        font-weight: 500;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Add slide-in animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(-50%) translateY(-20px); opacity: 0; }
            to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function handleResponsiveElements() {
    // Adjust header padding based on screen size
    const header = document.querySelector('.account-header');
    const backBtn = document.getElementById('backBtn');
    
    if (window.innerWidth <= 393) { // A35 size
        header.style.paddingTop = '45px';
        backBtn.style.top = '12px';
        backBtn.style.left = '8px';
    } else if (window.innerWidth <= 412) { // S23 Ultra size
        header.style.paddingTop = '50px';
        backBtn.style.top = '15px';
        backBtn.style.left = '10px';
    } else {
        header.style.paddingTop = '60px';
        backBtn.style.top = '20px';
        backBtn.style.left = '15px';
    }
}

// Scroll button functionality
function initScrollButtons() {
    const modals = [
        { id: 'aboutModal', content: '.about-content', topBtn: 'aboutScrollTop', bottomBtn: 'aboutScrollBottom' },
        { id: 'supportModal', content: '.support-content', topBtn: 'supportScrollTop', bottomBtn: 'supportScrollBottom' },
        { id: 'contactModal', content: '.modal-body', topBtn: 'contactScrollTop', bottomBtn: 'contactScrollBottom' }
    ];
    
    modals.forEach(modal => {
        const modalElement = document.getElementById(modal.id);
        const contentElement = modalElement?.querySelector(modal.content);
        const topBtn = document.getElementById(modal.topBtn);
        const bottomBtn = document.getElementById(modal.bottomBtn);
        
        if (modalElement && contentElement && topBtn && bottomBtn) {
            const modalBody = modalElement.querySelector('.modal-body');
            
            // Scroll to top function
            topBtn.addEventListener('click', () => {
                modalBody.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
            
            // Scroll to bottom function
            bottomBtn.addEventListener('click', () => {
                modalBody.scrollTo({
                    top: modalBody.scrollHeight,
                    behavior: 'smooth'
                });
            });
            
            // Show/hide scroll buttons based on scroll position
            modalBody.addEventListener('scroll', () => {
                const scrollTop = modalBody.scrollTop;
                const scrollHeight = modalBody.scrollHeight;
                const clientHeight = modalBody.clientHeight;
                
                // Show top button if scrolled down
                if (scrollTop > 100) {
                    topBtn.classList.add('visible');
                } else {
                    topBtn.classList.remove('visible');
                }
                
                // Show bottom button if not at bottom
                if (scrollTop + clientHeight < scrollHeight - 100) {
                    bottomBtn.classList.add('visible');
                } else {
                    bottomBtn.classList.remove('visible');
                }
            });
            
            // Initial check for scroll buttons
            setTimeout(() => {
                const scrollTop = modalBody.scrollTop;
                const scrollHeight = modalBody.scrollHeight;
                const clientHeight = modalBody.clientHeight;
                
                if (scrollTop > 100) {
                    topBtn.classList.add('visible');
                }
                
                if (scrollTop + clientHeight < scrollHeight - 100) {
                    bottomBtn.classList.add('visible');
                }
            }, 100);
        }
    });
}

// Enhanced modal open function
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        
        // Initialize scroll buttons after modal opens
        setTimeout(() => {
            initScrollButtons();
        }, 100);
    }
}

// Add interactive features to settings items
function addSettingsInteractivity() {
    const settingsItems = document.querySelectorAll('.settings-item');
    
    settingsItems.forEach(item => {
        item.addEventListener('click', function() {
            // Add click animation
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
            
            // Handle different settings actions
            const title = this.querySelector('.settings-title').textContent;
            
            switch(title) {
                case 'Personal Info':
                    openModal('personalInfoModal');
                    updatePersonalInfoUI();
                    break;
                case 'Login & Security':
                    showNotification("Security settings coming soon!", "info");
                    break;
                case 'Privacy':
                    showNotification("Privacy settings coming soon!", "info");
                    break;
                case 'Payment Methods':
                    showNotification("Payment methods coming soon!", "info");
                    break;
                case 'Notifications':
                    showNotification("Notification settings coming soon!", "info");
                    break;
                case 'Preferences':
                    showNotification("Preferences coming soon!", "info");
                    break;
                case 'Help Center':
                    openModal('supportModal');
                    break;
                case 'Contact Support':
                    openModal('contactModal');
                    updateContactForm();
                    break;
                case 'About PayTrack':
                    openModal('aboutModal');
                    break;
                case 'Log Out':
                    if (confirm("Are you sure you want to log out?")) {
                        showNotification("Logging out...", "info");
                        setTimeout(() => {
                            window.location.href = 'index.html';
                        }, 1000);
                    }
                    break;
            }
        });
    });
}

// Update contact form with user info
function updateContactForm() {
    if (contactName) contactName.value = personalInfo.fullName;
    if (contactEmail) contactEmail.value = personalInfo.email;
    if (contactPhone) contactPhone.value = personalInfo.phone;
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    initSavedLocations();
    initPersonalInfo();
    handleResponsiveElements();
    addSettingsInteractivity();
    
    // Listen for storage changes (when personal info is updated from another page)
    window.addEventListener('storage', (e) => {
        if (e.key === 'paytrack_user_data') {
            initPersonalInfo();
            showNotification('Profile updated successfully!', 'success');
        }
    });
    
    // Also check for updates when the page becomes visible (for same-tab updates)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            const previousData = JSON.stringify(personalInfo);
            initPersonalInfo();
            const currentData = JSON.stringify(personalInfo);
            
            // Show notification if data was updated
            if (previousData !== currentData) {
                showNotification('Profile updated successfully!', 'success');
            }
        }
    });
    
    // Force update UI on page load to ensure latest data is displayed
    setTimeout(() => {
        initPersonalInfo();
    }, 100);
    
    // Periodic check for profile updates (every 2 seconds)
    setInterval(() => {
        const userData = localStorage.getItem('paytrack_user_data');
        if (userData) {
            const data = JSON.parse(userData);
            const currentName = data.fullName || personalInfo.fullName;
            const currentEmail = data.email || personalInfo.email;
            
            if (currentName !== personalInfo.fullName || currentEmail !== personalInfo.email) {
                initPersonalInfo();
            }
        }
    }, 2000);
    
    // Add resize listener
    window.addEventListener('resize', handleResponsiveElements);
    
    // Location event listeners
    if (homeLocation) {
        homeLocation.addEventListener('click', () => openLocationEditor('home'));
    }
    if (workLocation) {
        workLocation.addEventListener('click', () => openLocationEditor('work'));
    }
    if (addPlace) {
        addPlace.addEventListener('click', () => openLocationEditor('add'));
    }
    
    // Personal Info modal
    if (personalInfoForm) {
        personalInfoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            savePersonalInfo();
        });
    }
    
    // Contact form
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            sendContactForm();
        });
    }
    
    // Modal close buttons
    const modalCloseButtons = [
        { id: 'closePersonalInfoModal', modal: personalInfoModal },
        { id: 'closeAboutModal', modal: aboutModal },
        { id: 'closeSupportModal', modal: supportModal },
        { id: 'closeContactModal', modal: contactModal },
        { id: 'closeLocationModal', modal: locationModal }
    ];
    
    modalCloseButtons.forEach(({ id, modal }) => {
        const closeBtn = document.getElementById(id);
        if (closeBtn && modal) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
    });
    
    // Cancel buttons
    const cancelButtons = [
        { id: 'cancelPersonalInfo', modal: personalInfoModal },
        { id: 'cancelContact', modal: contactModal },
        { id: 'cancelLocation', modal: locationModal }
    ];
    
    cancelButtons.forEach(({ id, modal }) => {
        const cancelBtn = document.getElementById(id);
        if (cancelBtn && modal) {
            cancelBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
    });
    
    // Save buttons
    if (saveLocationBtn) {
        saveLocationBtn.addEventListener('click', saveLocation);
    }
    
    // Close modals when clicking outside
    const modals = [personalInfoModal, aboutModal, supportModal, contactModal, locationModal];
    modals.forEach(modal => {
        if (modal) {
            window.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        }
    });
    
    // Add profile photo click handler
    const profileContainer = document.querySelector('.profile-icon-container');
    if (profileContainer) {
        profileContainer.addEventListener('click', () => {
            // Navigate to personal info page for photo update
            window.location.href = 'personal-info.html';
        });
    }
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal[style*="flex"]');
            if (openModal) {
                openModal.style.display = 'none';
            }
        }
    });
    
    // Initialize scroll buttons
    initScrollButtons();
});