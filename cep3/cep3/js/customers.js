// Customer Management JavaScript Functionality

// Customer Section Navigation
function showCustomerSection(sectionId) {
    // Hide all customer sections
    const allSections = document.querySelectorAll('.customer-section');
    allSections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show the selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// Customer List Management
function addNewCustomer() {
    const modal = createCustomerModal();
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function createCustomerModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add New Customer</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <form id="customerForm" class="customer-form">
                <div class="form-row">
                    <div class="form-group">
                        <label for="customerName">Full Name *</label>
                        <input type="text" id="customerName" name="customerName" required>
                    </div>
                    <div class="form-group">
                        <label for="customerEmail">Email *</label>
                        <input type="email" id="customerEmail" name="customerEmail" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="customerPhone">Phone *</label>
                        <input type="tel" id="customerPhone" name="customerPhone" required>
                    </div>
                    <div class="form-group">
                        <label for="customerAddress">Address</label>
                        <input type="text" id="customerAddress" name="customerAddress">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="customerCity">City</label>
                        <input type="text" id="customerCity" name="customerCity">
                    </div>
                    <div class="form-group">
                        <label for="customerState">State</label>
                        <input type="text" id="customerState" name="customerState">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="customerPincode">Pincode</label>
                        <input type="text" id="customerPincode" name="customerPincode">
                    </div>
                    <div class="form-group">
                        <label for="customerType">Customer Type</label>
                        <select id="customerType" name="customerType">
                            <option value="regular">Regular</option>
                            <option value="vip">VIP</option>
                            <option value="wholesale">Wholesale</option>
                        </select>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Add Customer</button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    // Handle form submission
    modal.querySelector('#customerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const customerData = {
            name: formData.get('customerName'),
            email: formData.get('customerEmail'),
            phone: formData.get('customerPhone'),
            address: formData.get('customerAddress'),
            city: formData.get('customerCity'),
            state: formData.get('customerState'),
            pincode: formData.get('customerPincode'),
            type: formData.get('customerType')
        };
        
        addCustomerToList(customerData);
        closeModal(modal.querySelector('.close-btn'));
    });
    
    return modal;
}

function addCustomerToList(customerData) {
    const tableBody = document.querySelector('.customers-table tbody');
    const newRow = document.createElement('tr');
    const customerId = 'CUST-' + String(Date.now()).slice(-3);
    
    newRow.innerHTML = `
        <td>
            <div class="customer-info">
                <img src="https://via.placeholder.com/40x40/00ab23/ffffff?text=${customerData.name.charAt(0).toUpperCase()}" alt="${customerData.name}" class="customer-avatar">
                <div>
                    <h4>${customerData.name}</h4>
                    <span class="customer-id">#${customerId}</span>
                </div>
            </div>
        </td>
        <td>
            <div class="contact-info">
                <p><i class="fas fa-envelope"></i> ${customerData.email}</p>
                <p><i class="fas fa-phone"></i> ${customerData.phone}</p>
            </div>
        </td>
        <td>0</td>
        <td>₹0</td>
        <td>Never</td>
        <td><span class="status-badge ${customerData.type}">${customerData.type.charAt(0).toUpperCase() + customerData.type.slice(1)}</span></td>
        <td>
            <button class="btn-icon view-btn" title="View Details" onclick="viewCustomerDetails('${customerId}')"><i class="fas fa-eye"></i></button>
            <button class="btn-icon edit-btn" title="Edit" onclick="editCustomer('${customerId}')"><i class="fas fa-edit"></i></button>
            <button class="btn-icon message-btn" title="Send Message" onclick="sendMessage('${customerId}')"><i class="fas fa-envelope"></i></button>
        </td>
    `;
    
    tableBody.appendChild(newRow);
    showNotification('Customer added successfully!', 'success');

	// Persist to Firestore if available
	try {
		if (window.fb && window.fb.db) {
			window.fb.db.collection('customers').doc(customerId).set({
				id: customerId,
				name: customerData.name,
				email: customerData.email,
				phone: customerData.phone,
				address: customerData.address || '',
				city: customerData.city || '',
				state: customerData.state || '',
				pincode: customerData.pincode || '',
				status: customerData.type || 'regular',
				createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
			}, { merge: true });
		}
	} catch (e) { /* no-op */ }
}

