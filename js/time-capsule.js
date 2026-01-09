// Time Capsule JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Sidebar Toggle
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    const fabButton = document.getElementById('fabButton');
    
    menuToggle?.addEventListener('click', function() {
        sidebar.classList.toggle('active');
    });
    
    fabButton?.addEventListener('click', function() {
        showCreateCapsuleModal();
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(event) {
        if (window.innerWidth <= 992) {
            if (!sidebar.contains(event.target) && !menuToggle?.contains(event.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
    
    // Current Date Display
    updateCurrentDate();
    
    // Load Capsules
    loadCapsules();
    
    // Load Stats
    updateStats();
    
    // Initialize Modals
    initModals();
    
    // Initialize Form Handlers
    initFormHandlers();
    
    // Initialize Filters
    initFilters();
});

// Update Current Date
function updateCurrentDate() {
    const now = new Date();
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                   'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    
    const dayElement = document.getElementById('currentDay');
    const dateElement = document.getElementById('currentDate');
    
    if (dayElement) {
        dayElement.textContent = days[now.getDay()];
    }
    
    if (dateElement) {
        dateElement.textContent = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    }
}

// Capsule Data (Simulasi database)
let capsules = JSON.parse(localStorage.getItem('timeCapsules')) || [
    {
        id: 1,
        title: "Pesan untuk 1 Tahun ke Depan",
        openDate: "2024-12-31",
        lockType: "password",
        contentType: "message",
        theme: "classic",
        status: "active",
        createdAt: "2024-01-15",
        createdBy: "Hisufa",
        message: "Semoga di tahun depan, aku sudah mencapai setidaknya satu dari impian-impian besar yang sedang kuperjuangkan saat ini. Jangan lupa untuk tetap rendah hati dan terus belajar!",
        password: "123456",
        views: 0
    },
    {
        id: 2,
        title: "Kenangan Liburan Musim Panas",
        openDate: "2025-06-15",
        lockType: "date",
        contentType: "memory",
        theme: "golden",
        status: "active",
        createdAt: "2024-02-20",
        createdBy: "Hisufa",
        selectedMemories: [1, 2],
        views: 0
    },
    {
        id: 3,
        title: "Target Karir 2025",
        openDate: "2025-01-01",
        lockType: "shared",
        contentType: "dream",
        theme: "modern",
        status: "active",
        createdAt: "2024-03-10",
        createdBy: "Hisufa",
        selectedDreams: [3],
        sharedWith: ["rekan@email.com"],
        views: 0
    },
    {
        id: 4,
        title: "Surat untuk Diri Sendiri",
        openDate: "2024-06-01",
        lockType: "password",
        contentType: "message",
        theme: "vintage",
        status: "opened",
        createdAt: "2023-12-01",
        createdBy: "Hisufa",
        message: "Kapsul ini sudah dibuka! Isinya adalah motivasi untuk terus semangat menjalani hidup.",
        password: "bukasaya",
        openedAt: "2024-06-01",
        views: 1
    }
];

// Save capsules to localStorage
function saveCapsulesToStorage() {
    localStorage.setItem('timeCapsules', JSON.stringify(capsules));
}

// Load Capsules
function loadCapsules() {
    const capsulesGrid = document.getElementById('capsulesGrid');
    if (!capsulesGrid) return;
    
    // Get current filter
    const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    
    // Get sort option
    const sortSelect = document.getElementById('sortCapsules');
    const sortValue = sortSelect?.value || 'date-desc';
    
    // Filter capsules
    let filteredCapsules = [...capsules];
    
    switch (activeFilter) {
        case 'active':
            filteredCapsules = capsules.filter(capsule => capsule.status === 'active');
            break;
        case 'opened':
            filteredCapsules = capsules.filter(capsule => capsule.status === 'opened');
            break;
        case 'upcoming':
            filteredCapsules = capsules.filter(capsule => {
                const openDate = new Date(capsule.openDate);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const daysUntil = Math.ceil((openDate - today) / (1000 * 60 * 60 * 24));
                return capsule.status === 'active' && daysUntil <= 30 && daysUntil >= 0;
            });
            break;
        case 'mine':
            filteredCapsules = capsules.filter(capsule => capsule.createdBy === 'Hisufa');
            break;
    }
    
    // Sort capsules
    filteredCapsules.sort((a, b) => {
        switch (sortValue) {
            case 'date-asc':
                return new Date(a.openDate) - new Date(b.openDate);
            case 'date-desc':
                return new Date(b.openDate) - new Date(a.openDate);
            case 'created-asc':
                return new Date(a.createdAt) - new Date(b.createdAt);
            case 'created-desc':
                return new Date(b.createdAt) - new Date(a.createdAt);
            case 'title-asc':
                return a.title.localeCompare(b.title);
            default:
                return new Date(b.openDate) - new Date(a.openDate);
        }
    });
    
    // Search filter
    const searchInput = document.getElementById('searchCapsule');
    if (searchInput && searchInput.value) {
        const searchTerm = searchInput.value.toLowerCase();
        filteredCapsules = filteredCapsules.filter(capsule =>
            capsule.title.toLowerCase().includes(searchTerm) ||
            (capsule.message && capsule.message.toLowerCase().includes(searchTerm))
        );
    }
    
    // Clear grid
    capsulesGrid.innerHTML = '';
    
    // Check if empty
    if (filteredCapsules.length === 0) {
        capsulesGrid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-capsules"></i>
                </div>
                <h3>Tidak ada kapsul ditemukan</h3>
                <p>Coba ubah filter pencarian Anda</p>
                <button class="add-capsule-btn" onclick="showCreateCapsuleModal()">
                    <i class="fas fa-plus"></i>
                    Buat Kapsul Baru
                </button>
            </div>
        `;
        return;
    }
    
    // Add capsules to grid
    filteredCapsules.forEach(capsule => {
        const capsuleElement = createCapsuleElement(capsule);
        capsulesGrid.appendChild(capsuleElement);
    });
}

// Create Capsule Element
function createCapsuleElement(capsule) {
    const openDate = new Date(capsule.openDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysUntil = Math.ceil((openDate - today) / (1000 * 60 * 60 * 24));
    
    let statusText = 'Aktif';
    let statusClass = 'active';
    
    if (capsule.status === 'opened') {
        statusText = 'Terbuka';
        statusClass = 'opened';
    } else if (daysUntil <= 30 && daysUntil >= 0 && capsule.status === 'active') {
        statusText = 'Segera';
        statusClass = 'upcoming';
    }
    
    const contentTypes = {
        'message': { icon: 'fa-envelope', text: 'Pesan' },
        'memory': { icon: 'fa-images', text: 'Kenangan' },
        'dream': { icon: 'fa-star', text: 'Impian' },
        'mixed': { icon: 'fa-layer-group', text: 'Campuran' }
    };
    
    const contentType = contentTypes[capsule.contentType] || contentTypes.message;
    
    const lockTypes = {
        'password': { icon: 'fa-key', text: 'Password' },
        'date': { icon: 'fa-calendar-alt', text: 'Tanggal' },
        'shared': { icon: 'fa-share-alt', text: 'Dibagikan' }
    };
    
    const lockType = lockTypes[capsule.lockType] || lockTypes.password;
    
    // Format date
    const formattedDate = openDate.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
    
    // Create preview text
    let previewText = 'Kapsul waktu berisi kenangan berharga...';
    if (capsule.contentType === 'message' && capsule.message) {
        previewText = capsule.message.substring(0, 100) + (capsule.message.length > 100 ? '...' : '');
    } else if (capsule.contentType === 'memory') {
        previewText = `Berisi ${capsule.selectedMemories?.length || 0} kenangan foto`;
    } else if (capsule.contentType === 'dream') {
        previewText = `Berisi ${capsule.selectedDreams?.length || 0} impian dan wacana`;
    }
    
    const div = document.createElement('div');
    div.className = 'capsule-card';
    div.innerHTML = `
        <div class="capsule-status ${statusClass}">${statusText}</div>
        <div class="capsule-header">
            <div class="capsule-icon">
                <i class="fas ${contentType.icon}"></i>
            </div>
            <h3 class="capsule-title">${capsule.title}</h3>
            <div class="capsule-type">
                <i class="fas ${contentType.icon}"></i>
                ${contentType.text}
            </div>
        </div>
        <div class="capsule-body">
            <div class="capsule-meta">
                <div class="meta-item">
                    <i class="fas fa-calendar-check"></i>
                    <span>Buka: ${formattedDate}</span>
                </div>
                <div class="meta-item">
                    <i class="fas ${lockType.icon}"></i>
                    <span>${lockType.text}</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-user"></i>
                    <span>Dibuat oleh: ${capsule.createdBy}</span>
                </div>
            </div>
            <div class="capsule-preview">
                <p>${previewText}</p>
            </div>
            <div class="capsule-actions">
                ${capsule.status === 'active' ? `
                <button class="capsule-action-btn open-capsule-btn" data-id="${capsule.id}">
                    <i class="fas fa-unlock"></i>
                    Buka
                </button>
                ` : ''}
                <button class="capsule-action-btn view-capsule-btn" data-id="${capsule.id}">
                    <i class="fas fa-eye"></i>
                    ${capsule.status === 'opened' ? 'Lihat' : 'Pratinjau'}
                </button>
                <button class="capsule-action-btn delete-capsule-btn" data-id="${capsule.id}" title="Hapus">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
    
    return div;
}

// Update Stats
function updateStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const activeCount = capsules.filter(c => c.status === 'active').length;
    const openedCount = capsules.filter(c => c.status === 'opened').length;
    
    const upcomingCount = capsules.filter(c => {
        if (c.status !== 'active') return false;
        const openDate = new Date(c.openDate);
        const daysUntil = Math.ceil((openDate - today) / (1000 * 60 * 60 * 24));
        return daysUntil <= 30 && daysUntil >= 0;
    }).length;
    
    const totalCount = capsules.length;
    
    // Update badge counts
    const capsuleBadge = document.getElementById('capsuleBadge');
    if (capsuleBadge) capsuleBadge.textContent = totalCount;
    
    // Update stats display
    const activeCountEl = document.getElementById('activeCount');
    const openedCountEl = document.getElementById('openedCount');
    const upcomingCountEl = document.getElementById('upcomingCount');
    const totalCountEl = document.getElementById('totalCount');
    
    if (activeCountEl) activeCountEl.textContent = activeCount;
    if (openedCountEl) openedCountEl.textContent = openedCount;
    if (upcomingCountEl) upcomingCountEl.textContent = upcomingCount;
    if (totalCountEl) totalCountEl.textContent = totalCount;
}

// Initialize Modals
function initModals() {
    // Create capsule modal - FIXED
    const createCapsuleBtns = document.querySelectorAll('.add-capsule-btn:not(.mobile):not(.desktop)');
    const desktopBtn = document.querySelector('.add-capsule-btn.desktop');
    const mobileBtn = document.querySelector('.add-capsule-btn.mobile');
    
    if (desktopBtn) {
        desktopBtn.addEventListener('click', showCreateCapsuleModal);
    }
    
    if (mobileBtn) {
        mobileBtn.addEventListener('click', showCreateCapsuleModal);
    }
    
    createCapsuleBtns.forEach(btn => {
        btn.addEventListener('click', showCreateCapsuleModal);
    });
    
    // Close modal buttons
    const closeModalBtns = document.querySelectorAll('.close-modal, .cancel-btn:not(#cancelOpen):not(#cancelDelete)');
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const modal = this.closest('.capsule-modal, .open-capsule-modal, .view-capsule-modal, .confirm-modal');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Overlay click to close
    const overlays = document.querySelectorAll('.modal-overlay');
    overlays.forEach(overlay => {
        overlay.addEventListener('click', function() {
            const modal = this.closest('.capsule-modal, .open-capsule-modal, .view-capsule-modal, .confirm-modal');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Capsule grid event delegation
    const capsulesGrid = document.getElementById('capsulesGrid');
    if (capsulesGrid) {
        capsulesGrid.addEventListener('click', function(e) {
            const openBtn = e.target.closest('.open-capsule-btn');
            const viewBtn = e.target.closest('.view-capsule-btn');
            const deleteBtn = e.target.closest('.delete-capsule-btn');
            
            if (openBtn) {
                const capsuleId = parseInt(openBtn.dataset.id);
                showOpenCapsuleModal(capsuleId);
            }
            
            if (viewBtn) {
                const capsuleId = parseInt(viewBtn.dataset.id);
                showViewCapsuleModal(capsuleId);
            }
            
            if (deleteBtn) {
                const capsuleId = parseInt(deleteBtn.dataset.id);
                showDeleteModal(capsuleId);
            }
        });
    }
    
    // Confirm delete
    const confirmDeleteBtn = document.getElementById('confirmDelete');
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', deleteCapsule);
    }
    
    // Cancel delete
    const cancelDeleteBtn = document.getElementById('cancelDelete');
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', function() {
            document.getElementById('deleteModal')?.classList.remove('active');
        });
    }
}

// Show Create Capsule Modal
function showCreateCapsuleModal() {
    const modal = document.getElementById('capsuleModal');
    if (!modal) return;
    
    // Reset form
    const form = document.getElementById('capsuleForm');
    if (form) {
        form.reset();
    }
    
    document.getElementById('modalTitle').textContent = 'Buat Kapsul Waktu Baru';
    document.getElementById('capsuleId').value = '';
    
    // Reset form sections
    document.getElementById('passwordGroup').style.display = 'block';
    document.getElementById('sharedGroup').style.display = 'none';
    
    // Reset content sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    document.getElementById('messageContent').style.display = 'block';
    
    // Reset selectors
    document.querySelectorAll('.lock-type, .content-option, .theme-option').forEach(option => {
        option.classList.remove('active');
    });
    
    const passwordLock = document.querySelector('.lock-type[data-type="password"]');
    const messageContent = document.querySelector('.content-option[data-type="message"]');
    const classicTheme = document.querySelector('.theme-option[data-theme="classic"]');
    
    if (passwordLock) passwordLock.classList.add('active');
    if (messageContent) messageContent.classList.add('active');
    if (classicTheme) classicTheme.classList.add('active');
    
    // Set default values
    document.getElementById('capsuleLockType').value = 'password';
    document.getElementById('capsuleContentType').value = 'message';
    document.getElementById('capsuleTheme').value = 'classic';
    
    // Set minimum date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];
    const dateInput = document.getElementById('capsuleOpenDate');
    if (dateInput) {
        dateInput.min = minDate;
        dateInput.value = '';
        
        // Remove existing listener first
        dateInput.removeEventListener('change', updateDaysUntil);
        dateInput.addEventListener('change', updateDaysUntil);
    }
    
    // Reset counters
    const messageCharCount = document.getElementById('messageCharCount');
    if (messageCharCount) messageCharCount.textContent = '0';
    
    const daysUntil = document.getElementById('daysUntil');
    if (daysUntil) daysUntil.textContent = '0 hari lagi';
    
    // Reset shared users
    document.getElementById('sharedUsers').value = '[]';
    const sharedList = document.getElementById('sharedList');
    if (sharedList) sharedList.innerHTML = '';
    
    // Reset selected memories and dreams
    document.getElementById('selectedMemories').value = '[]';
    document.getElementById('selectedDreams').value = '[]';
    
    // Show modal
    modal.classList.add('active');
}

// Update Days Until
function updateDaysUntil() {
    const dateInput = document.getElementById('capsuleOpenDate');
    const daysUntilElement = document.getElementById('daysUntil');
    
    if (!dateInput || !dateInput.value || !daysUntilElement) return;
    
    const openDate = new Date(dateInput.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const daysUntil = Math.ceil((openDate - today) / (1000 * 60 * 60 * 24));
    
    daysUntilElement.textContent = `${daysUntil} hari lagi`;
}

// Initialize Form Handlers
function initFormHandlers() {
    // Lock type selection
    const lockTypes = document.querySelectorAll('.lock-type');
    lockTypes.forEach(type => {
        type.addEventListener('click', function() {
            const lockType = this.dataset.type;
            
            // Update active state
            lockTypes.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Update hidden input
            document.getElementById('capsuleLockType').value = lockType;
            
            // Show/hide form sections
            const passwordGroup = document.getElementById('passwordGroup');
            const sharedGroup = document.getElementById('sharedGroup');
            
            if (passwordGroup) {
                passwordGroup.style.display = lockType === 'password' ? 'block' : 'none';
            }
            
            if (sharedGroup) {
                sharedGroup.style.display = lockType === 'shared' ? 'block' : 'none';
            }
        });
    });
    
    // Content type selection
    const contentOptions = document.querySelectorAll('.content-option');
    contentOptions.forEach(option => {
        option.addEventListener('click', function() {
            const contentType = this.dataset.type;
            
            // Update active state
            contentOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            // Update hidden input
            document.getElementById('capsuleContentType').value = contentType;
            
            // Show/hide content sections
            document.querySelectorAll('.content-section').forEach(section => {
                section.style.display = 'none';
            });
            
            const contentSection = document.getElementById(`${contentType}Content`);
            if (contentSection) {
                contentSection.style.display = 'block';
            }
            
            // Load content if needed
            if (contentType === 'memory') {
                loadMemories();
            } else if (contentType === 'dream') {
                loadDreams();
            }
        });
    });
    
    // Theme selection
    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(option => {
        option.addEventListener('click', function() {
            const theme = this.dataset.theme;
            
            // Update active state
            themeOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            // Update hidden input
            document.getElementById('capsuleTheme').value = theme;
        });
    });
    
    // Show/hide password
    const showPasswordBtn = document.getElementById('showPassword');
    const showOpenPasswordBtn = document.getElementById('showOpenPassword');
    
    if (showPasswordBtn) {
        showPasswordBtn.addEventListener('click', function() {
            const passwordInput = document.getElementById('capsulePassword');
            if (!passwordInput) return;
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                passwordInput.type = 'password';
                this.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });
    }
    
    if (showOpenPasswordBtn) {
        showOpenPasswordBtn.addEventListener('click', function() {
            const passwordInput = document.getElementById('openPassword');
            if (!passwordInput) return;
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                passwordInput.type = 'password';
                this.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });
    }
    
    // Password strength
    const passwordInput = document.getElementById('capsulePassword');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strengthBar = document.querySelector('.strength-bar');
            const strengthText = document.querySelector('.strength-text');
            
            if (!strengthBar || !strengthText) return;
            
            let strength = 0;
            let text = 'Lemah';
            let width = '0%';
            let color = '#e74c3c';
            
            if (password.length >= 8) strength += 25;
            if (/[A-Z]/.test(password)) strength += 25;
            if (/[0-9]/.test(password)) strength += 25;
            if (/[^A-Za-z0-9]/.test(password)) strength += 25;
            
            if (strength >= 75) {
                text = 'Kuat';
                width = '100%';
                color = '#2ecc71';
            } else if (strength >= 50) {
                text = 'Cukup';
                width = '75%';
                color = '#f39c12';
            } else if (strength >= 25) {
                text = 'Lemah';
                width = '50%';
                color = '#e74c3c';
            } else {
                text = 'Sangat Lemah';
                width = '25%';
                color = '#e74c3c';
            }
            
            // Update strength bar
            const barFill = strengthBar.querySelector('div') || document.createElement('div');
            barFill.style.width = width;
            barFill.style.height = '100%';
            barFill.style.backgroundColor = color;
            barFill.style.transition = 'width 0.3s ease';
            
            if (!strengthBar.contains(barFill)) {
                strengthBar.appendChild(barFill);
            }
            
            strengthText.textContent = `Kekuatan: ${text}`;
            strengthText.style.color = color;
        });
    }
    
    // Character count for message
    const messageInput = document.getElementById('capsuleMessage');
    if (messageInput) {
        messageInput.addEventListener('input', function() {
            const charCount = this.value.length;
            const charCountElement = document.getElementById('messageCharCount');
            
            if (charCountElement) {
                charCountElement.textContent = charCount;
            }
            
            // Optional: Show warning if nearing limit
            const charCountContainer = document.querySelector('.char-count');
            if (charCountContainer) {
                if (charCount > 1900) {
                    charCountContainer.style.color = 'var(--warning)';
                } else {
                    charCountContainer.style.color = 'var(--gray)';
                }
            }
        });
    }
    
    // Add shared user
    const addSharedBtn = document.getElementById('addSharedBtn');
    if (addSharedBtn) {
        addSharedBtn.addEventListener('click', function() {
            const input = document.getElementById('capsuleSharedWith');
            if (!input) return;
            
            const email = input.value.trim();
            
            if (!email || !validateEmail(email)) {
                alert('Masukkan email yang valid');
                return;
            }
            
            // Add to shared list
            const sharedList = document.getElementById('sharedList');
            if (!sharedList) return;
            
            const sharedItem = document.createElement('div');
            sharedItem.className = 'shared-item';
            sharedItem.innerHTML = `
                <span>${email}</span>
                <button type="button" class="remove-shared" data-email="${email}">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            sharedList.appendChild(sharedItem);
            
            // Update hidden input
            const sharedUsersInput = document.getElementById('sharedUsers');
            if (sharedUsersInput) {
                const sharedUsers = JSON.parse(sharedUsersInput.value || '[]');
                if (!sharedUsers.includes(email)) {
                    sharedUsers.push(email);
                    sharedUsersInput.value = JSON.stringify(sharedUsers);
                }
            }
            
            // Clear input
            input.value = '';
            
            // Add remove event
            sharedItem.querySelector('.remove-shared').addEventListener('click', function() {
                const emailToRemove = this.dataset.email;
                sharedItem.remove();
                
                // Update hidden input
                const sharedUsersInput = document.getElementById('sharedUsers');
                if (sharedUsersInput) {
                    const currentSharedUsers = JSON.parse(sharedUsersInput.value || '[]');
                    const updatedSharedUsers = currentSharedUsers.filter(e => e !== emailToRemove);
                    sharedUsersInput.value = JSON.stringify(updatedSharedUsers);
                }
            });
        });
    }
    
    // Form submission
    const capsuleForm = document.getElementById('capsuleForm');
    if (capsuleForm) {
        capsuleForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveCapsule();
        });
    }
    
    // Open capsule form
    const confirmOpenBtn = document.getElementById('confirmOpen');
    if (confirmOpenBtn) {
        confirmOpenBtn.addEventListener('click', openCapsule);
    }
    
    // Cancel open button
    const cancelOpenBtn = document.getElementById('cancelOpen');
    if (cancelOpenBtn) {
        cancelOpenBtn.addEventListener('click', function() {
            document.getElementById('openCapsuleModal')?.classList.remove('active');
        });
    }
}

// Validate Email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Load Memories (Simulasi)
function loadMemories() {
    const memoriesList = document.querySelector('.memories-list');
    if (!memoriesList) return;
    
    // Simulasi data kenangan
    const memories = [
        { id: 1, title: "Liburan ke Bali", date: "2023-12-20" },
        { id: 2, title: "Wisuda Kuliah", date: "2023-07-15" },
        { id: 3, title: "Ulang Tahun ke-25", date: "2023-05-10" },
        { id: 4, title: "Project Pertama", date: "2023-03-01" }
    ];
    
    const selectedMemoriesInput = document.getElementById('selectedMemories');
    const selectedMemories = selectedMemoriesInput ? JSON.parse(selectedMemoriesInput.value || '[]') : [];
    
    memoriesList.innerHTML = '';
    
    if (memories.length === 0) {
        memoriesList.innerHTML = `
            <div class="empty-memories">
                <i class="fas fa-images"></i>
                <p>Belum ada kenangan tersedia</p>
            </div>
        `;
        return;
    }
    
    memories.forEach(memory => {
        const isSelected = selectedMemories.includes(memory.id);
        const div = document.createElement('div');
        div.className = 'item-selector';
        div.innerHTML = `
            <input type="checkbox" id="memory-${memory.id}" ${isSelected ? 'checked' : ''}>
            <div class="item-info">
                <h4>${memory.title}</h4>
                <p>${new Date(memory.date).toLocaleDateString('id-ID')}</p>
            </div>
        `;
        
        const checkbox = div.querySelector('input');
        checkbox.addEventListener('change', function() {
            updateSelectedMemories(memory.id, this.checked);
        });
        
        memoriesList.appendChild(div);
    });
}

// Update Selected Memories
function updateSelectedMemories(memoryId, isChecked) {
    const selectedMemoriesInput = document.getElementById('selectedMemories');
    if (!selectedMemoriesInput) return;
    
    const selectedMemories = JSON.parse(selectedMemoriesInput.value || '[]');
    
    if (isChecked && !selectedMemories.includes(memoryId)) {
        selectedMemories.push(memoryId);
    } else if (!isChecked) {
        const index = selectedMemories.indexOf(memoryId);
        if (index > -1) {
            selectedMemories.splice(index, 1);
        }
    }
    
    selectedMemoriesInput.value = JSON.stringify(selectedMemories);
}

// Load Dreams (Simulasi)
function loadDreams() {
    const dreamsList = document.querySelector('.dreams-list');
    if (!dreamsList) return;
    
    // Simulasi data impian
    const dreams = [
        { id: 1, title: "Naik Jabatan", targetDate: "2024-12-31" },
        { id: 2, title: "Belum Rumah", targetDate: "2025-12-31" },
        { id: 3, title: "Travel ke Jepang", targetDate: "2024-06-30" },
        { id: 4, title: "Buku Pertama", targetDate: "2024-09-30" }
    ];
    
    const selectedDreamsInput = document.getElementById('selectedDreams');
    const selectedDreams = selectedDreamsInput ? JSON.parse(selectedDreamsInput.value || '[]') : [];
    
    dreamsList.innerHTML = '';
    
    if (dreams.length === 0) {
        dreamsList.innerHTML = `
            <div class="empty-dreams">
                <i class="fas fa-star"></i>
                <p>Belum ada impian tersedia</p>
            </div>
        `;
        return;
    }
    
    dreams.forEach(dream => {
        const isSelected = selectedDreams.includes(dream.id);
        const div = document.createElement('div');
        div.className = 'item-selector';
        div.innerHTML = `
            <input type="checkbox" id="dream-${dream.id}" ${isSelected ? 'checked' : ''}>
            <div class="item-info">
                <h4>${dream.title}</h4>
                <p>Target: ${new Date(dream.targetDate).toLocaleDateString('id-ID')}</p>
            </div>
        `;
        
        const checkbox = div.querySelector('input');
        checkbox.addEventListener('change', function() {
            updateSelectedDreams(dream.id, this.checked);
        });
        
        dreamsList.appendChild(div);
    });
}

// Update Selected Dreams
function updateSelectedDreams(dreamId, isChecked) {
    const selectedDreamsInput = document.getElementById('selectedDreams');
    if (!selectedDreamsInput) return;
    
    const selectedDreams = JSON.parse(selectedDreamsInput.value || '[]');
    
    if (isChecked && !selectedDreams.includes(dreamId)) {
        selectedDreams.push(dreamId);
    } else if (!isChecked) {
        const index = selectedDreams.indexOf(dreamId);
        if (index > -1) {
            selectedDreams.splice(index, 1);
        }
    }
    
    selectedDreamsInput.value = JSON.stringify(selectedDreams);
}

// Save Capsule
function saveCapsule() {
    const capsuleId = document.getElementById('capsuleId').value;
    const title = document.getElementById('capsuleTitle').value;
    const openDate = document.getElementById('capsuleOpenDate').value;
    const lockType = document.getElementById('capsuleLockType').value;
    const contentType = document.getElementById('capsuleContentType').value;
    const theme = document.getElementById('capsuleTheme').value;
    const password = document.getElementById('capsulePassword')?.value;
    const message = document.getElementById('capsuleMessage')?.value;
    const selectedMemories = JSON.parse(document.getElementById('selectedMemories')?.value || '[]');
    const selectedDreams = JSON.parse(document.getElementById('selectedDreams')?.value || '[]');
    const sharedUsers = JSON.parse(document.getElementById('sharedUsers')?.value || '[]');
    
    // Validasi
    if (!title || !openDate) {
        alert('Judul dan tanggal buka harus diisi');
        return false;
    }
    
    if (lockType === 'password' && (!password || password.length < 4)) {
        alert('Password harus diisi minimal 4 karakter untuk kapsul bertipe password');
        return false;
    }
    
    if (lockType === 'shared' && sharedUsers.length === 0) {
        alert('Tambahkan setidaknya satu orang untuk berbagi kapsul');
        return false;
    }
    
    if (contentType === 'message' && (!message || message.trim() === '')) {
        alert('Pesan harus diisi untuk kapsul bertipe pesan');
        return false;
    }
    
    if (contentType === 'memory' && selectedMemories.length === 0) {
        alert('Pilih setidaknya satu kenangan untuk kapsul bertipe kenangan');
        return false;
    }
    
    if (contentType === 'dream' && selectedDreams.length === 0) {
        alert('Pilih setidaknya satu impian untuk kapsul bertipe impian');
        return false;
    }
    
    // Generate new ID if creating new capsule
    let newId;
    if (capsuleId) {
        newId = parseInt(capsuleId);
    } else {
        newId = capsules.length > 0 ? Math.max(...capsules.map(c => c.id)) + 1 : 1;
    }
    
    const newCapsule = {
        id: newId,
        title,
        openDate,
        lockType,
        contentType,
        theme,
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0],
        createdBy: 'Hisufa',
        views: 0
    };
    
    // Add content-specific data
    if (contentType === 'message') {
        newCapsule.message = message;
    }
    
    if (lockType === 'password') {
        newCapsule.password = password;
    }
    
    if (contentType === 'memory') {
        newCapsule.selectedMemories = selectedMemories;
    }
    
    if (contentType === 'dream') {
        newCapsule.selectedDreams = selectedDreams;
    }
    
    if (lockType === 'shared') {
        newCapsule.sharedWith = sharedUsers;
    }
    
    // Update or add capsule
    if (capsuleId) {
        const index = capsules.findIndex(c => c.id === parseInt(capsuleId));
        if (index !== -1) {
            capsules[index] = { ...capsules[index], ...newCapsule };
        }
    } else {
        capsules.push(newCapsule);
    }
    
    // Save to localStorage
    saveCapsulesToStorage();
    
    // Close modal
    document.getElementById('capsuleModal').classList.remove('active');
    
    // Reload capsules and stats
    loadCapsules();
    updateStats();
    
    // Show success message
    alert(capsuleId ? 'Kapsul berhasil diperbarui!' : 'Kapsul berhasil dibuat!');
    
    return true;
}

// Show Open Capsule Modal
function showOpenCapsuleModal(capsuleId) {
    const capsule = capsules.find(c => c.id === capsuleId);
    if (!capsule) {
        alert('Kapsul tidak ditemukan!');
        return;
    }
    
    const modal = document.getElementById('openCapsuleModal');
    if (!modal) return;
    
    // Set capsule data
    document.getElementById('openCapsuleId').value = capsuleId;
    document.getElementById('openCapsuleType').value = capsule.lockType;
    document.getElementById('openCapsuleName').textContent = capsule.title;
    
    const openDate = new Date(capsule.openDate);
    document.getElementById('openCapsuleDate').textContent = 
        `Buka pada: ${openDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    
    // Show/hide sections based on lock type
    document.getElementById('passwordInput').style.display = capsule.lockType === 'password' ? 'block' : 'none';
    document.getElementById('dateCheck').style.display = capsule.lockType === 'date' ? 'block' : 'none';
    document.getElementById('sharedInfo').style.display = capsule.lockType === 'shared' ? 'block' : 'none';
    
    // Update date check info
    if (capsule.lockType === 'date') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const openDateObj = new Date(capsule.openDate);
        const daysUntil = Math.ceil((openDateObj - today) / (1000 * 60 * 60 * 24));
        
        let message = '';
        if (daysUntil <= 0) {
            message = 'Kapsul sudah dapat dibuka!';
        } else {
            message = `Kapsul akan terbuka dalam ${daysUntil} hari`;
        }
        
        document.getElementById('remainingDays').textContent = message;
    }
    
    // Update shared info
    if (capsule.lockType === 'shared' && capsule.sharedWith) {
        const sharedUsersList = document.getElementById('sharedUsersList');
        if (sharedUsersList) {
            sharedUsersList.innerHTML = '';
            
            capsule.sharedWith.forEach(email => {
                const userDiv = document.createElement('div');
                userDiv.className = 'shared-user';
                userDiv.textContent = email;
                sharedUsersList.appendChild(userDiv);
            });
        }
    }
    
    // Clear password field
    const openPasswordInput = document.getElementById('openPassword');
    if (openPasswordInput) openPasswordInput.value = '';
    
    // Show modal
    modal.classList.add('active');
}

// Open Capsule
function openCapsule() {
    const capsuleId = parseInt(document.getElementById('openCapsuleId').value);
    const lockType = document.getElementById('openCapsuleType').value;
    const capsule = capsules.find(c => c.id === capsuleId);
    
    if (!capsule) {
        alert('Kapsul tidak ditemukan!');
        return;
    }
    
    let canOpen = false;
    
    switch (lockType) {
        case 'password':
            const password = document.getElementById('openPassword')?.value;
            canOpen = password === capsule.password;
            if (!canOpen) {
                alert('Password salah!');
                return;
            }
            break;
            
        case 'date':
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const openDate = new Date(capsule.openDate);
            canOpen = today >= openDate;
            if (!canOpen) {
                alert('Kapsul belum bisa dibuka. Tunggu hingga tanggal yang ditentukan.');
                return;
            }
            break;
            
        case 'shared':
            // For shared capsules, allow opening (in real app, you'd check permissions)
            canOpen = true;
            break;
            
        default:
            canOpen = false;
    }
    
    if (canOpen) {
        // Update capsule status
        capsule.status = 'opened';
        capsule.openedAt = new Date().toISOString().split('T')[0];
        capsule.views = (capsule.views || 0) + 1;
        
        // Save to localStorage
        saveCapsulesToStorage();
        
        // Close open modal
        document.getElementById('openCapsuleModal').classList.remove('active');
        
        // Show capsule content
        showViewCapsuleModal(capsuleId, true);
        
        // Reload capsules and stats
        loadCapsules();
        updateStats();
    }
}

// Show View Capsule Modal
function showViewCapsuleModal(capsuleId, isNewlyOpened = false) {
    const capsule = capsules.find(c => c.id === capsuleId);
    if (!capsule) {
        alert('Kapsul tidak ditemukan!');
        return;
    }
    
    const modal = document.getElementById('viewCapsuleModal');
    if (!modal) return;
    
    // Set title
    const modalTitle = document.getElementById('viewModalTitle');
    if (modalTitle) {
        modalTitle.textContent = isNewlyOpened ? 'Kapsul Waktu Telah Terbuka!' : 'Isi Kapsul Waktu';
    }
    
    // Prepare content
    const openDate = new Date(capsule.openDate);
    const createdAt = new Date(capsule.createdAt);
    const openedAt = capsule.openedAt ? new Date(capsule.openedAt) : null;
    
    const contentTypes = {
        'message': { icon: 'fa-envelope', text: 'Pesan' },
        'memory': { icon: 'fa-images', text: 'Kenangan' },
        'dream': { icon: 'fa-star', text: 'Impian' },
        'mixed': { icon: 'fa-layer-group', text: 'Campuran' }
    };
    
    const contentType = contentTypes[capsule.contentType] || contentTypes.message;
    
    const lockTypes = {
        'password': { icon: 'fa-key', text: 'Password' },
        'date': { icon: 'fa-calendar-alt', text: 'Tanggal' },
        'shared': { icon: 'fa-share-alt', text: 'Dibagikan' }
    };
    
    const lockType = lockTypes[capsule.lockType] || lockTypes.password;
    
    let contentHTML = '';
    
    if (capsule.contentType === 'message') {
        contentHTML = `
            <div class="message-content-view">
                ${capsule.message?.replace(/\n/g, '<br>') || 'Tidak ada pesan'}
            </div>
        `;
    } else if (capsule.contentType === 'memory') {
        contentHTML = `
            <div class="memories-content-view">
                <h4><i class="fas fa-images"></i> Kenangan dalam Kapsul:</h4>
                <p>Kapsul ini berisi ${capsule.selectedMemories?.length || 0} kenangan.</p>
                ${isNewlyOpened ? '<p>Silakan buka halaman Kenangan untuk melihat detailnya.</p>' : ''}
            </div>
        `;
    } else if (capsule.contentType === 'dream') {
        contentHTML = `
            <div class="dreams-content-view">
                <h4><i class="fas fa-star"></i> Impian dalam Kapsul:</h4>
                <p>Kapsul ini berisi ${capsule.selectedDreams?.length || 0} impian.</p>
                ${isNewlyOpened ? '<p>Silakan buka halaman Impian & Wacana untuk melihat detailnya.</p>' : ''}
            </div>
        `;
    }
    
    const viewContent = document.getElementById('capsuleContentView');
    if (viewContent) {
        viewContent.innerHTML = `
            <div class="capsule-header-view">
                <h2 class="capsule-title-view">${capsule.title}</h2>
                <div class="capsule-meta-view">
                    <div class="meta-item-view">
                        <i class="fas ${contentType.icon}"></i>
                        <span>${contentType.text}</span>
                    </div>
                    <div class="meta-item-view">
                        <i class="fas ${lockType.icon}"></i>
                        <span>${lockType.text}</span>
                    </div>
                    <div class="meta-item-view">
                        <i class="fas fa-calendar-check"></i>
                        <span>Dibuka: ${openDate.toLocaleDateString('id-ID')}</span>
                    </div>
                </div>
            </div>
            <div class="capsule-body-view">
                ${contentHTML}
            </div>
            <div class="capsule-footer-view">
                <p>Dibuat pada ${createdAt.toLocaleDateString('id-ID')} oleh ${capsule.createdBy}</p>
                ${openedAt ? `<p>Dibuka pada ${openedAt.toLocaleDateString('id-ID')}</p>` : ''}
            </div>
        `;
    }
    
    // Show modal
    modal.classList.add('active');
    
    // Increment view count if not newly opened
    if (!isNewlyOpened) {
        capsule.views = (capsule.views || 0) + 1;
        saveCapsulesToStorage();
    }
}

// Show Delete Modal
function showDeleteModal(capsuleId) {
    const confirmDeleteBtn = document.getElementById('confirmDelete');
    if (confirmDeleteBtn) {
        confirmDeleteBtn.dataset.id = capsuleId;
    }
    document.getElementById('deleteModal').classList.add('active');
}

// Delete Capsule
function deleteCapsule() {
    const capsuleId = parseInt(this.dataset.id);
    const index = capsules.findIndex(c => c.id === capsuleId);
    
    if (index !== -1) {
        capsules.splice(index, 1);
        saveCapsulesToStorage();
        
        // Close modal
        document.getElementById('deleteModal').classList.remove('active');
        
        // Reload capsules and stats
        loadCapsules();
        updateStats();
        
        alert('Kapsul berhasil dihapus!');
    }
}

// Initialize Filters
function initFilters() {
    // Filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Update active state
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Reload capsules
            loadCapsules();
        });
    });
    
    // Sort select
    const sortSelect = document.getElementById('sortCapsules');
    if (sortSelect) {
        sortSelect.addEventListener('change', loadCapsules);
    }
    
    // Search input
    const searchInput = document.getElementById('searchCapsule');
    const searchClear = document.getElementById('searchClear');
    
    let searchTimeout;
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(loadCapsules, 300);
        });
    }
    
    if (searchClear) {
        searchClear.addEventListener('click', function() {
            if (searchInput) searchInput.value = '';
            loadCapsules();
        });
    }
}

// Show Coming Soon Alert
function showComingSoon() {
    alert('Fitur ini akan segera hadir!');
}

// Simulasi data untuk badges lainnya
function updateOtherBadges() {
    // Simulasi data untuk badge lainnya
    const memoryBadge = document.getElementById('memoryBadge');
    const dreamBadge = document.getElementById('dreamBadge');
    const messageBadge = document.getElementById('messageBadge');
    
    if (memoryBadge) memoryBadge.textContent = '12';
    if (dreamBadge) dreamBadge.textContent = '8';
    if (messageBadge) messageBadge.textContent = '24';
}

// Initialize the page
updateOtherBadges();

// Auto-save every 30 seconds
setInterval(() => {
    saveCapsulesToStorage();
}, 30000);