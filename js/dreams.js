document.addEventListener('DOMContentLoaded', function() {
    // Cek login
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }
    
    // Inisialisasi
    initDreamsPage();
    
    // Load data
    loadDreams();
    
    // Update badges
    updateBadges();
});

function initDreamsPage() {
    // Update user info
    updateUserInfo();
    
    // Update date
    updateDate();
    
    // Setup event listeners
    setupEventListeners();
    
    // Set default date to today + 30 days
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setDate(today.getDate() + 30);
    document.getElementById('dreamTargetDate').valueAsDate = nextMonth;
    
    // Character count for description
    setupCharacterCount();
    
    // Setup mobile menu
    setupMobileMenu();
    
    // Setup steps
    setupSteps();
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
    const textarea = document.getElementById('dreamDescription');
    const charCount = document.getElementById('charCount');
    
    if (textarea && charCount) {
        textarea.addEventListener('input', function() {
            const length = this.value.length;
            charCount.textContent = length;
            
            if (length > 1000) {
                charCount.style.color = '#ff4757';
                textarea.style.borderColor = '#ff4757';
            } else {
                charCount.style.color = '#36d1dc';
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
        fab.addEventListener('click', showAddDreamModal);
    }
}

function setupSteps() {
    const addStepBtn = document.getElementById('addStepBtn');
    const stepsContainer = document.getElementById('stepsContainer');
    
    if (addStepBtn && stepsContainer) {
        addStepBtn.addEventListener('click', function() {
            addStep();
        });
        
        // Initialize with one empty step
        addStep();
    }
}

function addStep() {
    const stepsContainer = document.getElementById('stepsContainer');
    const stepCount = stepsContainer.children.length + 1;
    
    const stepHTML = `
        <div class="step-item" data-index="${stepCount}">
            <div class="step-number">${stepCount}</div>
            <input type="text" class="step-input" placeholder="Langkah ${stepCount}..." data-index="${stepCount}">
            <button type="button" class="remove-step" onclick="removeStep(this)">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    stepsContainer.insertAdjacentHTML('beforeend', stepHTML);
    updateStepsData();
}

function removeStep(button) {
    const stepItem = button.closest('.step-item');
    stepItem.remove();
    renumberSteps();
    updateStepsData();
}

function renumberSteps() {
    const stepsContainer = document.getElementById('stepsContainer');
    const stepItems = stepsContainer.querySelectorAll('.step-item');
    
    stepItems.forEach((item, index) => {
        const stepNumber = item.querySelector('.step-number');
        const stepInput = item.querySelector('.step-input');
        const newIndex = index + 1;
        
        item.dataset.index = newIndex;
        stepNumber.textContent = newIndex;
        stepInput.placeholder = `Langkah ${newIndex}...`;
        stepInput.dataset.index = newIndex;
    });
}

function updateStepsData() {
    const stepsContainer = document.getElementById('stepsContainer');
    const stepInputs = stepsContainer.querySelectorAll('.step-input');
    const steps = [];
    
    stepInputs.forEach(input => {
        if (input.value.trim()) {
            steps.push(input.value.trim());
        }
    });
    
    document.getElementById('dreamSteps').value = JSON.stringify(steps);
}

function setupEventListeners() {
    // Tambah impian buttons
    document.querySelectorAll('.add-dream-btn').forEach(btn => {
        btn.addEventListener('click', showAddDreamModal);
    });
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            filterDreams(filter);
        });
    });
    
    // Sort select
    document.getElementById('sortDreams').addEventListener('change', function() {
        sortDreams(this.value);
    });
    
    // Search
    const searchDream = document.getElementById('searchDream');
    const searchClear = document.getElementById('searchClear');
    
    if (searchDream) {
        searchDream.addEventListener('input', function(e) {
            searchDreams(e.target.value);
        });
    }
    
    if (searchClear) {
        searchClear.addEventListener('click', function() {
            document.getElementById('searchDream').value = '';
            searchDreams('');
        });
    }
    
    // View toggle
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const view = this.dataset.view;
            toggleView(view);
        });
    });
    
    // Priority selector
    document.querySelectorAll('.priority-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.priority-option').forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('dreamPriority').value = this.dataset.priority;
        });
    });
    
    // Step inputs
    const stepsContainer = document.getElementById('stepsContainer');
    if (stepsContainer) {
        stepsContainer.addEventListener('input', function(e) {
            if (e.target.classList.contains('step-input')) {
                updateStepsData();
            }
        });
    }
    
    // Modal close
    const closeModalBtn = document.querySelector('.close-modal');
    const cancelBtn = document.querySelector('.cancel-btn');
    
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeDreamModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeDreamModal);
    
    // Form submit
    const dreamForm = document.getElementById('dreamForm');
    if (dreamForm) dreamForm.addEventListener('submit', saveDream);
    
    // Delete modal
    document.getElementById('cancelDelete').addEventListener('click', closeDeleteModal);
    document.getElementById('confirmDelete').addEventListener('click', confirmDelete);
    
    // Achieve modal
    document.getElementById('cancelAchieve').addEventListener('click', closeAchieveModal);
    document.getElementById('confirmAchieve').addEventListener('click', confirmAchieve);
    
    // Logout
    document.querySelector('.logout').addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
}

function loadDreams() {
    const dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    updateDreamStats(dreams);
    displayDreams(dreams);
}

function updateDreamStats(dreams) {
    const now = new Date();
    
    const pending = dreams.filter(dream => !dream.achieved);
    const achieved = dreams.filter(dream => dream.achieved);
    const upcoming = dreams.filter(dream => {
        if (dream.achieved) return false;
        const targetDate = new Date(dream.targetDate);
        return targetDate > now;
    });
    
    document.getElementById('pendingCount').textContent = pending.length;
    document.getElementById('achievedCount').textContent = achieved.length;
    document.getElementById('upcomingCount').textContent = upcoming.length;
    document.getElementById('totalCount').textContent = dreams.length;
}

function displayDreams(dreams) {
    const grid = document.getElementById('dreamsGrid');
    
    if (dreams.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-star"></i>
                </div>
                <h3>Belum ada impian</h3>
                <p>Mulailah dengan menambahkan impian pertama Anda</p>
                <button class="add-dream-btn">
                    <i class="fas fa-plus"></i>
                    Tambah Impian Pertama
                </button>
            </div>
        `;
        
        // Reattach event listener
        document.querySelector('.add-dream-btn').addEventListener('click', showAddDreamModal);
        return;
    }
    
    // Sort by target date ascending (closest first)
    const sortedDreams = [...dreams].sort((a, b) => 
        new Date(a.targetDate) - new Date(b.targetDate)
    );
    
    let html = '';
    
    sortedDreams.forEach(dream => {
        html += createDreamCardHTML(dream);
    });
    
    grid.innerHTML = html;
    
    // Add event listeners to dream cards
    reattachDreamEventListeners();
}

function createDreamCardHTML(dream) {
    const now = new Date();
    const targetDate = new Date(dream.targetDate);
    const createdDate = new Date(dream.createdAt);
    
    // Hitung progress
    const totalDays = Math.floor((targetDate - createdDate) / (1000 * 60 * 60 * 24));
    const daysPassed = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));
    const progress = Math.min(Math.max((daysPassed / totalDays) * 100, 0), 100);
    
    // Tentukan status
    let status = 'pending';
    let statusText = 'Dalam Proses';
    
    if (dream.achieved) {
        status = 'achieved';
        statusText = 'Tercapai';
    } else if (now > targetDate) {
        status = 'overdue';
        statusText = 'Terlambat';
    } else if (dream.priority === 'high') {
        status = 'urgent';
        statusText = 'Mendesak';
    }
    
    // Tentukan kategori
    const categoryNames = {
        'personal': 'Personal',
        'career': 'Karir',
        'education': 'Pendidikan',
        'financial': 'Keuangan',
        'health': 'Kesehatan',
        'travel': 'Travel',
        'relationship': 'Hubungan',
        'hobby': 'Hobi',
        'other': 'Lainnya'
    };
    
    // Parse steps jika ada
    let steps = [];
    try {
        steps = JSON.parse(dream.steps || '[]');
    } catch (e) {
        steps = [];
    }
    
    return `
        <div class="dream-card ${status}" data-id="${dream.id}">
            <div class="dream-header">
                <h3 class="dream-title">${dream.title}</h3>
                <span class="dream-status ${status}">${statusText}</span>
            </div>
            
            <div class="dream-meta">
                <div class="meta-item">
                    <i class="far fa-calendar-check"></i>
                    <span>Target: </span>
                    <span class="value">${formatDate(dream.targetDate)}</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-tag"></i>
                    <span>Kategori: </span>
                    <span class="value">${categoryNames[dream.category] || 'Lainnya'}</span>
                </div>
                <div class="priority-badge ${dream.priority || 'medium'}">
                    <i class="fas fa-flag"></i>
                    ${dream.priority === 'high' ? 'Tinggi' : 
                      dream.priority === 'low' ? 'Rendah' : 'Sedang'}
                </div>
            </div>
            
            <p class="dream-description">${dream.description}</p>
            
            ${steps.length > 0 ? `
                <div class="dream-steps">
                    <strong>Langkah-langkah:</strong>
                    <ul style="margin-top: 8px; padding-left: 20px;">
                        ${steps.slice(0, 3).map((step, index) => `
                            <li style="margin-bottom: 5px; color: #666;">${step}</li>
                        `).join('')}
                        ${steps.length > 3 ? `
                            <li style="color: #36d1dc; font-weight: 600;">...dan ${steps.length - 3} langkah lainnya</li>
                        ` : ''}
                    </ul>
                </div>
            ` : ''}
            
            ${!dream.achieved ? `
                <div class="dream-progress">
                    <div class="progress-header">
                        <span class="progress-label">Progress</span>
                        <span class="progress-percentage">${Math.round(progress)}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill ${dream.priority || 'medium'}" style="width: ${progress}%;"></div>
                    </div>
                </div>
            ` : ''}
            
            <div class="dream-actions">
                ${!dream.achieved ? `
                    <button class="dream-action-btn achieve-btn" data-action="achieve">
                        <i class="fas fa-check-circle"></i>
                        Tandai Tercapai
                    </button>
                ` : ''}
                <button class="dream-action-btn edit-btn" data-action="edit">
                    <i class="fas fa-edit"></i>
                    Edit
                </button>
                <button class="dream-action-btn delete-btn" data-action="delete">
                    <i class="fas fa-trash"></i>
                    Hapus
                </button>
            </div>
        </div>
    `;
}

