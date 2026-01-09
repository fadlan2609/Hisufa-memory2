// data.js - Firebase Configuration & Data Manager untuk semua halaman

// ===================== FIREBASE CONFIGURATION =====================
const firebaseConfig = {
    apiKey: "AIzaSyDUqM5yS6Cg9ILs6Yt3B8m7NpOqRsTUVwx",
    authDomain: "memorylane-app-c0ae9.firebaseapp.com",
    projectId: "memorylane-app-c0ae9",
    storageBucket: "memorylane-app-c0ae9.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890"
};

// Initialize Firebase
let firebaseApp, firebaseDB, firebaseAuth;
let isFirebaseInitialized = false;

function initializeFirebase() {
    try {
        if (typeof firebase !== 'undefined' && !firebase.apps.length) {
            firebaseApp = firebase.initializeApp(firebaseConfig);
            firebaseDB = firebase.firestore();
            firebaseAuth = firebase.auth();
            isFirebaseInitialized = true;
            console.log('✅ Firebase initialized');
            
            // Setup auth state listener
            setupAuthListener();
            
            return true;
        } else if (firebase.apps.length > 0) {
            firebaseApp = firebase.app();
            firebaseDB = firebase.firestore();
            firebaseAuth = firebase.auth();
            isFirebaseInitialized = true;
            console.log('✅ Firebase already initialized');
            
            setupAuthListener();
            return true;
        }
    } catch (error) {
        console.error('❌ Firebase initialization error:', error);
        return false;
    }
}

// Setup auth state listener
function setupAuthListener() {
    if (!firebaseAuth) return;
    
    firebaseAuth.onAuthStateChanged((user) => {
        if (user) {
            // User is signed in
            console.log('User logged in:', user.email);
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('username', user.email);
            localStorage.setItem('userId', user.uid);
            
            // Trigger auto-sync
            if (typeof DataManager !== 'undefined') {
                setTimeout(() => DataManager.syncWithCloud(user.uid), 2000);
            }
        } else {
            // User is signed out
            console.log('User logged out');
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('username');
            localStorage.removeItem('userId');
        }
    });
}

// Initialize Firebase when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeFirebase);

// ===================== DATA MANAGER CLASS =====================
class DataManager {
    constructor() {
        this.initLocalStorage();
        this.syncInProgress = false;
    }
    
