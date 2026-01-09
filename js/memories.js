document.addEventListener('DOMContentLoaded', function() {
    // Cek login
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }
    
    // Inisialisasi
    initMemoriesPage();
    
    // Load data
    loadMemories();
    
    // Update badges
    updateBadges();
});

function initMemoriesPage() {
    // Update user info
    updateUserInfo();
    
    // Update date
    updateDate();
    
    // Setup event listeners
    setupEventListeners();
    
    // Set default date to today
    document.getElementById('memoryDate').valueAsDate = new Date();
    
    // Character count for description
    setupCharacterCount();
    
    // Setup mobile menu
    setupMobileMenu();
    
    // Setup image upload handlers
    setupImageUploadHandlers();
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
    const textarea = document.getElementById('memoryDescription');
    const charCount = document.getElementById('charCount');
    
    textarea.addEventListener('input', function() {
        const length = this.value.length;
        charCount.textContent = length;
        
        if (length > 500) {
            charCount.style.color = '#ff4757';
            textarea.style.borderColor = '#ff4757';
        } else {
            charCount.style.color = '#36d1dc';
            textarea.style.borderColor = '#e0e0e0';
        }
    });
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
        fab.addEventListener('click', showAddMemoryModal);
    }
}

// ===================== FUNGSI UPLOAD GAMBAR =====================

function setupImageUploadHandlers() {
    const cameraBtn = document.getElementById('cameraBtn');
    const galleryBtn = document.getElementById('galleryBtn');
    const urlBtn = document.getElementById('urlBtn');
    const memoryImageInput = document.getElementById('memoryImage');
    const loadUrlBtn = document.getElementById('loadUrlBtn');
    const removeImageBtn = document.getElementById('removeImage');
    
    // Camera button - SELALU buka kamera langsung
    cameraBtn.addEventListener('click', function(e) {
        e.preventDefault();
        openCameraDirect();
    });
    
    // Gallery/File button - SELALU buka file picker/galeri
    galleryBtn.addEventListener('click', function(e) {
        e.preventDefault();
        openFilePicker();
    });
    
    // URL button
    urlBtn.addEventListener('click', function(e) {
        e.preventDefault();
        const urlContainer = document.getElementById('urlInputContainer');
        urlContainer.style.display = urlContainer.style.display === 'none' ? 'flex' : 'none';
    });
    
    // Load URL button
    loadUrlBtn.addEventListener('click', loadImageFromUrl);
    
    // Remove image button
    removeImageBtn.addEventListener('click', removeImage);
    
    // Input file as fallback
    memoryImageInput.addEventListener('change', handleImageUpload);
}

// FUNGSI: Buka kamera langsung
function openCameraDirect() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // 1. Coba Camera API dulu (untuk mobile dan desktop dengan webcam)
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        takePhotoFromCamera();
    } 
    // 2. Untuk mobile, jika Camera API tidak support
    else if (isMobile) {
        // Gunakan input dengan capture="camera" untuk mobile
        openMobileCameraFallback();
    }
    // 3. Untuk desktop tanpa Camera API
    else {
        // Gunakan input dengan capture untuk desktop
        openDesktopCameraFallback();
    }
}

// FUNGSI: Buka file picker/galeri
function openFilePicker() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
        // Untuk mobile: buka galeri
        openMobileGallery();
    } else {
        // Untuk desktop: buka file picker
        openDesktopFilePicker();
    }
}

// Fallback kamera untuk mobile (input dengan capture="camera")
function openMobileCameraFallback() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'camera'; // Ini akan langsung buka kamera di mobile
    
    input.onchange = function(e) {
        if (e.target.files && e.target.files[0]) {
            handleImageUpload(e);
        }
    };
    
    input.click();
}

// Fallback kamera untuk desktop (input dengan capture="environment")
function openDesktopCameraFallback() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment'; // Untuk webcam di desktop
    
    input.onchange = function(e) {
        if (e.target.files && e.target.files[0]) {
            handleImageUpload(e);
        }
    };
    
    input.click();
}