function reattachDreamEventListeners() {
    // Edit buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const dreamId = this.closest('.dream-card').dataset.id;
            editDream(dreamId);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const dreamId = this.closest('.dream-card').dataset.id;
            showDeleteModal(dreamId);
        });
    });
    
    // Achieve buttons
    document.querySelectorAll('.achieve-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const dreamId = this.closest('.dream-card').dataset.id;
            showAchieveModal(dreamId);
        });
    });
    
    // Card click to view details
    document.querySelectorAll('.dream-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('button')) {
                const dreamId = this.dataset.id;
                viewDreamDetails(dreamId);
            }
        });
    });
}

function showAddDreamModal() {
    const modal = document.getElementById('dreamModal');
    const form = document.getElementById('dreamForm');
    
    // Reset form
    form.reset();
    document.getElementById('dreamId').value = '';
    document.getElementById('modalTitle').textContent = 'Tambah Impian Baru';
    document.getElementById('dreamTargetDate').valueAsDate = new Date(new Date().setDate(new Date().getDate() + 30));
    document.getElementById('dreamPriority').value = 'medium';
    document.getElementById('dreamSteps').value = '[]';
    document.getElementById('charCount').textContent = '0';
    
    // Reset priority selector
    document.querySelectorAll('.priority-option').forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.priority === 'medium') {
            opt.classList.add('active');
        }
    });
    
    // Reset steps
    const stepsContainer = document.getElementById('stepsContainer');
    stepsContainer.innerHTML = '';
    addStep(); // Add first empty step
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function showEditDreamModal(dream) {
    const modal = document.getElementById('dreamModal');
    const form = document.getElementById('dreamForm');
    
    // Fill form with dream data
    document.getElementById('dreamId').value = dream.id;
    document.getElementById('dreamTitle').value = dream.title;
    document.getElementById('dreamTargetDate').value = dream.targetDate;
    document.getElementById('dreamCategory').value = dream.category || 'personal';
    document.getElementById('dreamDescription').value = dream.description;
    document.getElementById('dreamPriority').value = dream.priority || 'medium';
    document.getElementById('dreamSteps').value = dream.steps || '[]';
    document.getElementById('modalTitle').textContent = 'Edit Impian';
    
    // Update character count
    document.getElementById('charCount').textContent = dream.description.length;
    
    // Set priority selector
    document.querySelectorAll('.priority-option').forEach(opt => {
        opt.classList.remove('active');
        if (opt.dataset.priority === (dream.priority || 'medium')) {
            opt.classList.add('active');
        }
    });
    
    // Set steps
    const stepsContainer = document.getElementById('stepsContainer');
    stepsContainer.innerHTML = '';
    
    let steps = [];
    try {
        steps = JSON.parse(dream.steps || '[]');
    } catch (e) {
        steps = [];
    }
    
    if (steps.length > 0) {
        steps.forEach((step, index) => {
            const stepHTML = `
                <div class="step-item" data-index="${index + 1}">
                    <div class="step-number">${index + 1}</div>
                    <input type="text" class="step-input" value="${step}" data-index="${index + 1}">
                    <button type="button" class="remove-step" onclick="removeStep(this)">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            stepsContainer.insertAdjacentHTML('beforeend', stepHTML);
        });
    } else {
        addStep();
    }
    
    updateStepsData();
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeDreamModal() {
    document.getElementById('dreamModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function saveDream(e) {
    e.preventDefault();
    
    const dream = {
        id: document.getElementById('dreamId').value || Date.now().toString(),
        title: document.getElementById('dreamTitle').value.trim(),
        targetDate: document.getElementById('dreamTargetDate').value,
        category: document.getElementById('dreamCategory').value,
        priority: document.getElementById('dreamPriority').value,
        description: document.getElementById('dreamDescription').value.trim(),
        steps: document.getElementById('dreamSteps').value,
        achieved: false,
        createdAt: document.getElementById('dreamId').value ? null : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Validasi
    if (!dream.title) {
        showNotification('Judul harus diisi!', 'error');
        return;
    }
    
    if (!dream.targetDate) {
        showNotification('Target tanggal harus diisi!', 'error');
        return;
    }
    
    if (!dream.description) {
        showNotification('Deskripsi harus diisi!', 'error');
        return;
    }
    
    if (dream.description.length > 1000) {
        showNotification('Deskripsi maksimal 1000 karakter!', 'error');
        return;
    }
    
    // Validasi tanggal target harus di masa depan
    const targetDate = new Date(dream.targetDate);
    const now = new Date();
    if (targetDate <= now) {
        showNotification('Target tanggal harus di masa depan!', 'error');
        return;
    }
    
    // Simpan ke localStorage
    let dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    
    if (document.getElementById('dreamId').value) {
        // Update existing dream
        const index = dreams.findIndex(d => d.id === dream.id);
        if (index !== -1) {
            dream.achieved = dreams[index].achieved;
            dream.createdAt = dreams[index].createdAt;
            dreams[index] = dream;
        }
    } else {
        // Add new dream
        dream.createdAt = new Date().toISOString();
        dreams.push(dream);
    }
    
    localStorage.setItem('dreams', JSON.stringify(dreams));
    
    // Reload dreams
    loadDreams();
    
    // Update badges
    updateBadges();
    
    // Close modal
    closeDreamModal();
    
    // Show success notification
    showNotification(
        document.getElementById('dreamId').value ? 
        'Impian berhasil diperbarui! ✨' : 
        'Impian berhasil ditambahkan! 🌟',
        'success'
    );
}

function editDream(id) {
    const dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    const dream = dreams.find(d => d.id === id);
    
    if (dream) {
        showEditDreamModal(dream);
    }
}

function showDeleteModal(id) {
    document.getElementById('deleteModal').classList.add('active');
    document.getElementById('deleteModal').dataset.dreamId = id;
    document.body.style.overflow = 'hidden';
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    document.body.style.overflow = 'auto';
    delete document.getElementById('deleteModal').dataset.dreamId;
}

function confirmDelete() {
    const dreamId = document.getElementById('deleteModal').dataset.dreamId;
    
    if (dreamId) {
        let dreams = JSON.parse(localStorage.getItem('dreams')) || [];
        dreams = dreams.filter(d => d.id !== dreamId);
        
        localStorage.setItem('dreams', JSON.stringify(dreams));
        loadDreams();
        
        updateBadges();
        
        closeDeleteModal();
        
        showNotification('Impian berhasil dihapus! 🗑️', 'success');
    }
}

function showAchieveModal(id) {
    document.getElementById('achieveModal').classList.add('active');
    document.getElementById('achieveModal').dataset.dreamId = id;
    document.body.style.overflow = 'hidden';
}

function closeAchieveModal() {
    document.getElementById('achieveModal').classList.remove('active');
    document.body.style.overflow = 'auto';
    delete document.getElementById('achieveModal').dataset.dreamId;
}

function confirmAchieve() {
    const dreamId = document.getElementById('achieveModal').dataset.dreamId;
    
    if (dreamId) {
        let dreams = JSON.parse(localStorage.getItem('dreams')) || [];
        const index = dreams.findIndex(d => d.id === dreamId);
        
        if (index !== -1) {
            dreams[index].achieved = true;
            dreams[index].achievedAt = new Date().toISOString();
            localStorage.setItem('dreams', JSON.stringify(dreams));
            loadDreams();
            
            closeAchieveModal();
            
            showNotification('Selamat! Impian telah tercapai! 🎉', 'success');
        }
    }
}

function viewDreamDetails(id) {
    const dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    const dream = dreams.find(d => d.id === id);
    
    if (dream) {
        // Create detail view modal
        const detailModal = document.createElement('div');
        detailModal.className = 'dream-modal active';
        detailModal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Detail Impian</h2>
                    <button class="close-modal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div style="padding: 30px;">
                    <div style="margin-bottom: 25px;">
                        <h3 style="color: #333; font-size: 1.5rem; margin-bottom: 15px;">${dream.title}</h3>
                        <div style="display: flex; flex-wrap: wrap; gap: 15px; margin-bottom: 20px;">
                            <div style="display: flex; align-items: center; gap: 8px; color: #36d1dc; font-weight: 600;">
                                <i class="far fa-calendar-check"></i>
                                ${formatDate(dream.targetDate, true)}
                            </div>
                            <div style="display: flex; align-items: center; gap: 8px; color: ${dream.priority === 'high' ? '#ff4757' : dream.priority === 'low' ? '#2ed573' : '#ffb347'}; font-weight: 600;">
                                <i class="fas fa-flag"></i>
                                Prioritas: ${dream.priority === 'high' ? 'Tinggi' : dream.priority === 'low' ? 'Rendah' : 'Sedang'}
                            </div>
                            ${dream.achieved ? `
                                <div style="display: flex; align-items: center; gap: 8px; color: #2ed573; font-weight: 600;">
                                    <i class="fas fa-check-circle"></i>
                                    Tercapai
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div style="background: #f8f9ff; padding: 25px; border-radius: 15px; margin-bottom: 20px;">
                        <h4 style="color: #333; margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                            <i class="fas fa-file-alt"></i> Deskripsi Impian
                        </h4>
                        <div style="color: #555; line-height: 1.7; white-space: pre-line;">
                            ${dream.description}
                        </div>
                    </div>
                    
                    ${dream.steps && dream.steps !== '[]' ? `
                        <div style="background: white; padding: 25px; border-radius: 15px; border: 1px solid #f0f0f0; margin-bottom: 20px;">
                            <h4 style="color: #333; margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                                <i class="fas fa-tasks"></i> Langkah-langkah
                            </h4>
                            <ol style="color: #555; line-height: 1.7; padding-left: 20px;">
                                ${JSON.parse(dream.steps).map(step => `
                                    <li style="margin-bottom: 10px;">${step}</li>
                                `).join('')}
                            </ol>
                        </div>
                    ` : ''}
                    
                    <div style="display: flex; justify-content: flex-end; gap: 15px; margin-top: 30px;">
                        <button class="cancel-btn" id="closeDetailBtn">
                            <i class="fas fa-times"></i> Tutup
                        </button>
                        <button class="save-btn" id="editDetailBtn">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(detailModal);
        
        // Event listeners
        detailModal.querySelector('.close-modal').addEventListener('click', function() {
            detailModal.remove();
            document.body.style.overflow = 'auto';
        });
        
        detailModal.querySelector('#closeDetailBtn').addEventListener('click', function() {
            detailModal.remove();
            document.body.style.overflow = 'auto';
        });
        
        detailModal.querySelector('#editDetailBtn').addEventListener('click', function() {
            detailModal.remove();
            document.body.style.overflow = 'auto';
            editDream(id);
        });
        
        // Close on overlay click
        detailModal.querySelector('.modal-overlay').addEventListener('click', function() {
            detailModal.remove();
            document.body.style.overflow = 'auto';
        });
        
        document.body.style.overflow = 'hidden';
    }
}

function toggleView(view) {
    const grid = document.getElementById('dreamsGrid');
    if (view === 'list') {
        grid.classList.add('list-view');
    } else {
        grid.classList.remove('list-view');
    }
}

function filterDreams(filter) {
    let dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    const now = new Date();
    
    let filteredDreams = dreams;
    
    switch(filter) {
        case 'pending':
            filteredDreams = dreams.filter(d => !d.achieved);
            break;
        case 'achieved':
            filteredDreams = dreams.filter(d => d.achieved);
            break;
        case 'upcoming':
            filteredDreams = dreams.filter(d => {
                if (d.achieved) return false;
                const targetDate = new Date(d.targetDate);
                return targetDate > now;
            });
            break;
        case 'urgent':
            filteredDreams = dreams.filter(d => {
                if (d.achieved) return false;
                return d.priority === 'high';
            });
            break;
        case 'all':
        default:
            filteredDreams = dreams;
    }
    
    updateDreamStats(filteredDreams);
    
    const grid = document.getElementById('dreamsGrid');
    if (!grid) return;
    
    if (filteredDreams.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>Tidak ditemukan</h3>
                <p>Tidak ada impian yang cocok dengan filter ini</p>
                <button class="add-dream-btn">
                    <i class="fas fa-plus"></i>
                    Tambah Impian Baru
                </button>
            </div>
        `;
        
        // Reattach event listener
        document.querySelector('.add-dream-btn').addEventListener('click', showAddDreamModal);
        return;
    }
    
    let html = '';
    
    filteredDreams.forEach(dream => {
        html += createDreamCardHTML(dream);
    });
    
    grid.innerHTML = html;
    reattachDreamEventListeners();
}

function sortDreams(sortBy) {
    let dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    
    switch(sortBy) {
        case 'date-desc':
            dreams.sort((a, b) => new Date(b.targetDate) - new Date(a.targetDate));
            break;
        case 'date-asc':
            dreams.sort((a, b) => new Date(a.targetDate) - new Date(b.targetDate));
            break;
        case 'priority-desc':
            const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
            dreams.sort((a, b) => {
                const aPriority = priorityOrder[a.priority] || 2;
                const bPriority = priorityOrder[b.priority] || 2;
                return bPriority - aPriority;
            });
            break;
        case 'priority-asc':
            const priorityOrder2 = { 'high': 3, 'medium': 2, 'low': 1 };
            dreams.sort((a, b) => {
                const aPriority = priorityOrder2[a.priority] || 2;
                const bPriority = priorityOrder2[b.priority] || 2;
                return aPriority - bPriority;
            });
            break;
        case 'title-asc':
            dreams.sort((a, b) => a.title.localeCompare(b.title));
            break;
    }
    
    displayDreams(dreams);
}

function searchDreams(query) {
    const dreams = JSON.parse(localStorage.getItem('dreams')) || [];
    
    if (!query.trim()) {
        displayDreams(dreams);
        return;
    }
    
    const filteredDreams = dreams.filter(dream => 
        dream.title.toLowerCase().includes(query.toLowerCase()) ||
        dream.description.toLowerCase().includes(query.toLowerCase()) ||
        dream.category.toLowerCase().includes(query.toLowerCase())
    );
    
    if (filteredDreams.length === 0) {
        const grid = document.getElementById('dreamsGrid');
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>Tidak ditemukan</h3>
                <p>Tidak ada impian yang cocok dengan pencarian "${query}"</p>
                <button class="add-dream-btn">
                    <i class="fas fa-plus"></i>
                    Tambah Impian Baru
                </button>
            </div>
        `;
        
        // Reattach event listener
        document.querySelector('.add-dream-btn').addEventListener('click', showAddDreamModal);
    } else {
        displayDreams(filteredDreams);
    }
}

function formatDate(dateString, full = false) {
    const date = new Date(dateString);
    
    if (full) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return date.toLocaleDateString('id-ID', options);
    }
    
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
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