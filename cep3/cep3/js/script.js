// Handle sidebar navigation active state
document.querySelectorAll('.sidebar a').forEach(link => {
    link.addEventListener('click', function(e) {
        // Remove active class from all links
        document.querySelectorAll('.sidebar a').forEach(l => l.classList.remove('active'));
        // Add active class to clicked link
        this.classList.add('active');
    });
});

// Notifications handling
const notificationIcon = document.querySelector('.fa-bell');
let notificationCount = 0;

function addNotification() {
    if (!notificationIcon || !notificationIcon.parentElement) { return; }
    notificationCount++;
    if (notificationCount === 1) {
        const badge = document.createElement('span');
        badge.classList.add('notification-badge');
        badge.textContent = notificationCount;
        notificationIcon.parentElement.appendChild(badge);
    } else {
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            badge.textContent = notificationCount;
        }
    }
}

// Add some sample notifications (you can remove this in production)
setTimeout(addNotification, 3000);
setTimeout(addNotification, 7000);

// Search functionality
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

if (searchInput) {
    searchInput.addEventListener('input', function(e) {
        // Add your search logic here
        console.log('Searching for:', e.target.value);
    });
    
    // Allow search on Enter key press
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

if (searchBtn) {
    searchBtn.addEventListener('click', function(e) {
        e.preventDefault();
        performSearch();
    });
}

function performSearch() {
    const searchTerm = (searchInput && searchInput.value || '').trim();
    if (!searchTerm) return;
    // Show a simple popup message and do not navigate
    alert('Searching for: ' + searchTerm);
}

// Expose for manual testing from the console
window.performSearch = performSearch;

// Fallback binder: ensure search input/button always trigger performSearch
function bindSearchFallback() {
    try {
        var si = document.getElementById('searchInput');
        var sb = document.getElementById('searchBtn');
        console.log('bindSearchFallback - searchInput:', !!si, 'searchBtn:', !!sb);
        if (si) {
            if (si._searchKeyHandler) si.removeEventListener('keypress', si._searchKeyHandler);
            si._searchKeyHandler = function (e) { if (e.key === 'Enter') { performSearch(); } };
            si.addEventListener('keypress', si._searchKeyHandler);
        }
        if (sb) {
            if (sb._searchClickHandler) sb.removeEventListener('click', sb._searchClickHandler);
            sb._searchClickHandler = function (e) { e.preventDefault(); performSearch(); };
            sb.addEventListener('click', sb._searchClickHandler);
        }
    } catch (err) {
        console.error('bindSearchFallback error', err);
    }
}

// Try binding immediately and also on DOMContentLoaded to be safe
bindSearchFallback();
document.addEventListener('DOMContentLoaded', bindSearchFallback);

// Inventory Management Navigation
function showInventorySection(sectionId) {
    // Hide all inventory sections
    const allSections = document.querySelectorAll('.inventory-section');
    allSections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show the selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Show the inventory sections container
    const inventoryContainer = document.getElementById('inventory-sections');
    if (inventoryContainer) {
        inventoryContainer.style.display = 'block';
    }
    
    // Hide the main dashboard content
    const mainContent = document.querySelector('.category-grid');
    if (mainContent) {
        mainContent.style.display = 'none';
    }
}

function hideInventorySection() {
    const inventoryContainer = document.getElementById('inventory-sections');
    if (inventoryContainer) {
        inventoryContainer.style.display = 'none';
    }
    
    // Show the main dashboard content
    const mainContent = document.querySelector('.category-grid');
    if (mainContent) {
        mainContent.style.display = 'grid';
    }
}

// File Upload Functionality
function setupFileUpload() {
    const fileUploadArea = document.getElementById('fileUploadArea');
    const fileInput = document.getElementById('plantPhoto');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const removeImage = document.getElementById('removeImage');
    
    if (fileUploadArea && fileInput) {
        // Click to upload
        fileUploadArea.addEventListener('click', () => {
            fileInput.click();
        });
        
        // File selection
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    previewImg.src = e.target.result;
                    imagePreview.style.display = 'block';
                    fileUploadArea.style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        });
        
        // Remove image
        if (removeImage) {
            removeImage.addEventListener('click', () => {
                imagePreview.style.display = 'none';
                fileUploadArea.style.display = 'block';
                fileInput.value = '';
            });
        }
    }
}

