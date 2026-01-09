// dashboard.js - Dashboard Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Cek login
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }
    
    // Update username
    const username = localStorage.getItem('username') || 'hisufa';
    const usernameElement = document.querySelector('.user-profile h2');
    if (usernameElement) {
        usernameElement.textContent = username;
    }
    
    // Update tanggal
    updateDate();
    
    // Load data dari localStorage
    loadDashboardData();
    
    // Setup event listeners
    setupEventListeners();
    
    // Set interval untuk update data
    setInterval(loadDashboardData, 30000); // Update setiap 30 detik
    
    // Initialize Firebase jika belum
    if (typeof initializeFirebase === 'function') {
        initializeFirebase();
    }
});

function updateDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    
    const dateString = now.toLocaleDateString('id-ID', options);
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        dateElement.textContent = dateString;
    }
}

function loadDashboardData() {
    // Ambil data dari localStorage
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    const capsules = JSON.parse(localStorage.getItem('capsules')) || [];
    
    // Update statistik
    const memoryCount = document.getElementById('memoryCount');
    const dreamCount = document.getElementById('dreamCount');
    const messageCount = document.getElementById('messageCount');
    const capsuleCount = document.getElementById('capsuleCount');
    
    if (memoryCount) memoryCount.textContent = memories.length;
    if (dreamCount) dreamCount.textContent = dreams.length;
    if (messageCount) messageCount.textContent = messages.length;
    if (capsuleCount) capsuleCount.textContent = capsules.length;
    
    // Tampilkan kenangan terbaru (maks 3)
    displayRecentMemories(memories);
    
    // Tampilkan impian mendatang (maks 3)
    displayUpcomingDreams(dreams);
    
    // Update quote harian
    updateDailyQuote();
    
    // Update sync status
    updateSyncStatus();
    
    // Update notifications
    updateNotificationBadge();
}

function displayRecentMemories(memories) {
    const container = document.getElementById('recentMemories');
    if (!container) return;
    
    if (memories.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-images"></i>
                <p>Belum ada kenangan disimpan</p>
                <a href="memories.html?action=add" class="add-btn" style="margin-top: 15px; display: inline-block;">
                    <i class="fas fa-plus"></i> Tambah Kenangan Pertama
                </a>
            </div>
        `;
        return;
    }
    
    // Urutkan berdasarkan tanggal terbaru
    const sortedMemories = [...memories].sort((a, b) => {
        const dateA = new Date(a.date || a.createdAt || 0);
        const dateB = new Date(b.date || b.createdAt || 0);
        return dateB - dateA;
    }).slice(0, 3);
    
    container.innerHTML = sortedMemories.map(memory => {
        const title = memory.title || 'Tanpa Judul';
        const description = memory.description || 'Tidak ada deskripsi';
        const date = memory.date || memory.createdAt || new Date().toISOString();
        const hasImage = memory.image || memory.imageData;
        
        return `
            <a href="memories.html?view=${memory.id}" class="memory-item" style="text-decoration: none; color: inherit; display: block;">
                <div class="memory-preview">
                    ${hasImage ? '📸' : '📝'}
                </div>
                <div class="memory-info">
                    <h4>${title.substring(0, 20)}${title.length > 20 ? '...' : ''}</h4>
                    <p>${formatDate(date)} • ${description.substring(0, 30)}${description.length > 30 ? '...' : ''}</p>
                </div>
            </a>
        `;
    }).join('');
}

function displayUpcomingDreams(dreams) {
    const container = document.getElementById('upcomingDreams');
    if (!container) return;
    
    if (dreams.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-star"></i>
                <p>Belum ada impian direncanakan</p>
                <a href="dreams.html?action=add" class="add-btn" style="margin-top: 15px; display: inline-block;">
                    <i class="fas fa-plus"></i> Tambah Impian Pertama
                </a>
            </div>
        `;
        return;
    }
    
    // Filter impian yang belum tercapai dan urutkan berdasarkan tanggal
    const now = new Date();
    const upcomingDreams = dreams
        .filter(dream => {
            const targetDate = new Date(dream.targetDate || dream.createdAt || now);
            return targetDate > now && !dream.completed;
        })
        .sort((a, b) => {
            const dateA = new Date(a.targetDate || a.createdAt || now);
            const dateB = new Date(b.targetDate || b.createdAt || now);
            return dateA - dateB;
        })
        .slice(0, 3);
    
    if (upcomingDreams.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <p>Semua impian sudah tercapai! 🎉</p>
                <a href="dreams.html?action=add" class="add-btn" style="margin-top: 15px; display: inline-block;">
                    <i class="fas fa-plus"></i> Tambah Impian Baru
                </a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = upcomingDreams.map(dream => {
        const title = dream.title || 'Tanpa Judul';
        const description = dream.description || 'Tidak ada deskripsi';
        const targetDate = dream.targetDate || dream.createdAt || new Date().toISOString();
        
        return `
            <a href="dreams.html?view=${dream.id}" class="dream-item" style="text-decoration: none; color: inherit; display: block;">
                <h4>
                    ${title.substring(0, 20)}${title.length > 20 ? '...' : ''}
                    <span class="dream-date">${formatDate(targetDate)}</span>
                </h4>
                <p>${description.substring(0, 50)}${description.length > 50 ? '...' : ''}</p>
            </a>
        `;
    }).join('');
}

function updateDailyQuote() {
    const quotes = [
        "Kenangan adalah satu-satunya surga yang tidak dapat direnggut dari kita.",
        "Impianmu adalah peta jalan menuju masa depanmu.",
        "Tuliskan harapanmu, karena kata-kata memiliki kekuatan untuk menjadi kenyataan.",
        "Setiap kenangan indah adalah permata dalam mahkota hidup.",
        "Masa depan dimulai hari ini, bukan besok.",
        "Simpan kenangan, bagikan kebahagiaan, hidupkan impian.",
        "Hidup ini bukan tentang menunggu badai berlalu, tapi tentang belajar menari di tengah hujan.",
        "Masa depan tergantung pada apa yang kamu lakukan hari ini.",
        "Kenangan terbaik dibuat bersama orang-orang terkasih.",
        "Impian tidak bekerja kecuali kamu melakukannya."
    ];
    
    // Gunakan tanggal sebagai seed untuk quote harian yang konsisten
    const today = new Date().toDateString();
    const seed = today.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const quoteIndex = seed % quotes.length;
    
    const quoteElement = document.getElementById('dailyQuote');
    if (quoteElement) {
        quoteElement.textContent = `"${quotes[quoteIndex]}"`;
    }
}

function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            return 'Tanggal tidak valid';
        }
        
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const inputDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        
        const diffTime = Math.abs(today - inputDate);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            return 'Hari ini';
        } else if (diffDays === 1) {
            return 'Kemarin';
        } else if (diffDays < 7) {
            return `${diffDays} hari lalu`;
        } else {
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        }
    } catch (error) {
        return 'Tanggal tidak valid';
    }
}

