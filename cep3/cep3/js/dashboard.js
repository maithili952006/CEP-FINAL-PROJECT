(function(){
	var INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
	var LOW_STOCK_THRESHOLD = 10;

	function setText(id, value) {
		var el = document.getElementById(id);
		if (el) el.textContent = value;
	}

	function loadStats() {
		if (!window.fb || !window.fb.db) return;
		var db = window.fb.db;

		// Orders and Revenue
		db.collection('orders').get().then(function(snap){
			var totalOrders = snap.size;
			var revenue = 0;
			snap.forEach(function(doc){
				var o = doc.data();
				var isRefunded = (o.status || '').toLowerCase() === 'cancelled' || (o.status || '').toLowerCase() === 'refunded';
				if (!isRefunded) revenue += Number(o.totalAmount || 0);
			});
			setText('totalOrdersNum', String(totalOrders));
			setText('revenueNum', INR.format(revenue));
		}).catch(function(){
			setText('totalOrdersNum', '0');
			setText('revenueNum', INR.format(0));
		});

		// Active Customers
		db.collection('customers').get().then(function(snap){
			setText('activeCustomersNum', String(snap.size));
		}).catch(function(){ setText('activeCustomersNum', '0'); });

		// Low stock
		db.collection('plants').where('stock', '<=', LOW_STOCK_THRESHOLD).get().then(function(snap){
			setText('lowStockNum', String(snap.size));
			var note = document.getElementById('lowStockNote');
			if (note) note.style.visibility = snap.size > 0 ? 'visible' : 'hidden';
		}).catch(function(){ setText('lowStockNum', '0'); });
	}

	document.addEventListener('DOMContentLoaded', function(){
		loadStats();
	});
})();


