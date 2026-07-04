(function() {
	function createExportButton() {
		var btn = document.createElement('button');
		btn.textContent = 'Export Demo Data';
		btn.style.position = 'fixed';
		btn.style.right = '16px';
		btn.style.bottom = '16px';
		btn.style.zIndex = '9999';
		btn.style.background = '#00ab23';
		btn.style.color = '#fff';
		btn.style.border = 'none';
		btn.style.padding = '10px 14px';
		btn.style.borderRadius = '6px';
		btn.style.cursor = 'pointer';
		btn.addEventListener('click', exportAll);
		document.body.appendChild(btn);
	}

	function exportAll() {
		if (!window.fb || !window.fb.db) { alert('Firestore not initialized'); return; }
		var db = window.fb.db;
		Promise.all([
			exportCustomers(db),
			exportOrders(db)
		]).then(function() {
			alert('Demo data export complete.');
		}).catch(function(err) {
			console.error(err);
			alert('Export failed: ' + (err && err.message ? err.message : err));
		});
	}

	function exportCustomers(db) {
		var rows = document.querySelectorAll('.customers-table tbody tr');
		var batch = db.batch();
		var count = 0;
		rows.forEach(function(row) {
			var name = row.querySelector('h4') ? row.querySelector('h4').textContent.trim() : '';
			var id = row.querySelector('.customer-id') ? row.querySelector('.customer-id').textContent.replace('#','').trim() : ('CUST-' + Date.now());
			var emailEl = row.querySelector('.contact-info p');
			var phoneEl = row.querySelectorAll('.contact-info p')[1];
			var email = emailEl ? emailEl.textContent.replace(/^[^\s]*\s/, '').trim() : '';
			var phone = phoneEl ? phoneEl.textContent.replace(/^[^\s]*\s/, '').trim() : '';
			var statusEl = row.querySelector('.status-badge');
			var status = statusEl ? statusEl.textContent.trim().toLowerCase() : 'regular';
			var ref = db.collection('customers').doc(id);
			batch.set(ref, { name: name, email: email, phone: phone, status: status, createdAt: window.firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
			count++;
		});
		return count ? batch.commit() : Promise.resolve();
	}

	function exportOrders(db) {
		var cards = document.querySelectorAll('.order-card');
		var batch = db.batch();
		var count = 0;
		cards.forEach(function(card) {
			var idText = card.querySelector('h3') ? card.querySelector('h3').textContent.trim() : '';
			var id = idText.split('#').pop();
			var customer = card.querySelector('.customer-name') ? card.querySelector('.customer-name').textContent.trim() : '';
			var statusEl = card.querySelector('.status-badge');
			var status = statusEl ? statusEl.textContent.trim().toLowerCase() : '';
			var amountEl = card.querySelector('.order-value') || card.querySelector('.purchase-amount');
			var amountStr = amountEl ? amountEl.textContent.replace(/[^0-9.]/g, '') : '0';
			var amount = Number(amountStr || '0');
			var ref = db.collection('orders').doc(id);
			batch.set(ref, { orderId: id, customerName: customer, status: status, totalAmount: amount, createdAt: window.firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
			count++;
		});
		return count ? batch.commit() : Promise.resolve();
	}

	// Only show button for authenticated users
	if (window.fb && window.fb.auth) {
		window.fb.auth.onAuthStateChanged(function(user) {
			if (user) createExportButton();
		});
	}
})();


