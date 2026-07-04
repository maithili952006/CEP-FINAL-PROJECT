(function() {
    // Check Firebase initialization
    function ensureFirebase() {
        if (!window.fb || !window.fb.db) {
            console.error('Firebase not initialized');
            alert('Database connection not available. Please refresh the page.');
            return false;
        }
        return true;
    }

    // Delete function with proper error handling
    function deletePlant(plantId, plantName) {
        if (!ensureFirebase()) return;
        
        if (confirm('Are you sure you want to delete "' + (plantName || 'this plant') + '"?\nThis action cannot be undone.')) {
            // Show loading state
            const deleteBtn = document.querySelector(`tr[data-plant-id="${plantId}"] .delete-btn`);
            if (deleteBtn) {
                deleteBtn.disabled = true;
                deleteBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            }

            // Delete from Firestore
            window.fb.db.collection('plants').doc(plantId).delete()
                .then(() => {
                    console.log('Plant deleted:', plantId);
                    // UI will update via snapshot listener
                })
                .catch(error => {
                    console.error('Delete failed:', error);
                    alert('Failed to delete plant: ' + error.message);
                    // Reset delete button
                    if (deleteBtn) {
                        deleteBtn.disabled = false;
                        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
                    }
                });
        }
    }

    // Make delete function globally available
    window.deletePlant = deletePlant;

    function renderPlantsIntoStockTable(plants) {
        var tbody = document.getElementById('stockTableBody');
        if (!tbody) return;
        tbody.innerHTML = '';
        plants.forEach(function(p) {
            var tr = document.createElement('tr');
            tr.setAttribute('data-plant-id', p.id); // Store plant ID for delete/edit
            var imgSrc = p.photoUrl || 'https://via.placeholder.com/50x50/00ab23/ffffff?text=' + (p.name ? p.name.charAt(0).toUpperCase() : 'P');
            tr.innerHTML = '\n\
\t\t\t\t<td><img src="' + imgSrc + '" alt="' + (p.name || '') + '" class="plant-thumb"></td>\n\
\t\t\t\t<td>' + (p.name || '') + '</td>\n\
\t\t\t\t<td><span class="category-badge ' + (p.category || '') + '">' + (capitalize(p.category || '')) + '</span></td>\n\
\t\t\t\t<td>₹' + (Number(p.price || 0)) + '</td>\n\
\t\t\t\t<td><input type="number" value="' + (Number(p.stock || 0)) + '" min="0" class="stock-input"></td>\n\
\t\t\t\t<td><label class="toggle-switch"><input type="checkbox" ' + ((p.active !== false) ? 'checked' : '') + '><span class="slider"></span></label></td>\n\
\t\t\t\t<td><button class="btn-icon edit-btn" title="Edit"><i class="fas fa-edit"></i></button> <button class="btn-icon delete-btn" title="Delete" onclick="deletePlant(\'' + p.id + '\', \'' + (p.name || '').replace(/\'/g, '\\\'') + '\')"><i class="fas fa-trash"></i></button></td>';
			tbody.appendChild(tr);
		});
	}

	function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

	function loadPlants() {
		if (!window.fb || !window.fb.db) return;
		var tbody = document.getElementById('stockTableBody');
		if (!tbody) return;
		window.fb.db.collection('plants').orderBy('name').onSnapshot(function(snap) {
			var list = [];
			snap.forEach(function(doc) { list.push(doc.data()); });
			renderPlantsIntoStockTable(list);
		});
	}

	// Global delete function (needs to be global for onclick handler)
	window.deletePlant = function(plantId) {
		if (!plantId || !window.fb || !window.fb.db) {
			console.error('Cannot delete: Missing plant ID or Firebase');
			return;
		}

		if (!confirm('Are you sure you want to delete this plant? This cannot be undone.')) {
			return;
		}

		window.fb.db.collection('plants').doc(plantId).delete()
			.then(function() {
				console.log('Plant deleted successfully');
				// The UI will update automatically through the snapshot listener
			})
			.catch(function(error) {
				console.error('Error deleting plant:', error);
				alert('Failed to delete plant. Please try again.');
			});
	};

	function loadPlants() {
        if (!ensureFirebase()) return;
        
        var tbody = document.getElementById('stockTableBody');
        if (!tbody) {
            console.warn('Stock table not found in page');
            return;
        }

        // Show loading state
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;"><i class="fas fa-spinner fa-spin"></i> Loading plants...</td></tr>';

        window.fb.db.collection('plants')
            .orderBy('name')
            .onSnapshot(function(snap) {
                var list = [];
                snap.forEach(function(doc) {
                    // Include the document ID in the data
                    var data = doc.data();
                    data.id = doc.id;
                    list.push(data);
                });
                
                if (list.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;">No plants found. <a href="add-new-plant.html" style="color:#2e7d32;text-decoration:none;font-weight:bold;">Add your first plant</a></td></tr>';
                } else {
                    renderPlantsIntoStockTable(list);
                }
            }, function(error) {
                console.error('Error loading plants:', error);
                tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;color:#c62828;"><i class="fas fa-exclamation-triangle"></i> Error loading plants. Please refresh the page.</td></tr>';
            });
    }

	// Wire up table event handlers
	document.addEventListener('DOMContentLoaded', function() {
		loadPlants();

		// Add click handler for the table body (event delegation)
		var tbody = document.getElementById('stockTableBody');
		if (tbody) {
			tbody.addEventListener('click', function(e) {
				var deleteBtn = e.target.closest('.delete-btn');
				if (deleteBtn) {
					var tr = deleteBtn.closest('tr');
					if (tr) {
						var plantId = tr.getAttribute('data-plant-id');
						if (plantId) {
							deletePlant(plantId);
						}
					}
				}
			});
		}
	});
})();
