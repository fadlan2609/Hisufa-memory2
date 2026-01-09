// js/login.js - Login Page with Firebase Authentication
document.addEventListener('DOMContentLoaded', function() {
    // Cek jika sudah login
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Inisialisasi Firebase
    if (typeof firebase !== 'undefined') {
        initializeFirebase();
    } else {
        console.log('Firebase not loaded, using local login');
    }
    
    // Setup semua event listeners
    setupEventListeners();
    
    // Load remember me data
    loadRememberMe();
    
    // Start animations
    startAnimations();
});

function initializeFirebase() {
    // Firebase config sudah di-load dari data.js
    // Cek jika Firebase sudah diinisialisasi
    if (window.firebaseApp && window.firebaseAuth) {
        console.log('Firebase already initialized');
    }
}

function setupEventListeners() {
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const showPasswordBtn = document.getElementById('showPassword');
    const loginButton = document.getElementById('loginButton');
    const rememberMeCheckbox = document.getElementById('rememberMe');
    
    if (!loginForm || !usernameInput || !passwordInput) {
        console.error('Login form elements not found');
        return;
    }
    
    // Show/hide password
    if (showPasswordBtn) {
        showPasswordBtn.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }
    
    // Input focus effects
    [usernameInput, passwordInput].forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
        
        input.addEventListener('input', function() {
            validateInput(this);
        });
    });
    
    // Login form submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        await handleLogin();
    });
    
    // Remember me
    if (rememberMeCheckbox) {
        rememberMeCheckbox.addEventListener('change', function() {
            const username = usernameInput.value;
            if (this.checked && username) {
                saveRememberMe(username);
            } else {
                clearRememberMe();
            }
        });
    }
    
    // Forgot password
    const forgotPasswordBtn = document.querySelector('.forgot-password');
    if (forgotPasswordBtn) {
        forgotPasswordBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showPasswordHint();
        });
    }
    
    // Demo login button
    const demoLoginBtn = document.getElementById('demoLogin');
    if (demoLoginBtn) {
        demoLoginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('username').value = 'hisufa';
            document.getElementById('password').value = '171225';
            handleLogin();
        });
    }
}

function loadRememberMe() {
    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
        document.getElementById('username').value = rememberedUser;
        document.getElementById('rememberMe').checked = true;
    }
}

function saveRememberMe(username) {
    localStorage.setItem('rememberedUser', username);
}

function clearRememberMe() {
    localStorage.removeItem('rememberedUser');
}

function startAnimations() {
    // Floating icons animation
    const icons = document.querySelectorAll('.icon-item');
    icons.forEach((icon, index) => {
        const duration = 6 + Math.random() * 4;
        const delay = index * 1.5;
        icon.style.animation = `bounce ${duration}s infinite ease-in-out ${delay}s`;
    });
    
    // Typing effect for username placeholder
    const usernameInput = document.getElementById('username');
    if (usernameInput) {
        const placeholders = ['hisufa', 'username spesialmu', 'nama pengguna'];
        let placeholderIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        
        function typePlaceholder() {
            const currentPlaceholder = placeholders[placeholderIndex];
            
            if (isDeleting) {
                usernameInput.placeholder = currentPlaceholder.substring(0, charIndex - 1);
                charIndex--;
            } else {
                usernameInput.placeholder = currentPlaceholder.substring(0, charIndex + 1);
                charIndex++;
            }
            
            let typingSpeed = isDeleting ? 50 : 100;
            
            if (!isDeleting && charIndex === currentPlaceholder.length) {
                isDeleting = true;
                typingSpeed = 1500;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                placeholderIndex = (placeholderIndex + 1) % placeholders.length;
                typingSpeed = 500;
            }
            
            setTimeout(typePlaceholder, typingSpeed);
        }
        
        setTimeout(typePlaceholder, 1000);
    }
    
    // Add bounce animation to login button
    const loginBtn = document.getElementById('loginButton');
    if (loginBtn) {
        loginBtn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        
        loginBtn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    }
}

function validateInput(input) {
    const wrapper = input.parentElement;
    const errorElement = wrapper.parentElement.querySelector('.error-message');
    
    if (errorElement) {
        errorElement.remove();
    }
    
    wrapper.classList.remove('error');
    
    if (!input.value.trim()) {
        wrapper.classList.add('error');
        showError(input, 'Field tidak boleh kosong!');
        return false;
    }
    
    return true;
}

function showError(input, message) {
    const wrapper = input.parentElement;
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    
    wrapper.parentElement.appendChild(errorElement);
    
    // Shake animation
    wrapper.style.animation = 'shake 0.5s';
    setTimeout(() => {
        wrapper.style.animation = '';
    }, 500);
}