// Buka galeri di mobile (TANPA capture)
function openMobileGallery() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    // JANGAN pakai capture attribute agar bisa buka galeri
    // Pastikan multiple=false
    input.setAttribute('multiple', 'false');
    
    input.onchange = function(e) {
        if (e.target.files && e.target.files[0]) {
            const event = {
                target: {
                    files: e.target.files
                }
            };
            handleImageUpload(event);
        }
    };
    
    input.click();
}

// Buka file picker di desktop
function openDesktopFilePicker() {
    // Gunakan input file yang sudah ada di HTML
    document.getElementById('memoryImage').click();
}

// ===================== FUNGSI KAMERA =====================

function takePhotoFromCamera() {
    // Cek apakah browser mendukung Camera API
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showNotification('Browser tidak mendukung akses kamera langsung!', 'error');
        
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (isMobile) {
            openMobileCameraFallback();
        } else {
            openDesktopCameraFallback();
        }
        return;
    }
    
    // Buat dialog kamera modal
    createCameraModal();
}

function createCameraModal() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    const cameraModal = document.createElement('div');
    cameraModal.className = 'camera-modal active';
    cameraModal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content camera-content">
            <div class="modal-header">
                <h2>Ambil Foto</h2>
                <button class="close-modal camera-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="camera-body">
                <div class="camera-viewport">
                    <video id="cameraStream" autoplay playsinline></video>
                    <canvas id="cameraCanvas" style="display: none;"></canvas>
                    <div class="camera-placeholder" id="cameraPlaceholder">
                        <i class="fas fa-camera"></i>
                        <p>Menyiapkan kamera...</p>
                    </div>
                </div>
                
                <div class="camera-controls">
                    ${isMobile ? `
                    <button id="switchCameraBtn" class="camera-control-btn" title="Ganti kamera">
                        <i class="fas fa-sync-alt"></i>
                    </button>
                    ` : ''}
                    <button id="captureBtn" class="capture-btn">
                        <i class="fas fa-circle"></i>
                    </button>
                    ${isMobile ? `
                    <button id="flashToggle" class="camera-control-btn" title="Flash">
                        <i class="fas fa-bolt"></i>
                    </button>
                    ` : ''}
                </div>
                
                <div class="camera-preview" id="cameraPreview" style="display: none;">
                    <img id="capturedImage" alt="Foto yang diambil">
                    <div class="preview-controls">
                        <button id="retakeBtn" class="preview-btn cancel">
                            <i class="fas fa-redo"></i> Ambil Ulang
                        </button>
                        <button id="usePhotoBtn" class="preview-btn confirm">
                            <i class="fas fa-check"></i> Gunakan Foto
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(cameraModal);
    
    // Tambahkan CSS untuk kamera
    const cameraStyles = document.createElement('style');
    cameraStyles.textContent = `
        .camera-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 10000;
            display: none;
        }
        
        .camera-modal.active {
            display: block;
        }
        
        .camera-modal .modal-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            backdrop-filter: blur(5px);
        }
        
        .camera-modal .camera-content {
            position: relative;
            z-index: 10001;
            margin: 50px auto;
            max-width: 500px;
            width: 90%;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            animation: modalSlideUp 0.3s ease;
        }
        
        .camera-body {
            padding: 20px;
        }
        
        .camera-viewport {
            width: 100%;
            height: 350px;
            background: #000;
            border-radius: 15px;
            overflow: hidden;
            position: relative;
            margin-bottom: 20px;
        }
        
        .camera-viewport video {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transform: scaleX(-1); /* Mirror effect */
        }
        
        .camera-placeholder {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: white;
            background: rgba(0, 0, 0, 0.8);
        }
        
        .camera-placeholder i {
            font-size: 4rem;
            margin-bottom: 15px;
            color: #36d1dc;
        }
        
        .camera-controls {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 30px;
            margin-bottom: 20px;
        }
        
        .camera-control-btn {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.1);
            border: 2px solid rgba(255, 255, 255, 0.3);
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s;
        }
        
        .camera-control-btn:hover {
            background: rgba(255, 255, 255, 0.2);
            border-color: #36d1dc;
        }
        
        .capture-btn {
            width: 70px;
            height: 70px;
            border-radius: 50%;
            background: #ff6b8b;
            border: 4px solid white;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s;
            box-shadow: 0 5px 15px rgba(255, 107, 139, 0.4);
        }
        
        .capture-btn:hover {
            transform: scale(1.05);
            box-shadow: 0 8px 20px rgba(255, 107, 139, 0.6);
        }
        
        .camera-preview {
            margin-top: 20px;
        }
        
        .camera-preview img {
            width: 100%;
            max-height: 250px;
            object-fit: contain;
            border-radius: 10px;
            margin-bottom: 15px;
            background: #f5f5f5;
        }
        
        .preview-controls {
            display: flex;
            gap: 15px;
            justify-content: center;
        }
        
        .preview-btn {
            padding: 12px 25px;
            border-radius: 25px;
            border: none;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s;
        }
        
        .preview-btn.cancel {
            background: #f5f5f5;
            color: #666;
        }
        
        .preview-btn.confirm {
            background: linear-gradient(135deg, #36d1dc, #5b86e5);
            color: white;
        }
        
        .preview-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }
        
        .flash-active {
            color: #FFD700 !important;
        }
        
        @keyframes modalSlideUp {
            from {
                opacity: 0;
                transform: translateY(50px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes flashEffect {
            0% { opacity: 0; }
            50% { opacity: 1; }
            100% { opacity: 0; }
        }
        
        .flash-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            opacity: 0;
            z-index: 10000;
            pointer-events: none;
        }
    `;
    document.head.appendChild(cameraStyles);
    
    // Inisialisasi variabel
    let stream = null;
    let facingMode = 'user'; // 'user' untuk depan, 'environment' untuk belakang
    let flashOn = false;
    let flashOverlay = null;
    
    // Start camera
    startCamera();
    
    // Setup event listeners
    function setupCameraEvents() {
        // Close button
        cameraModal.querySelector('.camera-close').addEventListener('click', closeCameraModal);
        
        // Switch camera (hanya untuk mobile)
        if (isMobile) {
            document.getElementById('switchCameraBtn').addEventListener('click', switchCamera);
            document.getElementById('flashToggle').addEventListener('click', toggleFlash);
        }
        
        // Capture button
        document.getElementById('captureBtn').addEventListener('click', capturePhoto);
        
        // Preview buttons
        document.getElementById('retakeBtn').addEventListener('click', retakePhoto);
        document.getElementById('usePhotoBtn').addEventListener('click', usePhoto);
        
        // Close on overlay click
        cameraModal.querySelector('.modal-overlay').addEventListener('click', closeCameraModal);
    }
    
    async function startCamera() {
        try {
            const constraints = {
                video: {
                    facingMode: facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            };
            
            stream = await navigator.mediaDevices.getUserMedia(constraints);
            const video = document.getElementById('cameraStream');
            video.srcObject = stream;
            
            // Hide placeholder
            document.getElementById('cameraPlaceholder').style.display = 'none';
            
            setupCameraEvents();
            
        } catch (error) {
            console.error('Error accessing camera:', error);
            showNotification('Tidak dapat mengakses kamera. Pastikan Anda memberikan izin!', 'error');
            
            // Fallback ke input dengan capture
            closeCameraModal();
            setTimeout(() => {
                const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
                if (isMobile) {
                    openMobileCameraFallback();
                } else {
                    openDesktopCameraFallback();
                }
            }, 500);
        }
    }
    
    function switchCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        
        facingMode = facingMode === 'user' ? 'environment' : 'user';
        startCamera();
    }
    
    function toggleFlash() {
        flashOn = !flashOn;
        const flashBtn = document.getElementById('flashToggle');
        
        if (flashOn) {
            flashBtn.classList.add('flash-active');
            flashBtn.innerHTML = '<i class="fas fa-bolt"></i>';
            flashBtn.title = 'Flash ON';
        } else {
            flashBtn.classList.remove('flash-active');
            flashBtn.innerHTML = '<i class="fas fa-bolt"></i>';
            flashBtn.title = 'Flash OFF';
        }
    }
    
    function createFlashEffect() {
        if (!flashOn) return null;
        
        flashOverlay = document.createElement('div');
        flashOverlay.className = 'flash-overlay';
        document.body.appendChild(flashOverlay);
        
        // Animate flash
        flashOverlay.animate([
            { opacity: 0 },
            { opacity: 0.9 },
            { opacity: 0 }
        ], {
            duration: 300,
            easing: 'ease-out'
        });
        
        // Remove after animation
        setTimeout(() => {
            if (flashOverlay && flashOverlay.parentNode) {
                flashOverlay.remove();
            }
        }, 300);
    }
    
    function capturePhoto() {
        const video = document.getElementById('cameraStream');
        const canvas = document.getElementById('cameraCanvas');
        const preview = document.getElementById('cameraPreview');
        const capturedImg = document.getElementById('capturedImage');
        
        // Set canvas size to video size
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Draw video frame to canvas
        const ctx = canvas.getContext('2d');
        
        // Flip image horizontally for front camera
        if (facingMode === 'user') {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
        }
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Reset transform
        if (facingMode === 'user') {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
        }
        
        // Convert to data URL
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        
        // Show preview
        capturedImg.src = imageData;
        document.querySelector('.camera-viewport').style.display = 'none';
        document.querySelector('.camera-controls').style.display = 'none';
        preview.style.display = 'block';
        
        // Create flash effect
        createFlashEffect();
        
        // Play shutter sound if possible
        playShutterSound();
    }
    
    function playShutterSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (e) {
            // Silent fail jika audio tidak tersedia
        }
    }
    
    function retakePhoto() {
        document.querySelector('.camera-viewport').style.display = 'block';
        document.querySelector('.camera-controls').style.display = 'flex';
        document.getElementById('cameraPreview').style.display = 'none';
    }
    
    function usePhoto() {
        const capturedImg = document.getElementById('capturedImage');
        
        // Set image to main form
        displayImagePreview(capturedImg.src);
        document.getElementById('memoryImageData').value = capturedImg.src;
        document.getElementById('memoryImageUrl').value = '';
        document.getElementById('urlInputContainer').style.display = 'none';
        
        closeCameraModal();
        showNotification('Foto berhasil diambil! 📸', 'success');
    }
    
    function closeCameraModal() {
        // Stop camera stream
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        
        // Remove modal
        cameraModal.remove();
        cameraStyles.remove();
        
        // Remove flash overlay if exists
        if (flashOverlay && flashOverlay.parentNode) {
            flashOverlay.remove();
        }
        
        document.body.style.overflow = 'auto';
    }
}

