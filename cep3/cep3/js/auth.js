// Simple auth helpers using firebase compat APIs
(function() {
	function guard(options) {
		var redirectTo = (options && options.redirectTo) || 'login.html';
		if (!window.fb || !window.fb.auth) {
			console.warn('Firebase not initialized; skipping auth guard');
			return;
		}
		window.fb.auth.onAuthStateChanged(function(user) {
			var path = window.location.pathname.split('/').pop();
			var isLogin = path === 'login.html' || path === '' || path === 'index.html';
			if (!user && !isLogin) {
				window.location.href = redirectTo;
			}
			if (user && isLogin) {
				window.location.href = 'dashboard.html';
			}
		});
	}

	function loginWithEmail(email, password) {
		return window.fb.auth.signInWithEmailAndPassword(email, password);
	}

	function logout() {
		// If Firebase isn't initialized, just redirect to the public landing/login page
		if (!window.fb || !window.fb.auth) {
			window.location.href = 'index.html';
			return Promise.resolve();
		}
		return window.fb.auth.signOut().then(function() {
			window.location.href = 'index.html';
		}).catch(function(err) {
			console.warn('Sign out failed', err);
			// Even if sign-out fails, redirect to the public page
			window.location.href = 'index.html';
		});
	}

	window.authHelpers = {
		guard: guard,
		loginWithEmail: loginWithEmail,
		logout: logout
	};

// Wire any logout links (<a href="#logout">) to call our logout handler
document.addEventListener('DOMContentLoaded', function() {
	var logoutLinks = document.querySelectorAll('a[href="#logout"]');
	logoutLinks.forEach(function(link) {
		link.addEventListener('click', function(e) {
			e.preventDefault();
			logout();
		});
	});
});
})();


