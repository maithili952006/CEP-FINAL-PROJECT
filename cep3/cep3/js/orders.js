// Orders page helpers: show sections based on id and handle hash navigation
(function(){
    function showOrdersSection(sectionId) {
        if (!sectionId) return;
        var id = sectionId.replace(/^#/, '');
        var sections = document.querySelectorAll('.orders-section');
        sections.forEach(function(s){ s.classList.remove('active'); });
        var target = document.getElementById(id);
        if (target) {
            target.classList.add('active');
            // if there's a container, ensure it's visible
            var container = document.getElementById('orders-sections');
            if (container) container.style.display = 'block';
            // scroll to top of section
            try { target.scrollIntoView({ behavior: 'smooth' }); } catch(e){}
        }
    }

    // Expose globally for inline handlers
    window.showOrdersSection = showOrdersSection;

    // On load, check hash
    document.addEventListener('DOMContentLoaded', function(){
        var h = (window.location.hash || '').replace(/^#/, '');
        if (h) showOrdersSection(h);
    });
})();