// ===================== FUNGSI EVENT LISTENERS LAIN =====================

function setupEventListeners() {
    // Tambah kenangan buttons
    document.querySelectorAll('.add-memory-btn').forEach(btn => {
        btn.addEventListener('click', showAddMemoryModal);
    });
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            filterMemories(filter);
        });
    });
    
    // Sort select
    document.getElementById('sortMemories').addEventListener('change', function() {
        sortMemories(this.value);
    });
    
    // Search
    document.getElementById('searchMemory').addEventListener('input', function(e) {
        searchMemories(e.target.value);
    });
    
    document.getElementById('searchClear').addEventListener('click', function() {
        document.getElementById('searchMemory').value = '';
        searchMemories('');
    });
    
    // Modal close
    document.querySelector('.close-modal').addEventListener('click', closeMemoryModal);
    document.querySelector('.cancel-btn').addEventListener('click', closeMemoryModal);
    
    // Form submit
    document.getElementById('memoryForm').addEventListener('submit', saveMemory);
    
    // Delete modal
    document.getElementById('cancelDelete').addEventListener('click', closeDeleteModal);
    document.getElementById('confirmDelete').addEventListener('click', confirmDelete);
    
    // Image viewer
    document.querySelector('.viewer-close').addEventListener('click', closeImageViewer);
    document.getElementById('downloadImage').addEventListener('click', downloadImage);
    
    // Logout
    document.querySelector('.logout').addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
}

