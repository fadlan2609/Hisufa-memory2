document.addEventListener('DOMContentLoaded', function() {
    // Cek login
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }
    
    // Inisialisasi
    initMessagesPage();
    
    // Load data
    loadMessages();
    
    // Update badges
    updateBadges();
});

function initMessagesPage() {
    // Update user info
    updateUserInfo();
    
    // Update date
    updateDate();
    
    // Setup event listeners
    setupEventListeners();
    
    // Set default date to today
    document.getElementById('messageDate').valueAsDate = new Date();
    
    // Set default sender to username
    const username = localStorage.getItem('username') || 'Hisufa';
    document.getElementById('messageFrom').value = username;
    
    // Character count for description
    setupCharacterCount();
    
    // Setup mobile menu
    setupMobileMenu();
    
    // Setup stars rating
    setupStars();
    
    // Setup themes
    setupThemes();
}

function updateUserInfo() {
    const username = localStorage.getItem('username') || 'Hisufa';
    document.querySelector('.user-info h3').textContent = username;
}

function updateDate() {
    const now = new Date();
    
    // Update day
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    document.getElementById('currentDay').textContent = days[now.getDay()];
    
    // Update date
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('id-ID', options);
}

function updateBadges() {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    const capsules = JSON.parse(localStorage.getItem('capsules')) || [];
    
    document.getElementById('memoryBadge').textContent = memories.length;
    document.getElementById('dreamBadge').textContent = dreams.length;
    document.getElementById('messageBadge').textContent = messages.length;
    document.getElementById('capsuleBadge').textContent = capsules.length;
}

function setupCharacterCount() {
    const textarea = document.getElementById('messageText');
    const charCount = document.getElementById('charCount');
    
    if (textarea && charCount) {
        textarea.addEventListener('input', function() {
            const length = this.value.length;
            charCount.textContent = length;
            
            if (length > 1000) {
                charCount.style.color = '#ff4757';
                textarea.style.borderColor = '#ff4757';
            } else {
                charCount.style.color = '#9b5de5';
                textarea.style.borderColor = '#e0e0e0';
            }
        });
    }
}

function setupMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    const fab = document.getElementById('fabButton');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 992) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
            }
        }
    });
    
    // FAB button for mobile
    if (fab) {
        fab.addEventListener('click', showAddMessageModal);
    }
}

function setupStars() {
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.rating);
            setStarRating(rating);
        });
    });
}

function setStarRating(rating) {
    document.querySelectorAll('.star').forEach(star => {
        const starRating = parseInt(star.dataset.rating);
        if (starRating <= rating) {
            star.classList.add('active');
            star.innerHTML = '<i class="fas fa-star"></i>';
        } else {
            star.classList.remove('active');
            star.innerHTML = '<i class="far fa-star"></i>';
        }
    });
    document.getElementById('messagePriority').value = rating;
}

function setupThemes() {
    const themes = document.querySelectorAll('.theme-option');
    themes.forEach(theme => {
        theme.addEventListener('click', function() {
            document.querySelectorAll('.theme-option').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('messageTheme').value = this.dataset.theme;
        });
    });
}

function setupEventListeners() {
    // Tambah pesan buttons
    document.querySelectorAll('.add-message-btn').forEach(btn => {
        btn.addEventListener('click', showAddMessageModal);
    });
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            filterMessages(filter);
        });
    });
    
    // Sort select
    document.getElementById('sortMessages').addEventListener('change', function() {
        sortMessages(this.value);
    });
    
    // View controls
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const view = this.dataset.view;
            toggleView(view);
        });
    });
    
    // Search
    const searchMessage = document.getElementById('searchMessage');
    const searchClear = document.getElementById('searchClear');
    
    if (searchMessage) {
        searchMessage.addEventListener('input', function(e) {
            searchMessages(e.target.value);
        });
    }
    
    if (searchClear) {
        searchClear.addEventListener('click', function() {
            document.getElementById('searchMessage').value = '';
            searchMessages('');
        });
    }
    
    // Category selector
    document.querySelectorAll('.category-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.category-option').forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('messageCategory').value = this.dataset.category;
        });
    });
    
    // Modal close
    const closeModalBtn = document.querySelector('.close-modal');
    const cancelBtn = document.querySelector('.cancel-btn');
    
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeMessageModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeMessageModal);
    
    // Form submit
    const messageForm = document.getElementById('messageForm');
    if (messageForm) messageForm.addEventListener('submit', saveMessage);
    
    // Delete modal
    document.getElementById('cancelDelete').addEventListener('click', closeDeleteModal);
    document.getElementById('confirmDelete').addEventListener('click', confirmDelete);
    
    // Logout
    document.querySelector('.logout').addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
}

