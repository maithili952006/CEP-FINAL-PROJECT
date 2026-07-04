(function(){
	function qs(key){ return new URLSearchParams(window.location.search).get(key) || ''; }
	function set(id, text){ var el=document.getElementById(id); if(el) el.textContent = text; }
	function formatINR(n){ return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(Number(n||0)); }

	function renderItems(items){
		var tbody = document.getElementById('r-items');
		tbody.innerHTML='';
		(items||[]).forEach(function(it){
			var tr = document.createElement('tr');
			var total = Number(it.quantity||0) * Number(it.price||0);
			tr.innerHTML = '<td>'+ (it.name||'') +'</td>'+
				'<td>'+ (it.quantity||0) +'</td>'+
				'<td>'+ formatINR(it.price||0) +'</td>'+
				'<td>'+ formatINR(total) +'</td>';
			tbody.appendChild(tr);
		});
	}

	function computeSubtotal(items){
		return (items||[]).reduce(function(sum,it){ return sum + Number(it.quantity||0)*Number(it.price||0); }, 0);
	}

	function downloadReceipt(){
		window.print();
	}
	window.downloadReceipt = downloadReceipt;

	function load(){
		var id = qs('id') || qs('orderId');
		if(!id){ return; }
		// Try Firestore first, then sessionStorage fallback
		var dbPromise = (window.fb && window.fb.db) ? window.fb.db.collection('orders').doc(id).get() : Promise.reject('no-db');
		Promise.resolve(dbPromise).then(function(doc){
			var o = doc.exists ? doc.data() : { orderId: id, customerName: '-', items: [] };
			// Merge with session cached data if items are missing
			try {
				if ((!o.items || !o.items.length)) {
					var cached = sessionStorage.getItem('order:'+id);
					if (cached) {
						var c = JSON.parse(cached);
						o.items = c.items || o.items;
						if (o.totalAmount == null && c.totalAmount != null) o.totalAmount = c.totalAmount;
					}
				}
			} catch (e) {}
			set('r-order-id', o.orderId || id);
			set('r-customer', o.customerName || '-');
			set('r-date', (o.createdAt && o.createdAt.toDate ? o.createdAt.toDate().toLocaleDateString() : new Date().toLocaleDateString()));
			renderItems(o.items || []);
			var subtotal = computeSubtotal(o.items);
			var grand = Number(o.totalAmount != null ? o.totalAmount : subtotal);
			set('r-subtotal', formatINR(subtotal));
			set('r-discount', formatINR(0));
			set('r-grand', formatINR(grand));
			// Persist totals/status so dashboard revenue updates
			if (window.fb && window.fb.db) {
				return window.fb.db.collection('orders').doc(id).set({
				orderId: id,
				totalAmount: grand,
				status: (o.status && o.status !== 'cancelled') ? 'completed' : o.status || 'completed',
				updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
			}, { merge: true });
			}
		}).catch(function(err){
			console.error(err);
		});
	}

	document.addEventListener('DOMContentLoaded', load);
})();


