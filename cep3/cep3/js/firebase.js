// Firebase initialization using CDN compat SDK and exposing globals on window
(function() {
	if (!window.firebase || !window.firebase.apps) {
		console.error('Firebase SDK not loaded. Ensure CDN scripts are included before js/firebase.js');
		return;
	}

	var firebaseConfig = {
		apiKey: "AIzaSyCZhTEIj7cHyM7D8A_UtrN6MdoYPmDNrXk",
		authDomain: "nursery-67083.firebaseapp.com",
		projectId: "nursery-67083",
		storageBucket: "nursery-67083.firebasestorage.app",
		messagingSenderId: "545674968125",
		appId: "1:545674968125:web:bd14418c744c6e5ef27e54",
		measurementId: "G-M5MK8SKR6P"
	};

	var app = window.firebase.apps.length ? window.firebase.app() : window.firebase.initializeApp(firebaseConfig);
	var analytics = null;
	try { analytics = window.firebase.analytics ? window.firebase.analytics() : null; } catch (e) { analytics = null; }
	var auth = window.firebase.auth();
	var db = window.firebase.firestore();

	window.fb = {
		app: app,
		auth: auth,
		db: db,
		analytics: analytics
	};
})();


