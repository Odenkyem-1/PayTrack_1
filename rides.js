// Rides Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const backBtn = document.getElementById('backBtn');
    const newRideBtn = document.getElementById('newRideBtn');
    const ridesList = document.getElementById('ridesList');
    const bookRideModal = document.getElementById('bookRideModal');
    const scheduleRideModal = document.getElementById('scheduleRideModal');
    const rideDetailsModal = document.getElementById('rideDetailsModal');
    const bookRideForm = document.getElementById('bookRideForm');
    const scheduleRideForm = document.getElementById('scheduleRideForm');
    
    // Stats elements
    const totalRides = document.getElementById('totalRides');
    const totalSpent = document.getElementById('totalSpent');
    const totalDistance = document.getElementById('totalDistance');
    
    // Quick action buttons
    const bookRideBtn = document.getElementById('bookRideBtn');
    const scheduleRideBtn = document.getElementById('scheduleRideBtn');
    const favoriteRoutesBtn = document.getElementById('favoriteRoutesBtn');
    const rideHistoryBtn = document.getElementById('rideHistoryBtn');
    
    // Filter tabs
    const filterTabs = document.querySelectorAll('.filter-tab');
    
    // Modal close buttons
    const closeBookRideModal = document.getElementById('closeBookRideModal');
    const closeScheduleRideModal = document.getElementById('closeScheduleRideModal');
    const closeRideDetailsModal = document.getElementById('closeRideDetailsModal');
    const cancelBookRide = document.getElementById('cancelBookRide');
    const cancelScheduleRide = document.getElementById('cancelScheduleRide');
    
    // Form submit buttons
    const confirmBookRide = document.getElementById('confirmBookRide');
    const confirmScheduleRide = document.getElementById('confirmScheduleRide');
    
    // Current filter
    let currentFilter = 'all';
    
    // Navigation functions
    function goBack() {
        window.history.back();
    }
    
    // Back button functionality
    backBtn.addEventListener('click', goBack);
    
    // Initialize rides data
    function initRides() {
        const ridesData = localStorage.getItem('paytrack_rides');
        if (ridesData) {
            const data = JSON.parse(ridesData);
            updateStats(data.rides);
            loadRides(data.rides);
        } else {
            // Initialize with sample data
            const sampleRides = [
                {
                    id: 1,
                    pickup: 'Accra Mall',
                    destination: 'Kumasi',
                    date: '2025-01-15',
                    time: '08:30',
                    status: 'completed',
                    fare: 45.00,
                    distance: 250,
                    rideType: 'standard',
                    paymentMethod: 'mobile-money',
                    driver: 'Kwame Asante',
                    vehicle: 'Toyota Camry',
                    plateNumber: 'GT-1234-15'
                },
                {
                    id: 2,
                    pickup: 'Home',
                    destination: 'Work',
                    date: '2025-01-20',
                    time: '07:00',
                    status: 'upcoming',
                    fare: 12.50,
                    distance: 8,
                    rideType: 'premium',
                    paymentMethod: 'wallet',
                    driver: 'Sarah Addo',
                    vehicle: 'Honda Civic',
                    plateNumber: 'GT-5678-20'
                }
            ];
            
            const defaultRides = {
                rides: sampleRides
            };
            
            localStorage.setItem('paytrack_rides', JSON.stringify(defaultRides));
            updateStats(sampleRides);
            loadRides(sampleRides);
        }
    }
    
    // Update statistics
    function updateStats(rides) {
        const totalRidesCount = rides.length;
        const totalSpentAmount = rides.reduce((sum, ride) => {
            return ride.status === 'completed' ? sum + ride.fare : sum;
        }, 0);
        const totalDistanceKm = rides.reduce((sum, ride) => {
            return ride.status === 'completed' ? sum + ride.distance : sum;
        }, 0);
        
        totalRides.textContent = totalRidesCount;
        totalSpent.textContent = totalSpentAmount.toFixed(2);
        totalDistance.textContent = totalDistanceKm;
    }
    
    // Load rides based on current filter
    function loadRides(rides) {
        const filteredRides = rides.filter(ride => {
            if (currentFilter === 'all') return true;
            return ride.status === currentFilter;
        });
        
        if (filteredRides.length === 0) {
            ridesList.innerHTML = `
                <div class="no-rides">
                    <i class="fas fa-car"></i>
                    <h3>No ${currentFilter === 'all' ? '' : currentFilter} rides yet</h3>
                    <p>${currentFilter === 'all' ? 'Book your first ride to get started!' : `You don't have any ${currentFilter} rides.`}</p>
                    ${currentFilter === 'all' ? '<button class="book-first-ride-btn" onclick="openBookRideModal()">Book Your First Ride</button>' : ''}
                </div>
            `;
            return;
        }
        
        ridesList.innerHTML = '';
        filteredRides.forEach(ride => {
            const rideItem = createRideItem(ride);
            ridesList.appendChild(rideItem);
        });
    }
    
    // Create ride item
    function createRideItem(ride) {
        const item = document.createElement('div');
        item.className = `ride-item ${ride.status}`;
        item.setAttribute('data-ride-id', ride.id);
        
        const statusText = ride.status.charAt(0).toUpperCase() + ride.status.slice(1);
        const dateObj = new Date(ride.date);
        const formattedDate = dateObj.toLocaleDateString('en-GH', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
        
        item.innerHTML = `
            <div class="ride-header">
                <div class="ride-info">
                    <h3>${ride.pickup} → ${ride.destination}</h3>
                    <p>${formattedDate} at ${ride.time}</p>
                </div>
                <div class="ride-status ${ride.status}">${statusText}</div>
            </div>
            
            <div class="ride-details">
                <div class="ride-detail">
                    <i class="fas fa-money-bill-wave"></i>
                    <span>₵${ride.fare.toFixed(2)}</span>
                </div>
                <div class="ride-detail">
                    <i class="fas fa-road"></i>
                    <span>${ride.distance} km</span>
                </div>
                <div class="ride-detail">
                    <i class="fas fa-car"></i>
                    <span>${ride.rideType}</span>
                </div>
                <div class="ride-detail">
                    <i class="fas fa-credit-card"></i>
                    <span>${ride.paymentMethod}</span>
                </div>
            </div>
            
            <div class="ride-actions">
                <button class="ride-action-btn" onclick="viewRideDetails(${ride.id})">
                    <i class="fas fa-eye"></i>
                    View
                </button>
                ${ride.status === 'upcoming' ? `
                    <button class="ride-action-btn" onclick="cancelRide(${ride.id})">
                        <i class="fas fa-times"></i>
                        Cancel
                    </button>
                ` : ''}
            </div>
        `;
        
        return item;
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
    
    // Global functions for ride actions
    window.openBookRideModal = function() {
        openModal(bookRideModal);
    };
    
    window.viewRideDetails = function(rideId) {
        const ridesData = JSON.parse(localStorage.getItem('paytrack_rides'));
        const ride = ridesData.rides.find(r => r.id === rideId);
        
        if (ride) {
            const detailsContent = document.getElementById('rideDetailsContent');
            const title = document.getElementById('rideDetailsTitle');
            
            title.textContent = `Ride #${ride.id} Details`;
            
            const dateObj = new Date(ride.date);
            const formattedDate = dateObj.toLocaleDateString('en-GH', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            detailsContent.innerHTML = `
                <div class="ride-details-content">
                    <div class="ride-detail-section">
                        <h3><i class="fas fa-route"></i> Trip Information</h3>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">From:</span>
                            <span class="ride-detail-value">${ride.pickup}</span>
                        </div>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">To:</span>
                            <span class="ride-detail-value">${ride.destination}</span>
                        </div>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Date:</span>
                            <span class="ride-detail-value">${formattedDate}</span>
                        </div>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Time:</span>
                            <span class="ride-detail-value">${ride.time}</span>
                        </div>
                    </div>
                    
                    <div class="ride-detail-section">
                        <h3><i class="fas fa-money-bill-wave"></i> Payment Details</h3>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Fare:</span>
                            <span class="ride-detail-value amount">₵${ride.fare.toFixed(2)}</span>
                        </div>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Payment Method:</span>
                            <span class="ride-detail-value">${ride.paymentMethod}</span>
                        </div>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Ride Type:</span>
                            <span class="ride-detail-value">${ride.rideType}</span>
                        </div>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Distance:</span>
                            <span class="ride-detail-value">${ride.distance} km</span>
                        </div>
                    </div>
                    
                    <div class="ride-detail-section">
                        <h3><i class="fas fa-user"></i> Driver Information</h3>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Driver:</span>
                            <span class="ride-detail-value">${ride.driver}</span>
                        </div>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Vehicle:</span>
                            <span class="ride-detail-value">${ride.vehicle}</span>
                        </div>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Plate Number:</span>
                            <span class="ride-detail-value">${ride.plateNumber}</span>
                        </div>
                    </div>
                    
                    <div class="ride-detail-section">
                        <h3><i class="fas fa-info-circle"></i> Status</h3>
                        <div class="ride-detail-row">
                            <span class="ride-detail-label">Status:</span>
                            <span class="ride-detail-value status ${ride.status}">${ride.status.charAt(0).toUpperCase() + ride.status.slice(1)}</span>
                        </div>
                    </div>
                </div>
            `;
            
            openModal(rideDetailsModal);
        }
    };
    
    window.cancelRide = function(rideId) {
        if (confirm('Are you sure you want to cancel this ride?')) {
            const ridesData = JSON.parse(localStorage.getItem('paytrack_rides'));
            const rideIndex = ridesData.rides.findIndex(r => r.id === rideId);
            
            if (rideIndex !== -1) {
                ridesData.rides[rideIndex].status = 'cancelled';
                localStorage.setItem('paytrack_rides', JSON.stringify(ridesData));
                
                updateStats(ridesData.rides);
                loadRides(ridesData.rides);
                showNotification('Ride cancelled successfully!', 'success');
            }
        }
    };
    
    // New ride button
    newRideBtn.addEventListener('click', () => {
        openModal(bookRideModal);
    });
    
    // Quick action buttons
    bookRideBtn.addEventListener('click', () => {
        openModal(bookRideModal);
    });
    
    scheduleRideBtn.addEventListener('click', () => {
        openModal(scheduleRideModal);
    });
    
    favoriteRoutesBtn.addEventListener('click', () => {
        showNotification('Favorite routes feature coming soon!', 'info');
    });
    
    rideHistoryBtn.addEventListener('click', () => {
        showNotification('Ride history feature coming soon!', 'info');
    });
    
    // Filter tabs
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Update current filter
            currentFilter = this.getAttribute('data-filter');
            
            // Reload rides with new filter
            const ridesData = JSON.parse(localStorage.getItem('paytrack_rides'));
            loadRides(ridesData.rides);
        });
    });
    
    // Modal close buttons
    closeBookRideModal.addEventListener('click', () => closeModal(bookRideModal));
    closeScheduleRideModal.addEventListener('click', () => closeModal(scheduleRideModal));
    closeRideDetailsModal.addEventListener('click', () => closeModal(rideDetailsModal));
    cancelBookRide.addEventListener('click', () => closeModal(bookRideModal));
    cancelScheduleRide.addEventListener('click', () => closeModal(scheduleRideModal));
    
    // Close modals when clicking outside
    bookRideModal.addEventListener('click', (e) => {
        if (e.target === bookRideModal) {
            closeModal(bookRideModal);
        }
    });
    
    scheduleRideModal.addEventListener('click', (e) => {
        if (e.target === scheduleRideModal) {
            closeModal(scheduleRideModal);
        }
    });
    
    rideDetailsModal.addEventListener('click', (e) => {
        if (e.target === rideDetailsModal) {
            closeModal(rideDetailsModal);
        }
    });
    
    // Book ride form submission
    bookRideForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const pickupLocation = formData.get('pickupLocation');
        const destination = formData.get('destination');
        const rideType = formData.get('rideType');
        const paymentMethod = formData.get('paymentMethod');
        const notes = formData.get('notes');
        
        // Show loading state
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Booking...';
        submitBtn.disabled = true;
        
        // Simulate booking process
        setTimeout(() => {
            try {
                // Create new ride
                const newRide = {
                    id: Date.now(),
                    pickup: pickupLocation,
                    destination: destination,
                    date: new Date().toISOString().split('T')[0],
                    time: new Date().toLocaleTimeString('en-GH', { hour: '2-digit', minute: '2-digit' }),
                    status: 'upcoming',
                    fare: Math.floor(Math.random() * 50) + 10, // Random fare between 10-60
                    distance: Math.floor(Math.random() * 20) + 5, // Random distance between 5-25 km
                    rideType: rideType,
                    paymentMethod: paymentMethod,
                    notes: notes,
                    driver: 'Driver will be assigned',
                    vehicle: 'Vehicle will be assigned',
                    plateNumber: 'TBD'
                };
                
                // Save to localStorage
                const ridesData = JSON.parse(localStorage.getItem('paytrack_rides'));
                ridesData.rides.unshift(newRide);
                localStorage.setItem('paytrack_rides', JSON.stringify(ridesData));
                
                // Update UI
                updateStats(ridesData.rides);
                loadRides(ridesData.rides);
                
                showNotification('Ride booked successfully!', 'success');
                
                // Reset form
                this.reset();
                closeModal(bookRideModal);
                
            } catch (error) {
                showNotification('Failed to book ride. Please try again.', 'error');
            } finally {
                // Reset button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }, 2000);
    });
    
    // Schedule ride form submission
    scheduleRideForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const pickupLocation = formData.get('pickupLocation');
        const destination = formData.get('destination');
        const date = formData.get('date');
        const time = formData.get('time');
        const rideType = formData.get('rideType');
        const paymentMethod = formData.get('paymentMethod');
        
        // Show loading state
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Scheduling...';
        submitBtn.disabled = true;
        
        // Simulate scheduling process
        setTimeout(() => {
            try {
                // Create new scheduled ride
                const newRide = {
                    id: Date.now(),
                    pickup: pickupLocation,
                    destination: destination,
                    date: date,
                    time: time,
                    status: 'upcoming',
                    fare: Math.floor(Math.random() * 50) + 10,
                    distance: Math.floor(Math.random() * 20) + 5,
                    rideType: rideType,
                    paymentMethod: paymentMethod,
                    driver: 'Driver will be assigned',
                    vehicle: 'Vehicle will be assigned',
                    plateNumber: 'TBD'
                };
                
                // Save to localStorage
                const ridesData = JSON.parse(localStorage.getItem('paytrack_rides'));
                ridesData.rides.unshift(newRide);
                localStorage.setItem('paytrack_rides', JSON.stringify(ridesData));
                
                // Update UI
                updateStats(ridesData.rides);
                loadRides(ridesData.rides);
                
                showNotification('Ride scheduled successfully!', 'success');
                
                // Reset form
                this.reset();
                closeModal(scheduleRideModal);
                
            } catch (error) {
                showNotification('Failed to schedule ride. Please try again.', 'error');
            } finally {
                // Reset button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }, 2000);
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Escape to close modals
        if (e.key === 'Escape') {
            if (bookRideModal.style.display === 'flex') {
                closeModal(bookRideModal);
            }
            if (scheduleRideModal.style.display === 'flex') {
                closeModal(scheduleRideModal);
            }
            if (rideDetailsModal.style.display === 'flex') {
                closeModal(rideDetailsModal);
            }
        }
    });
    
    // Initialize page
    initRides();
    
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
    
    // Add click animations to filter tabs
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
});