// Bulk Upload Functionality
function setupBulkUpload() {
    const bulkUploadArea = document.getElementById('bulkUploadArea');
    const bulkFileInput = document.getElementById('bulkFileInput');
    const uploadProgress = document.getElementById('uploadProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const uploadResults = document.getElementById('uploadResults');
    
    if (bulkUploadArea && bulkFileInput) {
        // Click to upload
        bulkUploadArea.addEventListener('click', () => {
            bulkFileInput.click();
        });
        
        // File selection
        bulkFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                simulateUpload(file);
            }
        });
        
        // Drag and drop
        bulkUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            bulkUploadArea.style.borderColor = '#00ab23';
            bulkUploadArea.style.background = '#f8fff8';
        });
        
        bulkUploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            bulkUploadArea.style.borderColor = '#ddd';
            bulkUploadArea.style.background = '#fafafa';
        });
        
        bulkUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            bulkUploadArea.style.borderColor = '#ddd';
            bulkUploadArea.style.background = '#fafafa';
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                bulkFileInput.files = files;
                simulateUpload(files[0]);
            }
        });
    }
    
    function simulateUpload(file) {
        uploadProgress.style.display = 'block';
        uploadResults.style.display = 'none';
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                progressText.textContent = 'Upload Complete!';
                setTimeout(() => {
                    uploadProgress.style.display = 'none';
                    uploadResults.style.display = 'block';
                }, 500);
            }
            progressFill.style.width = progress + '%';
            progressText.textContent = `Uploading... ${Math.round(progress)}%`;
        }, 200);
    }
}

// Form Submission
function setupFormSubmission() {
    const addPlantForm = document.getElementById('addPlantForm');
    if (addPlantForm) {
        addPlantForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = new FormData(addPlantForm);
            const plantData = {
                id: `PLANT-${Date.now()}`,
                name: formData.get('plantName'),
                category: formData.get('plantCategory'),
                price: formData.get('plantPrice'),
                stock: formData.get('stockQuantity'),
                description: formData.get('plantDescription')
            };
        
        // Save to Firestore if available; handles optional image upload to Storage; fallback to localStorage
        try {
            if (window.fb && window.fb.db) {
                var fileInput = document.getElementById('plantPhoto');
                var file = fileInput && fileInput.files && fileInput.files[0];
                function saveDoc(photoUrl) {
                    window.fb.db.collection('plants').doc(plantData.id).set({
                        id: plantData.id,
                        name: plantData.name,
                        category: plantData.category,
                        price: Number(plantData.price || 0),
                        stock: Number(plantData.stock || 0),
                        description: plantData.description || '',
                        photoUrl: photoUrl || '',
                        active: true,
                        createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
                    }, { merge: true }).then(() => {
                        alert('Plant added successfully!');
                        addPlantForm.reset();
                        window.location.href = 'manage-stock.html';
                    }).catch(() => { fallbackSave(); });
                }
                if (file && window.firebase && window.firebase.storage) {
                    var ref = window.firebase.storage().ref().child('plants/' + plantData.id + '-' + file.name);
                    ref.put(file).then(function(snapshot){
                        return snapshot.ref.getDownloadURL();
                    }).then(function(url){
                        saveDoc(url);
                    }).catch(function(){ saveDoc(''); });
                } else {
                    saveDoc('');
                }
                return;
            }
        } catch (e) { /* ignore and fallback */ }
        fallbackSave();

        function fallbackSave() {
            try {
                let plants = JSON.parse(localStorage.getItem('plants')) || [];
                plants.push(plantData);
                localStorage.setItem('plants', JSON.stringify(plants));
            } catch (e) { /* ignore */ }
            alert('Plant added successfully!');
            addPlantForm.reset();
            window.location.href = 'manage-stock.html';
        }
        });
    }
}