function viewCustomerDetails(customerId) {
    const modal = createCustomerDetailsModal(customerId);
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function createCustomerDetailsModal(customerId) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content large">
            <div class="modal-header">
                <h3>Customer Details - ${customerId}</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <div class="customer-details">
                <div class="customer-profile">
                    <img src="https://via.placeholder.com/100x100/00ab23/ffffff?text=TS" alt="Customer" class="customer-avatar-large">
                    <div class="profile-info">
                        <h2>Tejas Shelake</h2>
                        <p class="customer-id">#${customerId}</p>
                        <span class="status-badge vip">VIP Customer</span>
                    </div>
                </div>
                <div class="customer-stats">
                    <div class="stat-card">
                        <h4>Total Orders</h4>
                        <p class="stat-number">12</p>
                    </div>
                    <div class="stat-card">
                        <h4>Total Spent</h4>
                        <p class="stat-number">₹15,450</p>
                    </div>
                    <div class="stat-card">
                        <h4>Last Order</h4>
                        <p class="stat-number">2 days ago</p>
                    </div>
                    <div class="stat-card">
                        <h4>Average Rating</h4>
                        <p class="stat-number">4.8/5</p>
                    </div>
                </div>
                <div class="customer-info-grid">
                    <div class="info-section">
                        <h4>Contact Information</h4>
                        <p><strong>Email:</strong> tejas.shelake@email.com</p>
                        <p><strong>Phone:</strong> +91 98765 43210</p>
                        <p><strong>Address:</strong> 123 Garden Street, Plant City, PC 12345</p>
                    </div>
                    <div class="info-section">
                        <h4>Recent Orders</h4>
                        <div class="recent-orders">
                            <div class="order-item">
                                <span>Order #ORD-001</span>
                                <span>₹2,450</span>
                            </div>
                            <div class="order-item">
                                <span>Order #ORD-002</span>
                                <span>₹1,850</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return modal;
}

function editCustomer(customerId) {
    showNotification('Edit customer functionality coming soon!', 'info');
}

function sendMessage(customerId) {
    const modal = createMessageModal(customerId);
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function createMessageModal(customerId) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Send Message to ${customerId}</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <form id="messageForm" class="message-form">
                <div class="form-group">
                    <label for="messageSubject">Subject</label>
                    <input type="text" id="messageSubject" name="messageSubject" required>
                </div>
                <div class="form-group">
                    <label for="messageContent">Message</label>
                    <textarea id="messageContent" name="messageContent" rows="5" required></textarea>
                </div>
                <div class="form-group">
                    <label for="messageType">Message Type</label>
                    <select id="messageType" name="messageType">
                        <option value="email">Email</option>
                        <option value="sms">SMS</option>
                        <option value="whatsapp">WhatsApp</option>
                    </select>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Send Message</button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    modal.querySelector('#messageForm').addEventListener('submit', function(e) {
        e.preventDefault();
        showNotification('Message sent successfully!', 'success');
        closeModal(modal.querySelector('.close-btn'));
    });
    
    return modal;
}

// Purchase History Management
function exportPurchaseHistory() {
    showNotification('Exporting purchase history...', 'info');
    // Here you would implement actual export functionality
}