// ===================== FUNGSI HANDLE IMAGE UPLOAD =====================

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        showNotification('File harus berupa gambar!', 'error');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
        showNotification('Ukuran gambar maksimal 5MB!', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        displayImagePreview(imageData);
        document.getElementById('memoryImageData').value = imageData;
        document.getElementById('memoryImageUrl').value = '';
        document.getElementById('urlInputContainer').style.display = 'none';
        
        // Reset input file jika bukan dari input asli
        if (!e.target.id) {
            document.getElementById('memoryImage').value = '';
        }
    };
    reader.readAsDataURL(file);
}

function loadImageFromUrl() {
    const url = document.getElementById('memoryImageUrl').value.trim();
    if (!url) {
        showNotification('Masukkan URL gambar!', 'error');
        return;
    }
    
    // Validate URL
    try {
        new URL(url);
    } catch (e) {
        showNotification('URL tidak valid!', 'error');
        return;
    }
    
    // Show loading
    const preview = document.getElementById('imagePreview');
    const placeholder = preview.querySelector('.preview-placeholder');
    placeholder.innerHTML = '<i class="fas fa-spinner fa-spin"></i><p>Memuat gambar...</p>';
    
    // Create a temporary image to load and validate
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function() {
        displayImagePreview(url);
        document.getElementById('memoryImageData').value = url;
        document.getElementById('memoryImage').value = '';
    };
    
    img.onerror = function() {
        placeholder.innerHTML = '<i class="fas fa-exclamation-circle"></i><p>Gagal memuat gambar</p>';
        setTimeout(() => {
            placeholder.innerHTML = '<i class="fas fa-camera"></i><p>Belum ada gambar</p>';
        }, 2000);
        showNotification('Gagal memuat gambar dari URL!', 'error');
    };
    
    img.src = url;
}