// Stock Management
function setupStockManagement() {
    renderStockTable();

    const stockSearch = document.getElementById('stockSearch');
    const categoryFilter = document.getElementById('categoryFilter');
    const allSections = document.querySelectorAll('.orders-section');
    allSections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show the selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Show the orders sections container
    const ordersContainer = document.getElementById('orders-sections');
    if (ordersContainer) {
        ordersContainer.style.display = 'block';
    }
    
    // Hide the main dashboard content
    const mainContent = document.querySelector('.category-grid');
    if (mainContent) {
        mainContent.style.display = 'none';
    }
}

function hideOrdersSection() {
    const ordersContainer = document.getElementById('orders-sections');
    if (ordersContainer) {
        ordersContainer.style.display = 'none';
    }
    
    // Show the main dashboard content
    const mainContent = document.querySelector('.category-grid');
    if (mainContent) {
        mainContent.style.display = 'grid';
    }
}

// Order Management Functions
function viewOrderDetails(orderId) {
    alert(`Viewing details for order: ${orderId}`);
    // Here you would typically open a modal or navigate to a detailed view
}

function processOrder(orderId) {
    if (confirm(`Are you sure you want to process order ${orderId}?`)) {
        alert(`Order ${orderId} has been processed successfully!`);
        try {
            if (window.fb && window.fb.db) {
                window.fb.db.collection('orders').doc(orderId).set({
                    orderId: orderId,
                    status: 'processing',
                    updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
            }
        } catch (e) { /* ignore */ }
    }
}

function cancelOrder(orderId) {
    if (confirm(`Are you sure you want to cancel order ${orderId}?`)) {
        alert(`Order ${orderId} has been cancelled.`);
        try {
            if (window.fb && window.fb.db) {
                window.fb.db.collection('orders').doc(orderId).set({
                    orderId: orderId,
                    status: 'cancelled',
                    updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
            }
        } catch (e) { /* ignore */ }
    }
}

function processSelectedOrders() {
    const selectedOrders = document.querySelectorAll('.order-select:checked');
    if (selectedOrders.length === 0) {
        alert('Please select at least one order to process.');
        return;
    }
    
    const orderIds = Array.from(selectedOrders).map(checkbox => checkbox.value);
    if (confirm(`Process ${orderIds.length} selected orders?`)) {
        alert(`Processing ${orderIds.length} orders: ${orderIds.join(', ')}`);
        // Here you would batch process the selected orders
    }
}

function updateOrderStatus(orderId, newStatus) {
    if (confirm(`Update order ${orderId} status to ${newStatus}?`)) {
        alert(`Order ${orderId} status updated to ${newStatus}.`);
        try {
            if (window.fb && window.fb.db) {
                window.fb.db.collection('orders').doc(orderId).set({
                    orderId: orderId,
                    status: newStatus,
                    updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
            }
        } catch (e) { /* ignore */ }
    }
}

function generateInvoice(orderId) {
    try {
        // Try to capture items from the DOM if available (orders page)
        var card = document.querySelector(`.order-card[data-order-id="${orderId}"]`);
        var items = [];
        if (card) {
            card.querySelectorAll('.order-item').forEach(function(el){
                var name = (el.querySelector('h4') && el.querySelector('h4').textContent.trim()) || '';
                var qText = (el.querySelector('p') && el.querySelector('p').textContent) || '';
                var qtyMatch = qText.match(/Quantity:\s*(\d+)/i);
                var priceMatch = qText.match(/Price:\s*₹?([0-9.,]+)/i);
                var quantity = qtyMatch ? Number(qtyMatch[1]) : 1;
                var price = priceMatch ? Number(priceMatch[1].replace(/[,]/g,'')) : 0;
                items.push({ name: name, quantity: quantity, price: price });
            });
        }
        var total = items.reduce(function(s,it){ return s + (Number(it.quantity||0)*Number(it.price||0)); }, 0);
        // Persist to Firestore if available
        if (window.fb && window.fb.db) {
            var update = { orderId: orderId, items: items };
            if (total > 0) { update.totalAmount = total; }
            update.updatedAt = window.firebase.firestore.FieldValue.serverTimestamp();
            window.fb.db.collection('orders').doc(orderId).set(update, { merge: true });
        }
        // Also stash in sessionStorage as fallback for receipt page render
        try { sessionStorage.setItem('order:'+orderId, JSON.stringify({ orderId: orderId, items: items, totalAmount: total })); } catch (e) { }
        window.location.href = `receipt.html?id=${encodeURIComponent(orderId)}`;
    } catch (e) {
        alert(`Generating invoice for order: ${orderId}`);
    }
}

function exportCompletedOrders() {
    alert('Exporting completed orders to CSV...');
    // Here you would export the data
}

function viewRefundDetails(orderId) {
    alert(`Viewing refund details for order: ${orderId}`);
    // Here you would show refund information
}

// Invoice Management Functions
function generateNewInvoice() {
    alert('Opening new invoice generation form...');
    // Here you would open a form to create a new invoice
}

function bulkGenerateInvoices() {
    alert('Opening bulk invoice generation...');
    // Here you would open bulk generation interface
}

function exportInvoices() {
    alert('Exporting invoices to PDF/Excel...');
    // Here you would export invoices
}

function viewInvoice(invoiceId) {
    alert(`Viewing invoice: ${invoiceId}`);
    // Here you would show the invoice details
}

function downloadInvoice(invoiceId) {
    alert(`Downloading invoice: ${invoiceId}`);
    // Here you would download the invoice PDF
}

function sendInvoice(invoiceId) {
    if (confirm(`Send invoice ${invoiceId} to customer?`)) {
        alert(`Invoice ${invoiceId} sent successfully!`);
        // Here you would send the invoice via email
    }
}

function markAsPaid(invoiceId) {
    if (confirm(`Mark invoice ${invoiceId} as paid?`)) {
        alert(`Invoice ${invoiceId} marked as paid.`);
        // Here you would update the payment status
    }
}

// Orders Search and Filter Functions
function setupOrdersSearch() {
    // New Orders Search
    const newOrdersSearch = document.getElementById('newOrdersSearch');
    const newOrdersFilter = document.getElementById('newOrdersFilter');
    
    if (newOrdersSearch) {
        newOrdersSearch.addEventListener('input', () => filterOrders('new-orders'));
    }
    
    if (newOrdersFilter) {
        newOrdersFilter.addEventListener('change', () => filterOrders('new-orders'));
    }
    
    // Pending Orders Search
    const pendingOrdersSearch = document.getElementById('pendingOrdersSearch');
    const pendingOrdersFilter = document.getElementById('pendingOrdersFilter');
    
    if (pendingOrdersSearch) {
        pendingOrdersSearch.addEventListener('input', () => filterOrders('pending-orders'));
    }
    
    if (pendingOrdersFilter) {
        pendingOrdersFilter.addEventListener('change', () => filterOrders('pending-orders'));
    }
    
    // Completed Orders Search
    const completedOrdersSearch = document.getElementById('completedOrdersSearch');
    const completedOrdersFilter = document.getElementById('completedOrdersFilter');
    
    if (completedOrdersSearch) {
        completedOrdersSearch.addEventListener('input', () => filterOrders('completed-orders'));
    }
    
    if (completedOrdersFilter) {
        completedOrdersFilter.addEventListener('change', () => filterOrders('completed-orders'));
    }
    
    // Cancelled Orders Search
    const cancelledOrdersSearch = document.getElementById('cancelledOrdersSearch');
    const cancelledOrdersFilter = document.getElementById('cancelledOrdersFilter');
    
    if (cancelledOrdersSearch) {
        cancelledOrdersSearch.addEventListener('input', () => filterOrders('cancelled-orders'));
    }
    
    if (cancelledOrdersFilter) {
        cancelledOrdersFilter.addEventListener('change', () => filterOrders('cancelled-orders'));
    }
    
    // Invoices Search
    const invoicesSearch = document.getElementById('invoicesSearch');
    const invoicesFilter = document.getElementById('invoicesFilter');
    
    if (invoicesSearch) {
        invoicesSearch.addEventListener('input', () => filterInvoices());
    }
    
    if (invoicesFilter) {
        invoicesFilter.addEventListener('change', () => filterInvoices());
    }
}

function filterOrders(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    
    const searchInput = section.querySelector('input[type="text"]');
    const filterSelect = section.querySelector('select');
    const orderCards = section.querySelectorAll('.order-card');
    
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const filterValue = filterSelect ? filterSelect.value : '';
    
    orderCards.forEach(card => {
        const orderId = card.querySelector('h3').textContent.toLowerCase();
        const customerName = card.querySelector('.customer-name').textContent.toLowerCase();
        const status = card.querySelector('.status-badge').textContent.toLowerCase();
        
        const matchesSearch = orderId.includes(searchTerm) || customerName.includes(searchTerm);
        const matchesFilter = !filterValue || status.includes(filterValue);
        
        if (matchesSearch && matchesFilter) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function filterInvoices() {
    const invoicesSearch = document.getElementById('invoicesSearch');
    const invoicesFilter = document.getElementById('invoicesFilter');
    const invoiceCards = document.querySelectorAll('.invoice-card');
    
    const searchTerm = invoicesSearch ? invoicesSearch.value.toLowerCase() : '';
    const filterValue = invoicesFilter ? invoicesFilter.value : '';
    
    invoiceCards.forEach(card => {
        const invoiceId = card.querySelector('h3').textContent.toLowerCase();
        const customerName = card.querySelector('.customer-name').textContent.toLowerCase();
        const status = card.querySelector('.status-badge').textContent.toLowerCase();
        
        const matchesSearch = invoiceId.includes(searchTerm) || customerName.includes(searchTerm);
        const matchesFilter = !filterValue || status.includes(filterValue);
        
        if (matchesSearch && matchesFilter) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Responsive sidebar toggle
function createMobileMenu() {
    const header = document.querySelector('.header');
    const menuButton = document.createElement('button');
    menuButton.classList.add('mobile-menu-button');
    menuButton.innerHTML = '<i class="fas fa-bars"></i>';
    header.insertBefore(menuButton, header.firstChild);

    menuButton.addEventListener('click', () => {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('active');
    });
}

// Initialize mobile menu if screen width is less than 768px
if (window.innerWidth < 768) {
    createMobileMenu();
}

// Handle window resize
window.addEventListener('resize', () => {
    const mobileButton = document.querySelector('.mobile-menu-button');
    if (window.innerWidth < 768 && !mobileButton) {
        createMobileMenu();
    } else if (window.innerWidth >= 768 && mobileButton) {
        mobileButton.remove();
        document.querySelector('.sidebar').classList.remove('active');
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // Animate cards on all pages
    const cards = document.querySelectorAll('.card');
    if (cards.length > 0) {
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    // Page-specific initializations
    const pathname = window.location.pathname.split('/').pop();

    if (pathname.includes('add-new-plant.html')) {
        setupFormSubmission();
    }
    
    if (pathname.includes('manage-stock.html')) {
        setupStockManagement();
    }
    
    if (pathname.includes('index.html') || pathname === '') {
        const sliderContainer = document.querySelector('.hero-slider');
        if (sliderContainer) {
            setupSlider(sliderContainer);
        }
    }

    // Common initializations for all pages that might have these elements
    setupFileUpload();
    setupBulkUpload();
    setupOrdersSearch();
    setupNavDropdowns();
    createMobileMenuIfNeeded();
});

function createMobileMenuIfNeeded() {
    if (window.innerWidth < 768 && !document.querySelector('.mobile-menu-button')) {
        createMobileMenu();
    }
}

function setupSlider(sliderContainer) {
    const images = [
        'https://nurserylive.com/cdn/shop/files/nurserylive-home-page-banner-balcony-and-terrace-garden-metal-stand-v3-diwali_2dcace98-30fb-46b5-a85e-d5f6b1245c6c_1349x500.jpg?v=1698582505',
        'https://nurserylive.com/cdn/shop/files/nurserylive-home-page-banner-seeds-upto-70-off_1349x500.jpg?v=1671777108'
    ];

    const imgEl = sliderContainer.querySelector('.slider-image');
    const prevBtn = sliderContainer.querySelector('.prev');
    const nextBtn = sliderContainer.querySelector('.next');
    const dotsEl = sliderContainer.querySelector('.slider-dots');

    let current = 0;

    function renderDots() {
        if (!dotsEl) return;
        dotsEl.innerHTML = '';
        images.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.setAttribute('aria-label', `Go to banner ${i + 1}`);
            if (i === current) dot.classList.add('active');
            dot.addEventListener('click', () => {
                current = i;
                update();
                restartAutoplay();
            });
            dotsEl.appendChild(dot);
        });
    }

    function update() {
        if (imgEl) imgEl.src = images[current];
        renderDots();
    }

    function next() { current = (current + 1) % images.length; update(); }
    function prev() { current = (current - 1 + images.length) % images.length; update(); }

    if (nextBtn) nextBtn.addEventListener('click', () => { next(); restartAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prev(); restartAutoplay(); });

    let timer = null;
    function startAutoplay() { timer = setInterval(next, 6000); }
    function stopAutoplay() { if (timer) clearInterval(timer); }
    function restartAutoplay() { stopAutoplay(); startAutoplay(); }

    update();
    startAutoplay();
}

function setupNavDropdowns() {
    const nav = document.querySelector('.header-nav');
    if (nav) {
        nav.querySelectorAll('li > a.has-dropdown').forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                if (window.innerWidth < 1024) {
                    e.preventDefault();
                }
                const li = trigger.parentElement;
                const isOpen = li.classList.contains('open');
                nav.querySelectorAll('li.open').forEach(openLi => {
                    if (openLi !== li) openLi.classList.remove('open');
                });
                li.classList.toggle('open', !isOpen);
            });
        });

        document.addEventListener('click', (e) => {
            if (!nav.contains(e.target)) {
                nav.querySelectorAll('li.open').forEach(li => li.classList.remove('open'));
            }
        });
    }
}

// Customer Management Functions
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
    
    // Show the customer sections container
    const customerContainer = document.getElementById('customer-sections');
    if (customerContainer) {
        customerContainer.style.display = 'block';
    }
    
    // Hide the main dashboard content
    const mainContent = document.querySelector('.category-grid');
    if (mainContent) {
        mainContent.style.display = 'none';
    }
    
    // Hide other sections
    const inventoryContainer = document.getElementById('inventory-sections');
    if (inventoryContainer) {
        inventoryContainer.style.display = 'none';
    }
    
    const ordersContainer = document.getElementById('orders-sections');
    if (ordersContainer) {
        ordersContainer.style.display = 'none';
    }
}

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
    if (!tableBody) return;
    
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
}

function viewCustomerDetails(customerId) {
    alert(`Viewing details for customer: ${customerId}`);
}

function editCustomer(customerId) {
    alert(`Edit customer: ${customerId}`);
}

function sendMessage(customerId) {
    alert(`Send message to: ${customerId}`);
}

function exportPurchaseHistory() {
    alert('Exporting purchase history...');
}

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