function setupEventListeners() {
    // Tombol tambah baru
    const addBtn = document.querySelector('.add-btn');
    if (addBtn) {
        addBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showAddModal();
        });
    }
    
    // Notifikasi
    const notificationBtn = document.querySelector('.notification');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            showNotifications();
        });
    }
    
    // Logout dari sidebar
    const logoutBtn = document.querySelector('.logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
    
    // Menu navigasi sidebar
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            if (this.getAttribute('href') === '#') {
                e.preventDefault();
            }
        });
    });
    
    // Sync button
    const syncBtn = document.querySelector('.sync-btn');
    if (syncBtn) {
        syncBtn.addEventListener('click', function() {
            manualSync();
        });
    }
}

function showAddModal() {
    // Hapus modal yang sudah ada
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) existingModal.remove();
    
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal">
                <div class="modal-header">
                    <h3>Tambah Baru</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <a href="memories.html?action=add" class="modal-option">
                        <i class="fas fa-images"></i>
                        <div>
                            <h4>Kenangan</h4>
                            <p>Simpan momen spesial dengan foto dan cerita</p>
                        </div>
                    </a>
                    <a href="dreams.html?action=add" class="modal-option">
                        <i class="fas fa-cloud-moon"></i>
                        <div>
                            <h4>Impian</h4>
                            <p>Rencanakan tujuan dan keinginan masa depan</p>
                        </div>
                    </a>
                    <a href="messages.html?action=add" class="modal-option">
                        <i class="fas fa-envelope"></i>
                        <div>
                            <h4>Pesan</h4>
                            <p>Tulis pesan untuk diri sendiri atau orang terkasih</p>
                        </div>
                    </a>
                    <a href="time-capsule.html?action=add" class="modal-option">
                        <i class="fas fa-capsules"></i>
                        <div>
                            <h4>Kapsul Waktu</h4>
                            <p>Simpan kenangan untuk dibuka di masa depan</p>
                        </div>
                    </a>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Styling untuk modal
    const styleId = 'modal-styles-' + Date.now();
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: fadeIn 0.3s ease;
        }
        
        .modal {
            background: white;
            border-radius: 20px;
            width: 90%;
            max-width: 500px;
            overflow: hidden;
            animation: slideUp 0.3s ease;
        }
        
        .modal-header {
            padding: 25px;
            border-bottom: 1px solid #f0f0f0;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .modal-header h3 {
            font-size: 1.5rem;
            color: #333;
            margin: 0;
        }
        
        .close-modal {
            background: none;
            border: none;
            font-size: 2rem;
            color: #666;
            cursor: pointer;
            line-height: 1;
            padding: 0;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .modal-body {
            padding: 20px;
        }
        
        .modal-option {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 20px;
            border-radius: 15px;
            text-decoration: none;
            color: inherit;
            transition: all 0.3s ease;
            margin-bottom: 10px;
        }
        
        .modal-option:hover {
            background: #f8f9ff;
            transform: translateX(5px);
        }
        
        .modal-option i {
            font-size: 2rem;
            color: #667eea;
        }
        
        .modal-option h4 {
            font-size: 1.1rem;
            color: #333;
            margin-bottom: 5px;
        }
        
        .modal-option p {
            font-size: 0.9rem;
            color: #666;
            margin: 0;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes slideUp {
            from { transform: translateY(30px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    // Event listeners untuk modal
    document.querySelector('.close-modal').addEventListener('click', function() {
        document.querySelector('.modal-overlay').remove();
        document.getElementById(styleId)?.remove();
    });
    
    document.querySelector('.modal-overlay').addEventListener('click', function(e) {
        if (e.target === this) {
            this.remove();
            document.getElementById(styleId)?.remove();
        }
    });
}

function showNotifications() {
    // Ambil data notifikasi
    const dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    const capsules = JSON.parse(localStorage.getItem('capsules')) || [];
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Hitung notifikasi
    let notificationCount = 0;
    let notificationHTML = '';
    
    // Cek kapsul waktu yang akan terbuka hari ini
    const openingCapsules = capsules.filter(capsule => {
        try {
            const openDate = new Date(capsule.openDate);
            const openDateOnly = new Date(openDate.getFullYear(), openDate.getMonth(), openDate.getDate());
            return openDateOnly.getTime() === today.getTime();
        } catch (e) {
            return false;
        }
    });
    
    if (openingCapsules.length > 0) {
        notificationCount += openingCapsules.length;
        notificationHTML += `
            <div class="notification-item">
                <i class="fas fa-capsules" style="color: #ff6b8b;"></i>
                <div>
                    <h4>${openingCapsules.length} kapsul waktu terbuka hari ini!</h4>
                    <p>Cek halaman Kapsul Waktu</p>
                </div>
            </div>
        `;
    }
    
    // Cek impian dengan target hari ini
    const todayDreams = dreams.filter(dream => {
        try {
            const targetDate = new Date(dream.targetDate);
            const targetDateOnly = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
            return targetDateOnly.getTime() === today.getTime() && !dream.completed;
        } catch (e) {
            return false;
        }
    });
    
    if (todayDreams.length > 0) {
        notificationCount += todayDreams.length;
        notificationHTML += `
            <div class="notification-item">
                <i class="fas fa-star" style="color: #ffd166;"></i>
                <div>
                    <h4>${todayDreams.length} impian mencapai target hari ini!</h4>
                    <p>Cek halaman Impian</p>
                </div>
            </div>
        `;
    }
    
    // Update badge
    const badge = document.querySelector('.badge');
    if (badge) {
        badge.textContent = notificationCount > 0 ? notificationCount : '';
        badge.style.display = notificationCount > 0 ? 'flex' : 'none';
    }
    
    // Tampilkan notifikasi
    if (notificationHTML) {
        showNotificationPanel(notificationHTML);
    } else {
        showNotificationPanel(`
            <div class="notification-item">
                <i class="fas fa-bell-slash" style="color: #95a5a6;"></i>
                <div>
                    <h4>Tidak ada notifikasi</h4>
                    <p>Semua baik-baik saja!</p>
                </div>
            </div>
        `);
    }
}

function showNotificationPanel(content) {
    // Hapus panel notifikasi sebelumnya
    const existingPanel = document.querySelector('.notification-panel');
    if (existingPanel) existingPanel.remove();
    
    const panel = document.createElement('div');
    panel.className = 'notification-panel';
    panel.innerHTML = content;
    
    // Styling
    const panelStyle = `
        position: absolute;
        top: 50px;
        right: 0;
        background: white;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        width: 350px;
        z-index: 1000;
        overflow: hidden;
        animation: slideDown 0.3s ease;
    `;
    
    const notificationItemStyle = `
        .notification-item {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 20px;
            border-bottom: 1px solid #f0f0f0;
            transition: background 0.3s ease;
            cursor: pointer;
        }
        
        .notification-item:hover {
            background: #f8f9ff;
        }
        
        .notification-item i {
            font-size: 1.5rem;
        }
        
        .notification-item h4 {
            font-size: 0.95rem;
            color: #333;
            margin-bottom: 5px;
            font-weight: 600;
        }
        
        .notification-item p {
            font-size: 0.85rem;
            color: #666;
            margin: 0;
        }
        
        .notification-item:last-child {
            border-bottom: none;
        }
        
        @keyframes slideDown {
            from { transform: translateY(-20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    `;
    
    // Add styles
    const styleId = 'notification-styles-' + Date.now();
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = notificationItemStyle;
    document.head.appendChild(style);
    
    panel.setAttribute('style', panelStyle);
    
    const notificationBtn = document.querySelector('.notification');
    if (notificationBtn) {
        // Remove existing panel
        const existing = notificationBtn.querySelector('.notification-panel');
        if (existing) existing.remove();
        
        notificationBtn.appendChild(panel);
    }
    
    // Close panel when clicking outside
    setTimeout(() => {
        const closePanel = (e) => {
            if (!panel.contains(e.target) && !e.target.closest('.notification')) {
                panel.remove();
                document.getElementById(styleId)?.remove();
                document.removeEventListener('click', closePanel);
            }
        };
        
        document.addEventListener('click', closePanel);
    }, 100);
}

function updateSyncStatus() {
    const syncElement = document.querySelector('.sync-status');
    if (!syncElement) return;
    
    const lastSync = localStorage.getItem('lastSync');
    if (!lastSync) {
        syncElement.textContent = 'Belum pernah sinkronisasi';
        syncElement.style.color = '#ff4757';
        return;
    }
    
    const date = new Date(lastSync);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 5) {
        syncElement.textContent = 'Baru saja disinkronisasi';
        syncElement.style.color = '#2ed573';
    } else if (diffMins < 60) {
        syncElement.textContent = `${diffMins} menit yang lalu`;
        syncElement.style.color = '#ffa502';
    } else {
        syncElement.textContent = date.toLocaleDateString('id-ID');
        syncElement.style.color = '#ff4757';
    }
}

function updateNotificationBadge() {
    const dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    const capsules = JSON.parse(localStorage.getItem('capsules')) || [];
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    let notificationCount = 0;
    
    // Count opening capsules
    const openingCapsules = capsules.filter(capsule => {
        try {
            const openDate = new Date(capsule.openDate);
            const openDateOnly = new Date(openDate.getFullYear(), openDate.getMonth(), openDate.getDate());
            return openDateOnly.getTime() === today.getTime();
        } catch (e) {
            return false;
        }
    });
    
    notificationCount += openingCapsules.length;
    
    // Count today's dreams
    const todayDreams = dreams.filter(dream => {
        try {
            const targetDate = new Date(dream.targetDate);
            const targetDateOnly = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
            return targetDateOnly.getTime() === today.getTime() && !dream.completed;
        } catch (e) {
            return false;
        }
    });
    
    notificationCount += todayDreams.length;
    
    const badge = document.querySelector('.badge');
    if (badge) {
        badge.textContent = notificationCount > 0 ? notificationCount : '';
        badge.style.display = notificationCount > 0 ? 'flex' : 'none';
    }
}

async function manualSync() {
    if (!window.DataManager || !window.firebaseAuth) {
        showNotification('Firebase tidak terinisialisasi', 'error');
        return;
    }
    
    const user = firebaseAuth.currentUser;
    if (!user) {
        showNotification('Silakan login terlebih dahulu', 'error');
        return;
    }
    
    const syncBtn = document.querySelector('.sync-btn');
    const originalText = syncBtn.innerHTML;
    
    try {
        syncBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        syncBtn.disabled = true;
        
        const result = await DataManager.syncWithCloud(user.uid);
        
        if (result.success) {
            showNotification('Data berhasil disinkronisasi', 'success');
            loadDashboardData(); // Refresh data
        } else {
            showNotification('Gagal sinkronisasi: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    } finally {
        syncBtn.innerHTML = originalText;
        syncBtn.disabled = false;
    }
}

function showNotification(message, type = 'info') {
    if (typeof DataManager !== 'undefined' && DataManager.showNotification) {
        DataManager.showNotification(message, type);
    } else {
        // Fallback notification
        alert(message);
    }
}

function logout() {
    // Use DataManager if available
    if (typeof DataManager !== 'undefined' && DataManager.logout) {
        DataManager.logout().then(() => {
            window.location.href = 'login.html';
        });
    } else {
        // Fallback logout
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        localStorage.removeItem('userId');
        window.location.href = 'login.html';
    }
}