function displayImagePreview(src) {
    const preview = document.getElementById('previewImage');
    const placeholder = document.querySelector('.preview-placeholder');
    
    preview.src = src;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
    document.getElementById('removeImage').style.display = 'flex';
}

function removeImage() {
    const preview = document.getElementById('previewImage');
    const placeholder = document.querySelector('.preview-placeholder');
    
    preview.src = '';
    preview.style.display = 'none';
    placeholder.style.display = 'block';
    placeholder.innerHTML = '<i class="fas fa-camera"></i><p>Belum ada gambar</p>';
    document.getElementById('removeImage').style.display = 'none';
    
    document.getElementById('memoryImageData').value = '';
    document.getElementById('memoryImageUrl').value = '';
    document.getElementById('memoryImage').value = '';
    document.getElementById('urlInputContainer').style.display = 'none';
}

// ===================== FUNGSI MEMORI =====================

function loadMemories() {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    displayMemories(memories);
}

function displayMemories(memories) {
    const grid = document.getElementById('memoriesGrid');
    
    if (memories.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-images"></i>
                </div>
                <h3>Belum ada kenangan</h3>
                <p>Mulailah dengan menambahkan kenangan pertama Anda</p>
                <button class="add-memory-btn">
                    <i class="fas fa-plus"></i>
                    Tambah Kenangan Pertama
                </button>
            </div>
        `;
        
        // Reattach event listener
        document.querySelector('.add-memory-btn').addEventListener('click', showAddMemoryModal);
        return;
    }
    
    // Sort by date descending (newest first)
    const sortedMemories = [...memories].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    let html = '';
    
    sortedMemories.forEach(memory => {
        html += createMemoryCardHTML(memory);
    });
    
    grid.innerHTML = html;
    
    // Add event listeners to memory cards
    reattachMemoryEventListeners();
}

function createMemoryCardHTML(memory) {
    const imageSrc = memory.imageData || memory.image || '';
    const isFavorite = memory.favorite || false;
    
    return `
        <div class="memory-card" data-id="${memory.id}">
            <div class="memory-image">
                ${imageSrc ? 
                    `<img src="${imageSrc}" alt="${memory.title}" 
                         onerror="this.onerror=null; this.style.display='none'; this.parentElement.style.background='linear-gradient(135deg, #ff6b8b, #ff8e53)'; this.parentElement.innerHTML='<div style=\\'color: white; font-size: 2rem;\\'><i class=\\'fas fa-image\\'></i></div>';" />` :
                    `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: white; font-size: 3rem;">
                        <i class="fas fa-image"></i>
                    </div>`
                }
                <div class="memory-overlay">
                    <div class="overlay-buttons">
                        <button class="overlay-btn favorite-btn ${isFavorite ? 'active' : ''}" title="${isFavorite ? 'Hapus favorit' : 'Tambah favorit'}">
                            <i class="fas fa-heart"></i>
                        </button>
                        <button class="overlay-btn edit-btn" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="overlay-btn delete-btn" title="Hapus">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="memory-content">
                <div class="memory-header">
                    <h3 class="memory-title">${memory.title}</h3>
                    <div class="favorite-star ${isFavorite ? 'active' : ''}" title="${isFavorite ? 'Favorit' : 'Bukan favorit'}">
                        <i class="fas fa-star"></i>
                    </div>
                </div>
                <div class="memory-date">
                    <i class="far fa-calendar"></i>
                    ${formatDate(memory.date)}
                </div>
                <p class="memory-description">${memory.description}</p>
            </div>
        </div>
    `;
}

function reattachMemoryEventListeners() {
    // Edit buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const memoryId = this.closest('.memory-card').dataset.id;
            editMemory(memoryId);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const memoryId = this.closest('.memory-card').dataset.id;
            showDeleteModal(memoryId);
        });
    });
    
    // Favorite buttons
    document.querySelectorAll('.favorite-btn, .favorite-star').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const memoryId = this.closest('.memory-card').dataset.id;
            toggleFavorite(memoryId);
        });
    });
    
    // Image click to view
    document.querySelectorAll('.memory-image img, .memory-image > div').forEach(img => {
        img.addEventListener('click', function(e) {
            const memoryCard = this.closest('.memory-card');
            const memoryId = memoryCard.dataset.id;
            viewImage(memoryId);
        });
    });
    
    // Card click to view details
    document.querySelectorAll('.memory-content').forEach(content => {
        content.addEventListener('click', function(e) {
            if (!e.target.closest('button')) {
                const memoryId = this.closest('.memory-card').dataset.id;
                viewMemoryDetails(memoryId);
            }
        });
    });
}

function showAddMemoryModal() {
    const modal = document.getElementById('memoryModal');
    const form = document.getElementById('memoryForm');
    
    // Reset form
    form.reset();
    document.getElementById('memoryId').value = '';
    document.getElementById('modalTitle').textContent = 'Tambah Kenangan Baru';
    document.getElementById('memoryDate').valueAsDate = new Date();
    document.getElementById('memoryFavorite').checked = false;
    document.getElementById('charCount').textContent = '0';
    
    // Reset image
    removeImage();
    
    // Update button labels berdasarkan device
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
        document.getElementById('cameraBtn').innerHTML = '<i class="fas fa-camera"></i> Ambil Foto';
        document.getElementById('galleryBtn').innerHTML = '<i class="fas fa-images"></i> Dari Galeri';
    } else {
        document.getElementById('cameraBtn').innerHTML = '<i class="fas fa-camera"></i> Dari Kamera';
        document.getElementById('galleryBtn').innerHTML = '<i class="fas fa-images"></i> Dari File';
    }
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function showEditMemoryModal(memory) {
    const modal = document.getElementById('memoryModal');
    const form = document.getElementById('memoryForm');
    
    // Fill form with memory data
    document.getElementById('memoryId').value = memory.id;
    document.getElementById('memoryTitle').value = memory.title;
    document.getElementById('memoryDate').value = memory.date;
    document.getElementById('memoryDescription').value = memory.description;
    document.getElementById('memoryFavorite').checked = memory.favorite || false;
    document.getElementById('charCount').textContent = memory.description.length;
    document.getElementById('modalTitle').textContent = 'Edit Kenangan';
    
    // Set image if exists
    if (memory.imageData || memory.image) {
        displayImagePreview(memory.imageData || memory.image);
        document.getElementById('memoryImageData').value = memory.imageData || memory.image;
    } else {
        removeImage();
    }
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMemoryModal() {
    document.getElementById('memoryModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function saveMemory(e) {
    e.preventDefault();
    
    const memory = {
        id: document.getElementById('memoryId').value || Date.now().toString(),
        title: document.getElementById('memoryTitle').value.trim(),
        date: document.getElementById('memoryDate').value,
        description: document.getElementById('memoryDescription').value.trim(),
        favorite: document.getElementById('memoryFavorite').checked,
        imageData: document.getElementById('memoryImageData').value || null,
        createdAt: document.getElementById('memoryId').value ? null : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    // Validasi
    if (!memory.title) {
        showNotification('Judul harus diisi!', 'error');
        return;
    }
    
    if (!memory.date) {
        showNotification('Tanggal harus diisi!', 'error');
        return;
    }
    
    if (!memory.description) {
        showNotification('Deskripsi harus diisi!', 'error');
        return;
    }
    
    if (memory.description.length > 500) {
        showNotification('Deskripsi maksimal 500 karakter!', 'error');
        return;
    }
    
    // Simpan ke localStorage
    let memories = JSON.parse(localStorage.getItem('memories')) || [];
    
    if (document.getElementById('memoryId').value) {
        // Update existing memory
        const index = memories.findIndex(m => m.id === memory.id);
        if (index !== -1) {
            memory.createdAt = memories[index].createdAt;
            memories[index] = memory;
        }
    } else {
        // Add new memory
        memory.createdAt = new Date().toISOString();
        memories.push(memory);
    }
    
    localStorage.setItem('memories', JSON.stringify(memories));
    
    // Reload memories
    loadMemories();
    
    // Update badges
    updateBadges();
    
    // Close modal
    closeMemoryModal();
    
    // Show success notification
    showNotification(
        document.getElementById('memoryId').value ? 
        'Kenangan berhasil diperbarui! ✨' : 
        'Kenangan berhasil disimpan! 📸',
        'success'
    );
}

function editMemory(id) {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const memory = memories.find(m => m.id === id);
    
    if (memory) {
        showEditMemoryModal(memory);
    }
}

function toggleFavorite(id) {
    let memories = JSON.parse(localStorage.getItem('memories')) || [];
    const index = memories.findIndex(m => m.id === id);
    
    if (index !== -1) {
        memories[index].favorite = !memories[index].favorite;
        memories[index].updatedAt = new Date().toISOString();
        localStorage.setItem('memories', JSON.stringify(memories));
        
        loadMemories();
        
        showNotification(
            memories[index].favorite ? 
            'Ditambahkan ke favorit! ❤️' : 
            'Dihapus dari favorit! 💔',
            'info'
        );
    }
}

function showDeleteModal(id) {
    document.getElementById('deleteModal').classList.add('active');
    document.getElementById('deleteModal').dataset.memoryId = id;
    document.body.style.overflow = 'hidden';
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    document.body.style.overflow = 'auto';
    delete document.getElementById('deleteModal').dataset.memoryId;
}

function confirmDelete() {
    const memoryId = document.getElementById('deleteModal').dataset.memoryId;
    
    if (memoryId) {
        let memories = JSON.parse(localStorage.getItem('memories')) || [];
        memories = memories.filter(m => m.id !== memoryId);
        
        localStorage.setItem('memories', JSON.stringify(memories));
        loadMemories();
        
        updateBadges();
        
        closeDeleteModal();
        
        showNotification('Kenangan berhasil dihapus! 🗑️', 'success');
    }
}

function viewMemoryDetails(id) {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const memory = memories.find(m => m.id === id);
    
    if (memory) {
        // Create detail view modal
        const detailModal = document.createElement('div');
        detailModal.className = 'memory-modal active';
        detailModal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Detail Kenangan</h2>
                    <button class="close-modal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div style="padding: 30px;">
                    ${memory.imageData || memory.image ? `
                        <div class="image-preview" style="height: 250px; margin-bottom: 25px;">
                            <img src="${memory.imageData || memory.image}" 
                                 alt="${memory.title}"
                                 style="width: 100%; height: 100%; object-fit: cover; border-radius: 15px;">
                        </div>
                    ` : ''}
                    
                    <div style="margin-bottom: 25px;">
                        <h3 style="color: #333; font-size: 1.5rem; margin-bottom: 15px;">${memory.title}</h3>
                        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px;">
                            <div style="display: flex; align-items: center; gap: 8px; color: #ff6b8b; font-weight: 600;">
                                <i class="far fa-calendar"></i>
                                ${formatDate(memory.date, true)}
                            </div>
                            ${memory.favorite ? `
                                <div style="display: flex; align-items: center; gap: 8px; color: #ffb347; font-weight: 600;">
                                    <i class="fas fa-star"></i>
                                    Favorit
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div style="background: #f8f9ff; padding: 25px; border-radius: 15px;">
                        <h4 style="color: #333; margin-bottom: 15px; display: flex; align-items: center; gap: 10px;">
                            <i class="fas fa-file-alt"></i> Cerita Kenangan
                        </h4>
                        <div style="color: #555; line-height: 1.7; white-space: pre-line;">
                            ${memory.description}
                        </div>
                    </div>
                    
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
            editMemory(id);
        });
        
        // Close on overlay click
        detailModal.querySelector('.modal-overlay').addEventListener('click', function() {
            detailModal.remove();
            document.body.style.overflow = 'auto';
        });
        
        document.body.style.overflow = 'hidden';
    }
}