function filterPurchaseHistory() {
    const customerSelect = document.getElementById('customerSelect');
    const dateFrom = document.getElementById('dateFrom');
    const dateTo = document.getElementById('dateTo');
    const purchaseCards = document.querySelectorAll('.purchase-card');
    
    const selectedCustomer = customerSelect.value;
    const fromDate = dateFrom.value;
    const toDate = dateTo.value;
    
    purchaseCards.forEach(card => {
        let show = true;
        
        if (selectedCustomer && !card.querySelector('.customer-name').textContent.includes(selectedCustomer)) {
            show = false;
        }
        
        if (show) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Feedback & Reviews Management
function filterReviews() {
    const ratingFilter = document.getElementById('ratingFilter');
    const productFilter = document.getElementById('productFilter');
    const reviewCards = document.querySelectorAll('.review-card');
    
    const selectedRating = ratingFilter.value;
    const selectedProduct = productFilter.value;
    
    reviewCards.forEach(card => {
        let show = true;
        
        if (selectedRating) {
            const rating = card.querySelector('.rating-number').textContent;
            if (parseFloat(rating) < parseFloat(selectedRating)) {
                show = false;
            }
        }
        
        if (selectedProduct && !card.querySelector('h5').textContent.toLowerCase().includes(selectedProduct.toLowerCase())) {
            show = false;
        }
        
        if (show) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function replyToReview(reviewId) {
    const modal = createReplyModal(reviewId);
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function createReplyModal(reviewId) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Reply to Review</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <form id="replyForm" class="reply-form">
                <div class="form-group">
                    <label for="replyContent">Your Reply</label>
                    <textarea id="replyContent" name="replyContent" rows="4" required placeholder="Thank you for your feedback..."></textarea>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Send Reply</button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    modal.querySelector('#replyForm').addEventListener('submit', function(e) {
        e.preventDefault();
        showNotification('Reply sent successfully!', 'success');
        closeModal(modal.querySelector('.close-btn'));
    });
    
    return modal;
}

// Loyalty & Membership Management
function updateMembershipTier(customerId, newTier) {
    if (confirm(`Update ${customerId} to ${newTier} membership?`)) {
        showNotification(`Customer ${customerId} updated to ${newTier} membership!`, 'success');
    }
}

function addLoyaltyPoints(customerId, points) {
    const modal = createLoyaltyPointsModal(customerId, points);
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function createLoyaltyPointsModal(customerId, points) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add Loyalty Points</h3>
                <button class="close-btn" onclick="closeModal(this)">&times;</button>
            </div>
            <form id="loyaltyForm" class="loyalty-form">
                <div class="form-group">
                    <label for="pointsAmount">Points to Add</label>
                    <input type="number" id="pointsAmount" name="pointsAmount" value="${points || 0}" min="1" required>
                </div>
                <div class="form-group">
                    <label for="pointsReason">Reason</label>
                    <select id="pointsReason" name="pointsReason">
                        <option value="purchase">Purchase Bonus</option>
                        <option value="referral">Referral Bonus</option>
                        <option value="review">Review Bonus</option>
                        <option value="birthday">Birthday Bonus</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="pointsNote">Note</label>
                    <textarea id="pointsNote" name="pointsNote" rows="3" placeholder="Optional note..."></textarea>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">Add Points</button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal(this)">Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    modal.querySelector('#loyaltyForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const points = document.getElementById('pointsAmount').value;
        showNotification(`${points} loyalty points added successfully!`, 'success');
        closeModal(modal.querySelector('.close-btn'));
    });
    
    return modal;
}

// Search and Filter Functions
function setupCustomerSearch() {
    const customerSearch = document.getElementById('customerSearch');
    const customerFilter = document.getElementById('customerFilter');
    
    if (customerSearch) {
        customerSearch.addEventListener('input', filterCustomers);
    }
    
    if (customerFilter) {
        customerFilter.addEventListener('change', filterCustomers);
    }
}

function filterCustomers() {
    const searchTerm = document.getElementById('customerSearch').value.toLowerCase();
    const filterValue = document.getElementById('customerFilter').value;
    const customerRows = document.querySelectorAll('.customers-table tbody tr');
    
    customerRows.forEach(row => {
        const customerName = row.querySelector('h4').textContent.toLowerCase();
        const customerEmail = row.querySelector('.contact-info p').textContent.toLowerCase();
        const status = row.querySelector('.status-badge').textContent.toLowerCase();
        
        const matchesSearch = customerName.includes(searchTerm) || customerEmail.includes(searchTerm);
        const matchesFilter = !filterValue || status.includes(filterValue);
        
        if (matchesSearch && matchesFilter) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Utility Functions
function closeModal(button) {
    const modal = button.closest('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'times-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Initialize customer management functionality
document.addEventListener('DOMContentLoaded', function() {
    setupCustomerSearch();
    
    // Setup purchase history filters
    const customerSelect = document.getElementById('customerSelect');
    const dateFrom = document.getElementById('dateFrom');
    const dateTo = document.getElementById('dateTo');
    
    if (customerSelect) {
        customerSelect.addEventListener('change', filterPurchaseHistory);
    }
    if (dateFrom) {
        dateFrom.addEventListener('change', filterPurchaseHistory);
    }
    if (dateTo) {
        dateTo.addEventListener('change', filterPurchaseHistory);
    }
    
    // Setup review filters
    const ratingFilter = document.getElementById('ratingFilter');
    const productFilter = document.getElementById('productFilter');
    
    if (ratingFilter) {
        ratingFilter.addEventListener('change', filterReviews);
    }
    if (productFilter) {
        productFilter.addEventListener('change', filterReviews);
    }
    
    // Add click handlers for review actions
    document.querySelectorAll('.review-actions .btn').forEach(btn => {
        if (btn.textContent.includes('Reply')) {
            btn.addEventListener('click', function() {
                replyToReview('REV-001');
            });
        }
    });
});