async function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const loginButton = document.getElementById('loginButton');
    const rememberMe = document.getElementById('rememberMe')?.checked || false;
    
    // Reset errors
    document.querySelectorAll('.error-message').forEach(el => el.remove());
    document.querySelectorAll('.input-wrapper').forEach(el => el.classList.remove('error'));
    
    // Validate inputs
    if (!username || !password) {
        if (!username) showError(document.getElementById('username'), 'Username harus diisi!');
        if (!password) showError(document.getElementById('password'), 'Password harus diisi!');
        return;
    }
    
    // Show loading state
    loginButton.classList.add('loading');
    loginButton.disabled = true;
    loginButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';
    
    try {
        // Try Firebase login first
        let loginResult;
        
        if (window.firebaseAuth && window.DataManager) {
            // Try to login with email format
            const email = username.includes('@') ? username : `${username}@memorylane.com`;
            
            loginResult = await window.DataManager.login(email, password);
            
            if (loginResult.success) {
                // Firebase login successful
                loginSuccess(username, true);
                return;
            }
        }
        
        // Fallback to local login
        if (username === 'hisufa' && password === '171225') {
            // Save remember me
            if (rememberMe) {
                saveRememberMe(username);
            }
            
            // Local login success
            loginSuccess(username, false);
        } else {
            throw new Error('Username atau password salah!');
        }
        
    } catch (error) {
        // Login failed
        loginError(error.message);
    } finally {
        // Remove loading state
        loginButton.classList.remove('loading');
        loginButton.disabled = false;
        loginButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> Masuk';
    }
}

function loginSuccess(username, isFirebase = false) {
    // Save login state
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('username', username);
    
    if (isFirebase) {
        localStorage.setItem('loginMethod', 'firebase');
        console.log('Firebase login successful');
    } else {
        localStorage.setItem('loginMethod', 'local');
        console.log('Local login successful');
    }
    
    // Show success animation
    showSuccessAnimation();
    
    // Redirect after delay
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

function loginError(message) {
    // Show error messages
    showError(document.getElementById('username'), message);
    showError(document.getElementById('password'), 'Coba cek kembali!');
    
    // Shake the form
    const loginCard = document.querySelector('.login-card');
    if (loginCard) {
        loginCard.style.animation = 'shake 0.5s';
        setTimeout(() => {
            loginCard.style.animation = '';
        }, 500);
    }
    
    // Play error sound
    playErrorSound();
}

function showSuccessAnimation() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    // Create success animation
    const successHTML = `
        <div class="success-animation" id="successAnimation">
            <div class="checkmark-circle">
                <i class="fas fa-check"></i>
            </div>
            <h3 style="color: #2ed573; margin-bottom: 10px;">Login Berhasil!</h3>
            <p style="color: #666;">Mengarahkan ke dashboard...</p>
        </div>
    `;
    
    loginForm.style.opacity = '0.5';
    loginForm.style.pointerEvents = 'none';
    
    loginForm.insertAdjacentHTML('afterend', successHTML);
    
    const successAnimation = document.getElementById('successAnimation');
    successAnimation.style.display = 'block';
    
    // Add confetti effect
    createConfetti();
}

function createConfetti() {
    const colors = ['#ff6b8b', '#ff8e53', '#36d1dc', '#5b86e5', '#a3bded'];
    const confettiCount = 80;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.innerHTML = ['✨', '🎉', '🎊', '⭐', '❤️'][Math.floor(Math.random() * 5)];
        
        // Random properties
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 15 + 8;
        const left = Math.random() * 100;
        const animationDuration = Math.random() * 2 + 1;
        
        // Apply styles
        confetti.style.cssText = `
            position: fixed;
            font-size: ${size}px;
            color: ${color};
            left: ${left}%;
            top: -30px;
            z-index: 1000;
            pointer-events: none;
            animation: confettiFall ${animationDuration}s linear forwards;
            opacity: 0.9;
        `;
        
        document.body.appendChild(confetti);
        
        // Remove after animation
        setTimeout(() => {
            confetti.remove();
        }, animationDuration * 1000);
    }
}

function playErrorSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(200, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        // Silent fail jika audio tidak tersedia
    }
}