    initLocalStorage() {
        const defaults = {
            'memories': [],
            'dreams': [],
            'messages': [],
            'capsules': [],
            'lastSync': null,
            'userSettings': {
                theme: 'light',
                notifications: true,
                autoSync: true
            }
        };
        
        Object.keys(defaults).forEach(key => {
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify(defaults[key]));
            }
        });
    }
    
    // ========== AUTH FUNCTIONS ==========
    async login(email, password) {
        try {
            if (!isFirebaseInitialized) {
                throw new Error('Firebase not initialized');
            }
            
            const userCredential = await firebaseAuth.signInWithEmailAndPassword(email, password);
            return {
                success: true,
                user: userCredential.user
            };
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    async register(email, password, username) {
        try {
            if (!isFirebaseInitialized) {
                throw new Error('Firebase not initialized');
            }
            
            const userCredential = await firebaseAuth.createUserWithEmailAndPassword(email, password);
            
            // Create user document in Firestore
            await firebaseDB.collection('users').doc(userCredential.user.uid).set({
                username: username,
                email: email,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                settings: {
                    theme: 'light',
                    notifications: true
                }
            });
            
            return {
                success: true,
                user: userCredential.user
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    async logout() {
        try {
            if (firebaseAuth) {
                await firebaseAuth.signOut();
            }
            localStorage.clear();
            this.initLocalStorage();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    
    // ========== MEMORIES FUNCTIONS ==========
    async saveMemory(memory) {
        // Generate ID if not exists
        if (!memory.id) {
            memory.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        }
        
        // Set timestamps
        memory.updatedAt = new Date().toISOString();
        if (!memory.createdAt) {
            memory.createdAt = memory.updatedAt;
        }
        
        // Save to localStorage
        let memories = this.getMemories();
        const index = memories.findIndex(m => m.id === memory.id);
        
        if (index !== -1) {
            memories[index] = memory;
        } else {
            memories.push(memory);
        }
        
        localStorage.setItem('memories', JSON.stringify(memories));
        
        // Try to save to Firebase
        const cloudResult = await this.saveToCloud('memories', memory);
        
        return {
            success: true,
            memory: memory,
            synced: cloudResult.success
        };
    }
    
    getMemories() {
        return JSON.parse(localStorage.getItem('memories')) || [];
    }
    
    async deleteMemory(id) {
        // Delete from localStorage
        let memories = this.getMemories();
        memories = memories.filter(m => m.id !== id);
        localStorage.setItem('memories', JSON.stringify(memories));
        
        // Try to delete from Firebase
        const cloudResult = await this.deleteFromCloud('memories', id);
        
        return {
            success: true,
            synced: cloudResult.success
        };
    }
    
    // ========== DREAMS FUNCTIONS ==========
    async saveDream(dream) {
        if (!dream.id) {
            dream.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        }
        
        dream.updatedAt = new Date().toISOString();
        if (!dream.createdAt) {
            dream.createdAt = dream.updatedAt;
        }
        
        let dreams = this.getDreams();
        const index = dreams.findIndex(d => d.id === dream.id);
        
        if (index !== -1) {
            dreams[index] = dream;
        } else {
            dreams.push(dream);
        }
        
        localStorage.setItem('dreams', JSON.stringify(dreams));
        
        const cloudResult = await this.saveToCloud('dreams', dream);
        
        return {
            success: true,
            dream: dream,
            synced: cloudResult.success
        };
    }
    
    getDreams() {
        return JSON.parse(localStorage.getItem('dreams')) || [];
    }
    
    // ========== MESSAGES FUNCTIONS ==========
    async saveMessage(message) {
        if (!message.id) {
            message.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        }
        
        message.createdAt = new Date().toISOString();
        
        let messages = this.getMessages();
        messages.push(message);
        
        localStorage.setItem('messages', JSON.stringify(messages));
        
        const cloudResult = await this.saveToCloud('messages', message);
        
        return {
            success: true,
            message: message,
            synced: cloudResult.success
        };
    }
    
    getMessages() {
        return JSON.parse(localStorage.getItem('messages')) || [];
    }
    
    // ========== CAPSULES FUNCTIONS ==========
    async saveCapsule(capsule) {
        if (!capsule.id) {
            capsule.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        }
        
        capsule.createdAt = new Date().toISOString();
        
        let capsules = this.getCapsules();
        const index = capsules.findIndex(c => c.id === capsule.id);
        
        if (index !== -1) {
            capsules[index] = capsule;
        } else {
            capsules.push(capsule);
        }
        
        localStorage.setItem('capsules', JSON.stringify(capsules));
        
        const cloudResult = await this.saveToCloud('capsules', capsule);
        
        return {
            success: true,
            capsule: capsule,
            synced: cloudResult.success
        };
    }
    
    getCapsules() {
        return JSON.parse(localStorage.getItem('capsules')) || [];
    }
    
    // ========== CLOUD SYNC FUNCTIONS ==========
    async saveToCloud(collectionName, data) {
        if (!isFirebaseInitialized || !firebaseAuth.currentUser) {
            return { success: false, error: 'Not authenticated' };
        }
        
        try {
            const userId = firebaseAuth.currentUser.uid;
            
            await firebaseDB.collection('users')
                .doc(userId)
                .collection(collectionName)
                .doc(data.id)
                .set({
                    ...data,
                    userId: userId,
                    syncedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            
            this.updateLastSync();
            return { success: true };
        } catch (error) {
            console.error(`Error saving to ${collectionName}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    async deleteFromCloud(collectionName, id) {
        if (!isFirebaseInitialized || !firebaseAuth.currentUser) {
            return { success: false, error: 'Not authenticated' };
        }
        
        try {
            const userId = firebaseAuth.currentUser.uid;
            
            await firebaseDB.collection('users')
                .doc(userId)
                .collection(collectionName)
                .doc(id)
                .delete();
            
            this.updateLastSync();
            return { success: true };
        } catch (error) {
            console.error(`Error deleting from ${collectionName}:`, error);
            return { success: false, error: error.message };
        }
    }
    
    async syncWithCloud(userId) {
        if (!isFirebaseInitialized || this.syncInProgress) {
            return { success: false, error: 'Sync already in progress' };
        }
        
        this.syncInProgress = true;
        
        try {
            // Sync memories
            await this.syncCollection('memories', userId);
            
            // Sync dreams
            await this.syncCollection('dreams', userId);
            
            // Sync messages
            await this.syncCollection('messages', userId);
            
            // Sync capsules
            await this.syncCollection('capsules', userId);
            
            this.updateLastSync();
            this.syncInProgress = false;
            
            return { success: true };
        } catch (error) {
            this.syncInProgress = false;
            return { success: false, error: error.message };
        }
    }
    
    async syncCollection(collectionName, userId) {
        try {
            // Get from cloud
            const snapshot = await firebaseDB.collection('users')
                .doc(userId)
                .collection(collectionName)
                .get();
            
            const cloudData = [];
            snapshot.forEach(doc => {
                cloudData.push(doc.data());
            });
            
            // Get from local
            const localData = JSON.parse(localStorage.getItem(collectionName)) || [];
            
            // Merge (cloud wins on conflict)
            const mergedData = this.mergeCollections(localData, cloudData);
            
            // Save merged data
            localStorage.setItem(collectionName, JSON.stringify(mergedData));
            
            return mergedData;
        } catch (error) {
            console.error(`Error syncing ${collectionName}:`, error);
            throw error;
        }
    }
    
    mergeCollections(local, cloud) {
        const dataMap = new Map();
        
        // Add cloud data first
        cloud.forEach(item => {
            dataMap.set(item.id, item);
        });
        
        // Add local data if not in cloud or newer
        local.forEach(item => {
            const cloudItem = dataMap.get(item.id);
            if (!cloudItem || new Date(item.updatedAt || item.createdAt) > new Date(cloudItem.updatedAt || cloudItem.createdAt)) {
                dataMap.set(item.id, item);
            }
        });
        
        return Array.from(dataMap.values());
    }
    
    updateLastSync() {
        localStorage.setItem('lastSync', new Date().toISOString());
    }
    
    getLastSync() {
        const lastSync = localStorage.getItem('lastSync');
        if (!lastSync) return 'Belum pernah sinkronisasi';
        
        const date = new Date(lastSync);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Baru saja';
        if (diffMins < 60) return `${diffMins} menit yang lalu`;
        
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours} jam yang lalu`;
        
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    // ========== STATISTICS ==========
    getStats() {
        return {
            memories: this.getMemories().length,
            dreams: this.getDreams().length,
            messages: this.getMessages().length,
            capsules: this.getCapsules().length,
            lastSync: this.getLastSync()
        };
    }
    
    getMemoryStats() {
        const memories = this.getMemories();
        const now = new Date();
        const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));
        
        return {
            total: memories.length,
            favorites: memories.filter(m => m.favorite).length,
            recent: memories.filter(m => new Date(m.date) > thirtyDaysAgo).length,
            withImages: memories.filter(m => m.imageData || m.image).length
        };
    }
    
    // ========== EXPORT/IMPORT ==========
    exportData() {
        const data = {
            memories: this.getMemories(),
            dreams: this.getDreams(),
            messages: this.getMessages(),
            capsules: this.getCapsules(),
            settings: JSON.parse(localStorage.getItem('userSettings')),
            exportedAt: new Date().toISOString(),
            version: '2.0'
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        a.href = url;
        a.download = `memorylane-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        return true;
    }
    
    importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    // Validate and import
                    if (data.memories) localStorage.setItem('memories', JSON.stringify(data.memories));
                    if (data.dreams) localStorage.setItem('dreams', JSON.stringify(data.dreams));
                    if (data.messages) localStorage.setItem('messages', JSON.stringify(data.messages));
                    if (data.capsules) localStorage.setItem('capsules', JSON.stringify(data.capsules));
                    if (data.settings) localStorage.setItem('userSettings', JSON.stringify(data.settings));
                    
                    resolve(true);
                } catch (error) {
                    reject(new Error('Invalid data format'));
                }
            };
            
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }
    
    // ========== UTILITY FUNCTIONS ==========
    showNotification(message, type = 'info') {
        // Remove existing notification
        const existing = document.querySelector('.notification-toast');
        if (existing) existing.remove();
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification-toast ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 
                               type === 'error' ? 'exclamation-circle' : 
                               'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles if not exists
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification-toast {
                    position: fixed;
                    top: 30px;
                    right: 30px;
                    background: white;
                    color: #333;
                    padding: 20px 25px;
                    border-radius: 15px;
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                    z-index: 5000;
                    animation: slideInRight 0.3s ease;
                    max-width: 400px;
                    border-left: 5px solid;
                }
                
                .notification-toast.success {
                    border-left-color: #2ed573;
                }
                
                .notification-toast.error {
                    border-left-color: #ff4757;
                }
                
                .notification-toast.info {
                    border-left-color: #ffb347;
                }
                
                .notification-toast i {
                    font-size: 1.5rem;
                }
                
                .notification-toast.success i {
                    color: #2ed573;
                }
                
                .notification-toast.error i {
                    color: #ff4757;
                }
                
                .notification-toast.info i {
                    color: #ffb347;
                }
                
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
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Create global instance
const DataManager = new DataManager();
window.DataManager = DataManager;

console.log('📊 DataManager initialized');