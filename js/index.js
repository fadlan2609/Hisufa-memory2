document.addEventListener('DOMContentLoaded', function() {
    // Animasi elemen floating
    const elements = document.querySelectorAll('.element');
    elements.forEach((element, index) => {
        // Randomize animation
        const duration = 6 + Math.random() * 4;
        const delay = index * 1.5;
        
        element.style.animation = `float ${duration}s infinite ease-in-out ${delay}s`;
    });
    
    // Efek hover untuk info cards
    const infoCards = document.querySelectorAll('.info-card');
    infoCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.08)';
        });
    });
    
    // Cek jika sudah login, redirect ke dashboard
    if (localStorage.getItem('isLoggedIn') === 'true') {
        const ctaButton = document.querySelector('.cta-button');
        ctaButton.innerHTML = '<i class="fas fa-home"></i> Ke Dashboard';
        ctaButton.href = 'dashboard.html';
        
        // Tambah tombol logout kecil
        const header = document.querySelector('.landing-header');
        const logoutBtn = document.createElement('a');
        logoutBtn.href = '#';
        logoutBtn.className = 'logout-btn';
        logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
        logoutBtn.style.cssText = `
            position: absolute;
            top: 20px;
            right: 20px;
            padding: 8px 15px;
            background: rgba(255, 107, 139, 0.1);
            color: #ff6b8b;
            border-radius: 8px;
            text-decoration: none;
            font-size: 0.9rem;
            transition: all 0.3s ease;
        `;
        
        logoutBtn.addEventListener('mouseenter', function() {
            this.style.background = '#ff6b8b';
            this.style.color = 'white';
        });
        
        logoutBtn.addEventListener('mouseleave', function() {
            this.style.background = 'rgba(255, 107, 139, 0.1)';
            this.style.color = '#ff6b8b';
        });
        
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('username');
            window.location.reload();
        });
        
        header.style.position = 'relative';
        header.appendChild(logoutBtn);
    }
    
    // Efek parallax sederhana
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const heroVisual = document.querySelector('.hero-visual');
        
        if (heroVisual) {
            heroVisual.style.transform = `translateY(${scrolled * 0.05}px)`;
        }
    });
    
    // Tambah efek ketik di tagline
    const tagline = document.querySelector('.tagline');
    const originalText = tagline.textContent;
    tagline.textContent = '';
    
    let charIndex = 0;
    function typeWriter() {
        if (charIndex < originalText.length) {
            tagline.textContent += originalText.charAt(charIndex);
            charIndex++;
            setTimeout(typeWriter, 50);
        }
    }
    
    // Mulai efek ketik setelah delay
    setTimeout(typeWriter, 1000);
});