function showPasswordHint() {
    // Create a cute modal with password hint
    const modalHTML = `
        <div class="hint-modal-overlay">
            <div class="hint-modal">
                <div class="hint-modal-header">
                    <i class="fas fa-key"></i>
                    <h3>Petunjuk Password</h3>
                    <button class="close-hint-modal">&times;</button>
                </div>
                <div class="hint-modal-body">
                    <div class="hint-content">
                        <div class="hint-icon">
                            <i class="fas fa-heart"></i>
                        </div>
                        <p>Password adalah <strong>tanggal spesial</strong> yang berarti:</p>
                        <div class="password-hint">
                            <div class="hint-part">
                                <span class="number">17</span>
                                <span class="label">Tanggal</span>
                            </div>
                            <div class="hint-part">
                                <span class="number">12</span>
                                <span class="label">Bulan</span>
                            </div>
                            <div class="hint-part">
                                <span class="number">25</span>
                                <span class="label">Tahun</span>
                            </div>
                        </div>
                        <p class="hint-final">Jadi passwordnya adalah: <code>171225</code></p>
                    </div>
                </div>
                <div class="hint-modal-footer">
                    <button class="got-it-btn">
                        <i class="fas fa-check"></i> Mengerti!
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add styles for modal
    const style = document.createElement('style');
    style.textContent = `
        .hint-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
            animation: fadeIn 0.3s ease;
            backdrop-filter: blur(3px);
        }
        
        .hint-modal {
            background: white;
            border-radius: 25px;
            width: 90%;
            max-width: 500px;
            overflow: hidden;
            animation: slideUp 0.3s ease;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        
        .hint-modal-header {
            background: linear-gradient(90deg, #ff6b8b, #ff8e53);
            color: white;
            padding: 25px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        
        .hint-modal-header i {
            font-size: 1.8rem;
        }
        
        .hint-modal-header h3 {
            font-size: 1.5rem;
            flex: 1;
            margin-left: 15px;
            font-weight: 600;
        }
        
        .close-hint-modal {
            background: none;
            border: none;
            color: white;
            font-size: 2rem;
            cursor: pointer;
            line-height: 1;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: background 0.3s;
        }
        
        .close-hint-modal:hover {
            background: rgba(255, 255, 255, 0.2);
        }
        
        .hint-modal-body {
            padding: 30px;
        }
        
        .hint-content {
            text-align: center;
        }
        
        .hint-icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #ff6b8b, #ff8e53);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 25px;
            color: white;
            font-size: 2rem;
            animation: heartbeat 1.5s infinite;
            box-shadow: 0 10px 30px rgba(255, 107, 139, 0.3);
        }
        
        .hint-content p {
            color: #666;
            margin-bottom: 20px;
            font-size: 1.1rem;
            line-height: 1.6;
        }
        
        .password-hint {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin: 30px 0;
            flex-wrap: wrap;
        }
        
        .hint-part {
            text-align: center;
            flex: 1;
            min-width: 80px;
        }
        
        .hint-part .number {
            display: block;
            width: 60px;
            height: 60px;
            background: #f0f8ff;
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.8rem;
            font-weight: 700;
            color: #ff6b8b;
            margin: 0 auto 10px;
            box-shadow: 0 5px 15px rgba(255, 107, 139, 0.2);
        }
        
        .hint-part .label {
            color: #666;
            font-size: 0.9rem;
            font-weight: 500;
        }
        
        .hint-final {
            background: #f8f9ff;
            padding: 15px;
            border-radius: 12px;
            border-left: 5px solid #36d1dc;
            margin-top: 20px;
            font-size: 1.1rem;
        }
        
        .hint-final code {
            background: #fff3cd;
            padding: 8px 15px;
            border-radius: 8px;
            font-family: 'Courier New', monospace;
            font-weight: 700;
            color: #856404;
            font-size: 1.3rem;
            margin-left: 10px;
            border: 2px solid #ffcc00;
        }
        
        .hint-modal-footer {
            padding: 20px;
            text-align: center;
            border-top: 1px solid #f0f0f0;
        }
        
        .got-it-btn {
            padding: 15px 40px;
            background: linear-gradient(90deg, #ff6b8b, #ff8e53);
            color: white;
            border: none;
            border-radius: 15px;
            font-weight: 600;
            cursor: pointer;
            font-size: 1rem;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 10px;
            margin: 0 auto;
        }
        
        .got-it-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(255, 107, 139, 0.3);
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes slideUp {
            from { transform: translateY(30px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
        
        @keyframes heartbeat {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
        }
    `;
    document.head.appendChild(style);
    
    // Event listeners for modal
    const closeBtn = document.querySelector('.close-hint-modal');
    const gotItBtn = document.querySelector('.got-it-btn');
    const overlay = document.querySelector('.hint-modal-overlay');
    
    function closeHintModal() {
        overlay.style.animation = 'fadeIn 0.3s ease reverse';
        setTimeout(() => {
            overlay.remove();
            style.remove();
        }, 300);
    }
    
    if (closeBtn) closeBtn.addEventListener('click', closeHintModal);
    if (gotItBtn) gotItBtn.addEventListener('click', closeHintModal);
    if (overlay) {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeHintModal();
            }
        });
    }
    
    // Add escape key listener
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay) {
            closeHintModal();
        }
    });
}

// Export fungsi untuk testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateInput,
        showError,
        handleLogin,
        loginSuccess,
        loginError
    };
}