function loadMessages() {
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    updateMessageStats(messages);
    displayMessages(messages);
}

function updateMessageStats(messages) {
    const username = localStorage.getItem('username') || 'Hisufa';
    
    const total = messages.length;
    const sent = messages.filter(msg => msg.from === username).length;
    const received = messages.filter(msg => msg.to === username).length;
    const important = messages.filter(msg => parseInt(msg.priority) >= 4).length;
    
    document.getElementById('totalCount').textContent = total;
    document.getElementById('sentCount').textContent = sent;
    document.getElementById('receivedCount').textContent = received;
    document.getElementById('importantCount').textContent = important;
}

function displayMessages(messages) {
    const timeline = document.getElementById('messagesTimeline');
    
    if (messages.length === 0) {
        timeline.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-envelope"></i>
                </div>
                <h3>Belum ada pesan</h3>
                <p>Mulailah dengan menulis pesan pertama Anda</p>
                <button class="add-message-btn">
                    <i class="fas fa-plus"></i>
                    Tulis Pesan Pertama
                </button>
            </div>
        `;
        
        // Reattach event listener
        document.querySelector('.add-message-btn').addEventListener('click', showAddMessageModal);
        return;
    }
    
    // Sort by date descending (newest first)
    const sortedMessages = [...messages].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    let html = '';
    
    sortedMessages.forEach(message => {
        html += createMessageItemHTML(message);
    });
    
    timeline.innerHTML = html;
    
    // Add event listeners to message cards
    reattachMessageEventListeners();
}

function createMessageItemHTML(message) {
    const date = new Date(message.date);
    const formattedDate = formatDate(message.date, true);
    const formattedTime = date.toLocaleTimeString('id-ID', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    // Tentukan kategori
    const categoryNames = {
        'love': 'Cinta',
        'future': 'Masa Depan',
        'motivation': 'Motivasi',
        'memory': 'Kenangan',
        'general': 'Umum'
    };
    
    const categoryColors = {
        'love': '#ff6b8b',
        'future': '#36d1dc',
        'motivation': '#ffb347',
        'memory': '#5b86e5',
        'general': '#9b5de5'
    };
    
    // Tentukan rating stars
    let starsHTML = '';
    const rating = parseInt(message.priority) || 3;
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            starsHTML += '<i class="fas fa-star" style="color: #ffb347; font-size: 0.9rem;"></i>';
        } else {
            starsHTML += '<i class="far fa-star" style="color: #ddd; font-size: 0.9rem;"></i>';
        }
    }
    
    // Tentukan apakah pesan dikirim atau diterima
    const username = localStorage.getItem('username') || 'Hisufa';
    const isSent = message.from === username;
    const avatarText = isSent ? message.to.charAt(0).toUpperCase() : message.from.charAt(0).toUpperCase();
    
    return `
        <div class="message-item" data-id="${message.id}">
            <div class="message-timeline-dot" style="border-color: ${categoryColors[message.category] || '#9b5de5'};"></div>
            
            <div class="message-card ${message.category}" data-id="${message.id}">
                <div class="message-header">
                    <div class="message-sender">
                        <div class="sender-avatar ${message.category}" style="background: linear-gradient(135deg, ${categoryColors[message.category] || '#9b5de5'}, ${adjustColor(categoryColors[message.category] || '#9b5de5', 20)});">
                            ${avatarText}
                        </div>
                        <div class="sender-info">
                            <h3>
                                ${isSent ? 'Kepada: ' + message.to : 'Dari: ' + message.from}
                                <span class="message-category">
                                    <i class="fas fa-${getCategoryIcon(message.category)}"></i> 
                                    ${categoryNames[message.category] || 'Umum'}
                                </span>
                            </h3>
                            <p>${message.title || 'Pesan'}</p>
                            <div class="priority-stars-small">
                                ${starsHTML}
                            </div>
                        </div>
                    </div>
                    
                    <div class="message-date">
                        <div class="date">${formattedDate}</div>
                        <div class="time">${formattedTime}</div>
                    </div>
                </div>
                
                <div class="message-content">
                    ${message.title ? `
                        <div class="message-title">${message.title}</div>
                    ` : ''}
                    
                    <div class="message-text">
                        ${message.text.substring(0, 200)}${message.text.length > 200 ? '...' : ''}
                    </div>
                </div>
                
                <div class="message-actions">
                    <button class="message-action-btn view-btn-small" data-action="view">
                        <i class="fas fa-eye"></i>
                        Lihat
                    </button>
                    <button class="message-action-btn edit-message-btn" data-action="edit">
                        <i class="fas fa-edit"></i>
                        Edit
                    </button>
                    <button class="message-action-btn delete-message-btn" data-action="delete">
                        <i class="fas fa-trash"></i>
                        Hapus
                    </button>
                </div>
            </div>
        </div>
    `;
}

function getCategoryIcon(category) {
    const icons = {
        'love': 'heart',
        'future': 'clock',
        'motivation': 'fire',
        'memory': 'camera',
        'general': 'envelope'
    };
    return icons[category] || 'envelope';
}

function adjustColor(color, amount) {
    // Simple color adjustment function
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
    return `#${(b | (g << 8) | (r << 16)).toString(16).padStart(6, '0')}`;
}

function reattachMessageEventListeners() {
    // View buttons
    document.querySelectorAll('.view-btn-small').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const messageId = this.closest('.message-card').dataset.id;
            viewMessage(messageId);
        });
    });
    
    // Edit buttons
    document.querySelectorAll('.edit-message-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const messageId = this.closest('.message-card').dataset.id;
            editMessage(messageId);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-message-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const messageId = this.closest('.message-card').dataset.id;
            showDeleteModal(messageId);
        });
    });
    
    // Card click to view
    document.querySelectorAll('.message-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('button')) {
                const messageId = this.dataset.id;
                viewMessage(messageId);
            }
        });
    });
}