function viewImage(id) {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    const memory = memories.find(m => m.id === id);
    
    if (memory && (memory.imageData || memory.image)) {
        document.getElementById('viewerImage').src = memory.imageData || memory.image;
        document.getElementById('viewerTitle').textContent = memory.title;
        document.getElementById('viewerDate').textContent = formatDate(memory.date, true);
        document.getElementById('imageViewer').classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeImageViewer() {
    document.getElementById('imageViewer').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function downloadImage() {
    const img = document.getElementById('viewerImage');
    const title = document.getElementById('viewerTitle').textContent;
    
    const link = document.createElement('a');
    link.href = img.src;
    link.download = `kenangan-${title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Gambar sedang diunduh...', 'info');
}

function filterMemories(filter) {
    let memories = JSON.parse(localStorage.getItem('memories')) || [];
    
    switch(filter) {
        case 'recent':
            memories.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'oldest':
            memories.sort((a, b) => new Date(a.date) - new Date(b.date));
            break;
        case 'favorite':
            memories = memories.filter(m => m.favorite);
            memories.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'all':
        default:
            memories.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    displayMemories(memories);
}

function sortMemories(sortBy) {
    let memories = JSON.parse(localStorage.getItem('memories')) || [];
    
    switch(sortBy) {
        case 'date-desc':
            memories.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'date-asc':
            memories.sort((a, b) => new Date(a.date) - new Date(b.date));
            break;
        case 'title-asc':
            memories.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'title-desc':
            memories.sort((a, b) => b.title.localeCompare(a.title));
            break;
    }
    
    displayMemories(memories);
}

function searchMemories(query) {
    const memories = JSON.parse(localStorage.getItem('memories')) || [];
    
    if (!query.trim()) {
        displayMemories(memories);
        return;
    }
    
    const filteredMemories = memories.filter(memory => 
        memory.title.toLowerCase().includes(query.toLowerCase()) ||
        memory.description.toLowerCase().includes(query.toLowerCase())
    );
    
    if (filteredMemories.length === 0) {
        const grid = document.getElementById('memoriesGrid');
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>Tidak ditemukan</h3>
                <p>Tidak ada kenangan yang cocok dengan pencarian "${query}"</p>
                <button class="add-memory-btn">
                    <i class="fas fa-plus"></i>
                    Tambah Kenangan Baru
                </button>
            </div>
        `;
        
        // Reattach event listener
        document.querySelector('.add-memory-btn').addEventListener('click', showAddMemoryModal);
    } else {
        displayMemories(filteredMemories);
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
    
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'Hari ini';
    } else if (diffDays === 1) {
        return 'Kemarin';
    } else if (diffDays < 7) {
        return `${diffDays} hari lalu`;
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return `${weeks} minggu lalu`;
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

function logout() {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        window.location.href = 'login.html';
    }
}