function showAddMessageModal() {
    const modal = document.getElementById('messageModal');
    const form = document.getElementById('messageForm');
    
    // Reset form
    form.reset();
    document.getElementById('messageId').value = '';
    document.getElementById('modalTitle').textContent = 'Tulis Pesan Baru';
    document.getElementById('messageDate').valueAsDate = new Date();
    document.getElementById('messagePriority').value = '3';
    document.getElementById('messageTheme').value = 'default';
    document.getElementById('messageCategory').value = 'love';
    document.getElementById('charCount').textContent = '0';
    
    // Set default sender
    const username = localStorage.getItem('username') || 'Hisufa';
    document.getElementById('messageFrom').value = username;
    
    // Reset category selector
    document.querySelectorAll('.category-option').forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.category === 'love') {
            opt.classList.add('active');
        }
    });
    
    // Reset stars
    setStarRating(3);
    
    // Reset theme selector
    document.querySelectorAll('.theme-option').forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.theme === 'default') {
            opt.classList.add('active');
        }
    });
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function showEditMessageModal(message) {
    const modal = document.getElementById('messageModal');
    const form = document.getElementById('messageForm');
    
    // Fill form with message data
    document.getElementById('messageId').value = message.id;
    document.getElementById('messageFrom').value = message.from;
    document.getElementById('messageTo').value = message.to;
    document.getElementById('messageDate').value = message.date;
    document.getElementById('messageTitle').value = message.title || '';
    document.getElementById('messageText').value = message.text;
    document.getElementById('messagePriority').value = message.priority || '3';
    document.getElementById('messageCategory').value = message.category || 'love';
    document.getElementById('messageTheme').value = message.theme || 'default';
    document.getElementById('modalTitle').textContent = 'Edit Pesan';
    
    // Update character count
    document.getElementById('charCount').textContent = message.text.length;
    
    // Set category selector
    document.querySelectorAll('.category-option').forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.category === (message.category || 'love')) {
            opt.classList.add('active');
        }
    });
    
    // Set stars
    setStarRating(parseInt(message.priority) || 3);
    
    // Set theme selector
    document.querySelectorAll('.theme-option').forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.theme === (message.theme || 'default')) {
            opt.classList.add('active');
        }
    });
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMessageModal() {
    document.getElementById('messageModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function saveMessage(e) {
    e.preventDefault();
    
    const message = {
        id: document.getElementById('messageId').value || Date.now().toString(),
        from: document.getElementById('messageFrom').value.trim(),
        to: document.getElementById('messageTo').value.trim(),
        date: document.getElementById('messageDate').value,
        title: document.getElementById('messageTitle').value.trim(),
        text: document.getElementById('messageText').value.trim(),
        priority: document.getElementById('messagePriority').value,
        category: document.getElementById('messageCategory').value,
        theme: document.getElementById('messageTheme').value,
        createdAt: document.getElementById('messageId').value ? null : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Validasi
    if (!message.from) {
        showNotification('Pengirim harus diisi!', 'error');
        return;
    }
    
    if (!message.to) {
        showNotification('Penerima harus diisi!', 'error');
        return;
    }
    
    if (!message.date) {
        showNotification('Tanggal harus diisi!', 'error');
        return;
    }
    
    if (!message.text) {
        showNotification('Isi pesan harus diisi!', 'error');
        return;
    }
    
    if (message.text.length > 1000) {
        showNotification('Isi pesan maksimal 1000 karakter!', 'error');
        return;
    }
    
    // Simpan ke localStorage
    let messages = JSON.parse(localStorage.getItem('messages')) || [];
    
    if (document.getElementById('messageId').value) {
        // Update existing message
        const index = messages.findIndex(m => m.id === message.id);
        if (index !== -1) {
            message.createdAt = messages[index].createdAt;
            messages[index] = message;
        }
    } else {
        // Add new message
        message.createdAt = new Date().toISOString();
        messages.push(message);
    }
    
    localStorage.setItem('messages', JSON.stringify(messages));
    
    // Reload messages
    loadMessages();
    
    // Update badges
    updateBadges();
    
    // Close modal
    closeMessageModal();
    
    // Show success notification
    showNotification(
        document.getElementById('messageId').value ? 
        'Pesan berhasil diperbarui! ✨' : 
        'Pesan berhasil dikirim! 💌',
        'success'
    );
}

function editMessage(id) {
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    const message = messages.find(m => m.id === id);
    
    if (message) {
        showEditMessageModal(message);
    }
}

function viewMessage(id) {
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    const message = messages.find(m => m.id === id);
    
    if (message) {
        showMessageView(message);
    }
}

function showMessageView(message) {
    const modal = document.getElementById('viewMessageModal');
    const viewContainer = document.getElementById('messageView');
    
    // Tentukan kategori
    const categoryNames = {
        'love': 'Cinta & Kasih Sayang',
        'future': 'Masa Depan',
        'motivation': 'Motivasi',
        'memory': 'Kenangan',
        'general': 'Umum'
    };
    
    const categoryColors = {
        'love': '#ff6b8b',
        'future': '#36d1dc',
        'motivation': '#ffb347',
        'memory': '#5b86e5',
        'general': '#9b5de5'
    };
    
    // Tentukan rating stars
    let starsHTML = '';
    const rating = parseInt(message.priority) || 3;
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            starsHTML += '<i class="fas fa-star" style="color: #ffb347;"></i>';
        } else {
            starsHTML += '<i class="far fa-star" style="color: #ddd;"></i>';
        }
    }
    
    const viewHTML = `
        <div class="message-view-card ${message.category}" style="border-color: ${categoryColors[message.category] || '#9b5de5'};">
            <div class="message-view-header">
                <h2 class="message-view-title">${message.title || 'Pesan Tanpa Judul'}</h2>
                <div class="message-view-meta">
                    <div class="meta-item-view">
                        <i class="fas fa-user"></i>
                        <span>Dari: <strong>${message.from}</strong></span>
                    </div>
                    <div class="meta-item-view">
                        <i class="fas fa-user-friends"></i>
                        <span>Kepada: <strong>${message.to}</strong></span>
                    </div>
                    <div class="meta-item-view">
                        <i class="fas fa-calendar"></i>
                        <span>${formatDate(message.date, true)}</span>
                    </div>
                    <div class="meta-item-view">
                        <i class="fas fa-tag"></i>
                        <span>${categoryNames[message.category] || 'Umum'}</span>
                    </div>
                </div>
                <div style="margin-top: 10px;">
                    ${starsHTML}
                </div>
            </div>
            
            <div class="message-view-body">
                <div class="message-view-text">
                    ${message.text.replace(/\n/g, '<br>')}
                </div>
            </div>
            
            <div class="message-view-footer">
                <p>Pesan ini dibuat pada ${formatDate(message.createdAt, true)}</p>
            </div>
        </div>
        
        <div style="display: flex; justify-content: flex-end; gap: 15px; margin-top: 30px;">
            <button class="cancel-btn" id="closeViewBtn">
                <i class="fas fa-times"></i> Tutup
            </button>
            <button class="save-btn" id="editViewBtn">
                <i class="fas fa-edit"></i> Edit
            </button>
        </div>
    `;
    
    viewContainer.innerHTML = viewHTML;
    document.getElementById('viewModalTitle').textContent = 'Detail Pesan';
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Event listeners for view modal
    document.getElementById('closeViewBtn').addEventListener('click', function() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
    
    document.getElementById('editViewBtn').addEventListener('click', function() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        editMessage(message.id);
    });
    
    // Close modal on overlay click
    modal.querySelector('.modal-overlay').addEventListener('click', function() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
    
    // Close modal on close button click
    modal.querySelector('.close-modal').addEventListener('click', function() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
}

function showDeleteModal(id) {
    document.getElementById('deleteModal').classList.add('active');
    document.getElementById('deleteModal').dataset.messageId = id;
    document.body.style.overflow = 'hidden';
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    document.body.style.overflow = 'auto';
    delete document.getElementById('deleteModal').dataset.messageId;
}

function confirmDelete() {
    const messageId = document.getElementById('deleteModal').dataset.messageId;
    
    if (messageId) {
        let messages = JSON.parse(localStorage.getItem('messages')) || [];
        messages = messages.filter(m => m.id !== messageId);
        
        localStorage.setItem('messages', JSON.stringify(messages));
        loadMessages();
        
        updateBadges();
        
        closeDeleteModal();
        
        showNotification('Pesan berhasil dihapus! 🗑️', 'success');
    }
}

function toggleView(view) {
    const timeline = document.getElementById('messagesTimeline');
    if (view === 'grid') {
        timeline.classList.add('grid-view');
        timeline.classList.remove('timeline-view');
    } else {
        timeline.classList.add('timeline-view');
        timeline.classList.remove('grid-view');
    }
}

function filterMessages(filter) {
    let messages = JSON.parse(localStorage.getItem('messages')) || [];
    const username = localStorage.getItem('username') || 'Hisufa';
    
    let filteredMessages = messages;
    
    switch(filter) {
        case 'sent':
            filteredMessages = messages.filter(m => m.from === username);
            break;
        case 'received':
            filteredMessages = messages.filter(m => m.to === username);
            break;
        case 'important':
            filteredMessages = messages.filter(m => parseInt(m.priority) >= 4);
            break;
        case 'recent':
            // Last 7 days
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            filteredMessages = messages.filter(m => new Date(m.date) >= weekAgo);
            break;
        case 'all':
        default:
            filteredMessages = messages;
    }
    
    updateMessageStats(filteredMessages);
    
    const timeline = document.getElementById('messagesTimeline');
    if (!timeline) return;
    
    if (filteredMessages.length === 0) {
        timeline.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>Tidak ditemukan</h3>
                <p>Tidak ada pesan yang cocok dengan filter ini</p>
                <button class="add-message-btn">
                    <i class="fas fa-plus"></i>
                    Tulis Pesan Baru
                </button>
            </div>
        `;
        
        // Reattach event listener
        document.querySelector('.add-message-btn').addEventListener('click', showAddMessageModal);
        return;
    }
    
    let html = '';
    
    filteredMessages.forEach(message => {
        html += createMessageItemHTML(message);
    });
    
    timeline.innerHTML = html;
    reattachMessageEventListeners();
}

function sortMessages(sortBy) {
    let messages = JSON.parse(localStorage.getItem('messages')) || [];
    
    switch(sortBy) {
        case 'date-desc':
            messages.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'date-asc':
            messages.sort((a, b) => new Date(a.date) - new Date(b.date));
            break;
        case 'priority-desc':
            messages.sort((a, b) => {
                const aPriority = parseInt(a.priority) || 3;
                const bPriority = parseInt(b.priority) || 3;
                return bPriority - aPriority;
            });
            break;
        case 'priority-asc':
            messages.sort((a, b) => {
                const aPriority = parseInt(a.priority) || 3;
                const bPriority = parseInt(b.priority) || 3;
                return aPriority - bPriority;
            });
            break;
    }
    
    displayMessages(messages);
}

function searchMessages(query) {
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    
    if (!query.trim()) {
        displayMessages(messages);
        return;
    }
    
    const filteredMessages = messages.filter(message => 
        message.from.toLowerCase().includes(query.toLowerCase()) ||
        message.to.toLowerCase().includes(query.toLowerCase()) ||
        (message.title && message.title.toLowerCase().includes(query.toLowerCase())) ||
        message.text.toLowerCase().includes(query.toLowerCase()) ||
        message.category.toLowerCase().includes(query.toLowerCase())
    );
    
    if (filteredMessages.length === 0) {
        const timeline = document.getElementById('messagesTimeline');
        timeline.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>Tidak ditemukan</h3>
                <p>Tidak ada pesan yang cocok dengan pencarian "${query}"</p>
                <button class="add-message-btn">
                    <i class="fas fa-plus"></i>
                    Tulis Pesan Baru
                </button>
            </div>
        `;
        
        // Reattach event listener
        document.querySelector('.add-message-btn').addEventListener('click', showAddMessageModal);
    } else {
        displayMessages(filteredMessages);
    }
}

function formatDate(dateString, full = false) {
    const date = new Date(dateString);
    
    if (full) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('id-ID', options);
    }
    
    const now = new Date();
    const diffTime = Math.abs(now - date);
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
}

function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification-toast');
    if (existingNotification) existingNotification.remove();
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification-toast ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 
                           type === 'error' ? 'exclamation-circle' : 
                           'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Style notification
    notification.style.cssText = `
        position: fixed;
        top: 30px;
        right: 30px;
        background: ${type === 'success' ? '#2ed573' : 
                     type === 'error' ? '#ff4757' : 
                     '#ffb347'};
        color: white;
        padding: 20px 25px;
        border-radius: 15px;
        display: flex;
        align-items: center;
        gap: 15px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 5000;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
    `;
    
    // Add animation style if not exists
    if (!document.querySelector('#notification-style')) {
        const style = document.createElement('style');
        style.id = 'notification-style';
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

function showComingSoon() {
    showNotification('Fitur ini akan segera hadir! 🔧', 'info');
}

function logout() {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        window.location.href = 'login.html';
    }
}