// Enhanced Digital Learning Platform for Rural School Students in Nabha
// Advanced Application with Super Clean UI and Comprehensive Features

class DigitalLearningPlatform {
    constructor() {
        this.currentUser = null;
        this.currentLanguage = 'english';
        this.currentView = 'login';
        this.currentTab = 'courses';
        this.currentCourse = null;
        this.currentLesson = null;
        this.currentQuiz = null;
        this.quizAnswers = {};
        this.achievements = [];
        this.loadingStates = new Set();
        
        // Enhanced Components
        this.offlineStorage = new OfflineStorage();
        this.translations = new Translations();
        this.analytics = new Analytics();
        this.gamification = new Gamification();
        this.videoPlayer = new VideoPlayer();
        this.progressTracker = new ProgressTracker();
        this.notificationSystem = new NotificationSystem();
        
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.initializeOfflineSupport();
        this.render();
    }

    checkAuthentication() {
        const token = localStorage.getItem('authToken');
        const user = localStorage.getItem('user');
        
        if (token && user) {
            this.currentUser = JSON.parse(user);
            this.currentLanguage = this.currentUser.language || 'english';
            this.currentView = this.getUserDefaultView();
        }
    }

    getUserDefaultView() {
        switch (this.currentUser.role) {
            case 'student': return 'student-dashboard';
            case 'teacher': return 'teacher-dashboard';
            case 'admin': return 'admin-dashboard';
            default: return 'login';
        }
    }

    setupEventListeners() {
        // Handle online/offline status
        window.addEventListener('online', () => this.updateConnectionStatus(true));
        window.addEventListener('offline', () => this.updateConnectionStatus(false));
        
        // Handle app installation (PWA)
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js');
        }
    }

    initializeOfflineSupport() {
        this.updateConnectionStatus(navigator.onLine);
        
        // Sync data when back online
        if (navigator.onLine) {
            this.syncOfflineData();
        }
    }

    updateConnectionStatus(isOnline) {
        const indicator = document.getElementById('offline-indicator');
        const status = document.getElementById('connection-status');
        
        if (isOnline) {
            indicator.classList.remove('hidden');
            indicator.classList.add('online');
            status.textContent = 'Online';
            setTimeout(() => indicator.classList.add('hidden'), 3000);
        } else {
            indicator.classList.remove('hidden', 'online');
            status.textContent = 'Offline Mode';
        }
    }

    async syncOfflineData() {
        try {
            const offlineActions = this.offlineStorage.getPendingActions();
            for (const action of offlineActions) {
                await this.apiCall(action.endpoint, action.method, action.data);
                this.offlineStorage.removeAction(action.id);
            }
        } catch (error) {
            console.error('Sync failed:', error);
        }
    }

    async apiCall(endpoint, method = 'GET', data = null) {
        const token = localStorage.getItem('authToken');
        const config = {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            }
        };

        if (data && method !== 'GET') {
            config.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(`/api${endpoint}`, config);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            // Store action for offline sync if network error
            if (!navigator.onLine) {
                this.offlineStorage.addAction({ endpoint, method, data });
            }
            throw error;
        }
    }

    async login(email, password, role) {
        // Show loading state
        const submitBtn = document.querySelector('.login-submit');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');
        
        if (submitBtn) {
            btnText.classList.add('hidden');
            btnLoader.classList.remove('hidden');
            submitBtn.disabled = true;
        }

        try {
            const response = await this.apiCall('/auth/login', 'POST', { email, password });
            
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            
            this.currentUser = response.user;
            this.currentLanguage = response.user.language || 'english';
            this.currentView = this.getUserDefaultView();
            
            this.notificationSystem.show(this.t('loginSuccess'), 'success');
            
            // Smooth transition to dashboard
            setTimeout(() => {
                this.render();
            }, 500);
            
        } catch (error) {
            console.error('Login error:', error);
            this.notificationSystem.show(this.t('loginError'), 'error');
            
            // Reset button state
            if (submitBtn) {
                btnText.classList.remove('hidden');
                btnLoader.classList.add('hidden');
                submitBtn.disabled = false;
            }
        }
    }

    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        this.currentUser = null;
        this.currentView = 'login';
        this.render();
        this.showNotification(this.t('logoutSuccess'), 'info');
    }

    setLanguage(language) {
        this.currentLanguage = language;
        if (this.currentUser) {
            this.currentUser.language = language;
            localStorage.setItem('user', JSON.stringify(this.currentUser));
        }
        this.render();
    }

    setView(view) {
        this.currentView = view;
        this.render();
    }

    t(key, params = {}) {
        return this.translations.get(key, this.currentLanguage, params);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 1001;
            font-weight: 500;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    render() {
        const app = document.getElementById('app');
        
        switch (this.currentView) {
            case 'login':
                app.innerHTML = this.renderLogin();
                break;
            case 'student-dashboard':
                app.innerHTML = this.renderStudentDashboard();
                break;
            case 'teacher-dashboard':
                app.innerHTML = this.renderTeacherDashboard();
                break;
            case 'admin-dashboard':
                app.innerHTML = this.renderAdminDashboard();
                break;
            case 'course-detail':
                app.innerHTML = this.renderCourseDetail();
                break;
            case 'lesson-detail':
                app.innerHTML = this.renderLessonDetail();
                break;
            default:
                app.innerHTML = this.renderLogin();
        }
        
        this.attachEventListeners();
    }

    renderLogin() {
        return `
            <!-- Official Punjab Government Header -->
            <div class="govt-header">
                <div class="container">
                    <div class="govt-header-content">
                        <div class="govt-info">
                            <i class="fas fa-landmark"></i>
                            <span>${this.t('governmentOfPunjab')}</span>
                        </div>
                        <div class="govt-divider">|</div>
                        <div class="govt-info">
                            <i class="fas fa-graduation-cap"></i>
                            <span>${this.t('educationDepartment')}</span>
                        </div>
                        <div class="govt-divider">|</div>
                        <div class="govt-info">
                            <i class="fas fa-digital-tachograph"></i>
                            <span>${this.t('digitalIndiaInitiative')}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="login-container">
                <div class="login-form govt-login-card fade-in">
                    <!-- Official Punjab Government Logo Section -->
                    <div class="login-header">
                        <div class="govt-logo-section">
                            <!-- Official Punjab Government Logo -->
                            <div class="punjab-emblem">
                                <div class="govt-logo-container">
                                    <div class="govt-emblem-circle">
                                        <div class="emblem-inner">
                                            <i class="fas fa-university"></i>
                                        </div>
                                    </div>
                                    <div class="govt-text">
                                        <div class="govt-label">PUNJAB</div>
                                        <div class="govt-sublabel">GOVERNMENT</div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Digital India Logo -->
                            <div class="digital-india-logo">
                                <div class="digital-logo">
                                    <i class="fas fa-laptop"></i>
                                </div>
                                <div class="digital-text">
                                    <div style="font-size: 0.75rem; font-weight: 600; color: var(--govt-blue);">DIGITAL</div>
                                    <div style="font-size: 0.75rem; font-weight: 600; color: var(--govt-green);">INDIA</div>
                                </div>
                            </div>
                        </div>
                        
                        <h1 class="govt-title" style="color: white; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">${this.t('platformTitle')}</h1>
                        <h2 class="govt-subtitle" style="color: white; text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">${this.t('officialEducationPortal')}</h2>
                        
                        <div class="security-notice">
                            <i class="fas fa-shield-alt"></i>
                            ${this.t('authorizedPersonnelOnly')}
                        </div>
                    </div>
                    
                    <form id="loginForm" class="attractive-form">
                        <div class="form-group floating-label">
                            <input 
                                type="email" 
                                id="email" 
                                name="email" 
                                class="form-input floating-input"
                                placeholder=" "
                                required
                                autocomplete="email"
                            >
                            <label class="floating-label-text" for="email">
                                <i class="fas fa-envelope"></i> ${this.t('email')}
                            </label>
                            <div class="input-border"></div>
                        </div>
                        
                        <div class="form-group floating-label">
                            <input 
                                type="password" 
                                id="password" 
                                name="password" 
                                class="form-input floating-input"
                                placeholder=" "
                                required
                                autocomplete="current-password"
                            >
                            <label class="floating-label-text" for="password">
                                <i class="fas fa-lock"></i> ${this.t('password')}
                            </label>
                            <div class="input-border"></div>
                        </div>
                        
                        <div class="form-group floating-label">
                            <select id="role" name="role" class="form-select floating-select" required>
                                <option value="" disabled selected></option>
                                <option value="student">${this.t('student')}</option>
                                <option value="teacher">${this.t('teacher')}</option>
                                <option value="admin">${this.t('admin')}</option>
                            </select>
                            <label class="floating-label-text" for="role">
                                <i class="fas fa-user-tag"></i> ${this.t('role')}
                            </label>
                            <div class="input-border"></div>
                        </div>
                        
                        <button type="submit" class="btn btn-primary btn-lg btn-full login-submit">
                            <span class="btn-text">
                                <i class="fas fa-sign-in-alt"></i> ${this.t('login')}
                            </span>
                            <div class="btn-loader hidden">
                                <i class="fas fa-spinner fa-spin"></i> ${this.t('signingIn')}
                            </div>
                        </button>
                    </form>
                    
                    <div class="demo-credentials">
                        <h4 class="demo-title">
                            <i class="fas fa-key"></i>
                            ${this.t('demoCredentials')}
                        </h4>
                        
                        <div class="credential-grid">
                            <div class="credential-card admin" onclick="app.fillCredentials('admin@nabha.edu', 'admin123', 'admin')">
                                <div class="credential-icon admin">
                                    <i class="fas fa-crown"></i>
                                </div>
                                <div class="credential-info">
                                    <h5>${this.t('admin')}</h5>
                                    <p>admin@nabha.edu</p>
                                    <span class="credential-features">${this.t('fullSystemAccess')}</span>
                                </div>
                                <div class="credential-action">
                                    <i class="fas fa-arrow-right"></i>
                                </div>
                            </div>
                            
                            <div class="credential-card teacher" onclick="app.fillCredentials('teacher@nabha.edu', 'teacher123', 'teacher')">
                                <div class="credential-icon teacher">
                                    <i class="fas fa-chalkboard-teacher"></i>
                                </div>
                                <div class="credential-info">
                                    <h5>${this.t('teacher')}</h5>
                                    <p>teacher@nabha.edu</p>
                                    <span class="credential-features">${this.t('studentManagement')}</span>
                                </div>
                                <div class="credential-action">
                                    <i class="fas fa-arrow-right"></i>
                                </div>
                            </div>
                            
                            <div class="credential-card student" onclick="app.fillCredentials('student@nabha.edu', 'student123', 'student')">
                                <div class="credential-icon student">
                                    <i class="fas fa-graduation-cap"></i>
                                </div>
                                <div class="credential-info">
                                    <h5>${this.t('student')}</h5>
                                    <p>student@nabha.edu</p>
                                    <span class="credential-features">${this.t('learningAndGames')}</span>
                                </div>
                                <div class="credential-action">
                                    <i class="fas fa-arrow-right"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="language-selector">
                        <button type="button" class="language-btn ${this.currentLanguage === 'english' ? 'active' : ''}" 
                                onclick="app.setLanguage('english')">English</button>
                        <button type="button" class="language-btn ${this.currentLanguage === 'hindi' ? 'active' : ''}" 
                                onclick="app.setLanguage('hindi')">हिंदी</button>
                        <button type="button" class="language-btn ${this.currentLanguage === 'punjabi' ? 'active' : ''}" 
                                onclick="app.setLanguage('punjabi')">ਪੰਜਾਬੀ</button>
                    </div>
                </div>
            </div>
        `;
    }

    renderHeader() {
        if (!this.currentUser) return '';
        
        return `
            <!-- Government Banner -->
            <div style="background: linear-gradient(90deg, var(--primary-800), var(--primary-900)); color: white; padding: 8px 0; text-align: center; font-size: 0.875rem; border-bottom: 3px solid var(--warning-500);">
                <div class="container">
                    <i class="fas fa-flag"></i> ${this.t('governmentOfPunjab')} | ${this.t('educationDepartment')} | ${this.t('digitalIndiaInitiative')}
                </div>
            </div>
            
            <div class="header">
                <div class="header-content glass-strong">
                    <div class="logo">
                        <div class="logo-icon">
                            <svg width="48" height="48" viewBox="0 0 1469 1748" fill="none">
                                <g transform="translate(0,1748) scale(0.1,-0.1)" fill="white" stroke="none">
                                    <path d="M6858 17413 c-10 -2 -18 -10 -18 -17 0 -8 -14 -12 -42 -11 -24 1 -70 -3 -103 -8 -33 -5 -94 -10 -135 -12 -86 -5 -314 -38 -410 -60 -36 -8 -77 -15 -92 -15 -14 0 -53 -6 -85 -14 -32 -8 -94 -22 -138 -31 -417 -89 -1059 -298 -1400 -455 -211 -98 -378 -179 -485 -237 -156 -85 -205 -114 -220 -131 -16 -18 -124 -92 -135 -92 -3 0 -13 -7 -22 -15 -8 -8 -19 -13 -24 -9 -5 3 -31 -9 -57 -27 -106 -71 -237 -163 -242 -170 -3 -3 -30 -22 -60 -41 -95 -61 -402 -311 -624 -508 -159 -141 -406 -386 -481 -475 -27 -33 -76 -90 -110 -126 -33 -36 -103 -119 -155 -183 -52 -65 -100 -123 -105 -129 -67 -76 -325 -448 -421 -604 -10 -18 -44 -74 -76 -125 -134 -221 -181 -305 -285 -513 -95 -190 -133 -271 -198 -420 -7 -16 -16 -41 -20 -55 -3 -14 -11 -36 -17 -50 -6 -14 -16 -38 -23 -55 -7 -16 -18 -41 -23 -55 -6 -14 -18 -45 -26 -70 -8 -25 -19 -56 -24 -70 -6 -14 -38 -113 -72 -220 -33 -107 -65 -208 -71 -225 -56 -161 -190 -766 -219 -991 -6 -44 -13 -91 -15 -105 -12 -58 -45 -388 -55 -534 -24 -373 -6 -981 40 -1365 11 -93 41 -284 60 -385 5 -27 11 -66 13 -85 2 -19 16 -87 30 -150 15 -63 34 -149 43 -190 26 -122 44 -192 64 -245 10 -27 30 -95 45 -150 15 -55 35 -120 44 -145 10 -25 28 -79 41 -120 12 -41 28 -91 35 -110 8 -19 21 -60 30 -90 9 -30 23 -68 30 -85 7 -16 34 -82 58 -145 55 -139 140 -340 169 -395 42 -81 86 -171 104 -215 10 -25 24 -52 31 -61 7 -8 13 -19 13 -23 0 -4 8 -20 18 -34 10 -15 27 -47 37 -72 10 -25 31 -63 45 -85 15 -22 43 -69 62 -105 81 -151 248 -410 377 -585 37 -49 74 -101 84 -115 10 -14 34 -46 55 -71 20 -25 69 -86 107 -134 244 -307 682 -752 982 -998 45 -37 86 -67 91 -67 4 0 18 -13 30 -30 13 -16 28 -30 35 -30 7 0 26 -13 42 -30 16 -16 33 -30 38 -30 6 0 30 -16 54 -36 47 -38 102 -79 193 -142 175 -121 250 -171 294 -198 131 -79 197 -116 266 -151 30 -15 58 -33 63 -40 4 -6 21 -14 37 -18 17 -4 30 -10 30 -15 0 -9 397 -207 410 -204 3 1 14 -5 25 -12 11 -8 30 -14 42 -14 13 0 23 -3 23 -8 0 -8 57 -35 133 -62 26 -9 50 -20 55 -24 12 -13 74 -36 81 -31 4 2 22 -5 40 -16 27 -16 183 -74 226 -84 6 -1 23 -7 38 -13 15 -7 40 -15 55 -18 15 -4 32 -10 37 -14 6 -4 51 -19 100 -33 50 -14 128 -36 175 -50 93 -26 211 -55 250 -60 14 -2 36 -9 50 -14 26 -11 125 -33 170 -38 14 -2 36 -6 50 -10 55 -15 122 -26 128 -21 3 3 10 2 16 -3 6 -5 41 -12 78 -14 36 -3 75 -10 85 -15 10 -6 50 -13 88 -16 39 -3 92 -10 119 -16 27 -5 86 -11 130 -13 45 -2 87 -6 93 -10 6 -4 43 -9 83 -12 39 -2 87 -7 106 -11 22 -4 34 -2 34 5 0 6 5 11 11 11 5 0 7 -5 4 -10 -4 -7 10 -9 37 -8 24 1 96 -2 161 -6 105 -8 117 -7 117 8 0 20 7 20 26 1 13 -12 53 -14 250 -12 179 3 238 6 244 16 5 9 10 10 14 2 9 -14 66 -7 77 10 6 10 9 11 9 2 0 -12 74 -17 93 -6 8 5 139 14 200 15 20 0 37 3 37 7 0 3 18 5 40 3 22 -2 40 0 40 5 0 5 15 7 33 5 17 -2 86 6 152 18 66 12 158 28 205 35 47 8 98 18 113 24 15 6 56 13 92 17 36 4 65 10 65 13 0 3 10 7 23 8 52 4 278 59 286 69 3 5 17 10 31 11 58 3 281 65 306 84 6 5 13 7 15 4 8 -8 79 15 79 26 0 6 4 8 9 5 8 -5 112 29 196 64 11 4 54 20 95 35 41 14 85 33 97 41 12 8 28 14 35 14 12 0 138 50 241 94 20 9 37 21 37 27 0 5 4 8 9 5 5 -3 21 1 37 9 16 7 40 19 54 24 14 6 32 15 40 20 8 5 23 12 33 15 11 4 21 15 24 25 3 12 11 17 22 14 16 -4 90 23 131 48 8 5 29 15 45 24 17 8 37 19 45 25 8 5 26 15 40 20 43 17 134 71 158 93 13 12 29 22 35 22 17 1 69 27 85 42 7 7 19 13 26 13 18 0 286 179 286 190 0 6 9 10 19 10 11 0 28 11 39 25 11 14 27 25 35 25 8 0 20 7 27 15 7 8 17 15 22 15 6 0 20 9 32 20 24 23 91 71 231 167 55 37 115 84 135 103 19 20 60 54 90 75 57 41 197 162 264 227 21 21 42 38 47 38 5 0 9 7 9 15 0 8 4 15 8 15 14 0 106 86 232 215 124 127 320 340 320 348 0 3 15 20 33 39 60 65 270 329 301 381 11 18 26 36 33 40 7 4 13 14 13 22 0 8 6 18 13 22 16 9 175 231 196 271 7 15 34 59 59 97 26 39 54 84 63 100 8 17 25 46 36 65 11 19 37 64 58 100 20 36 47 79 59 95 25 34 71 120 111 210 15 33 42 93 61 132 19 40 34 75 34 77 0 3 18 42 39 88 22 46 60 135 85 198 26 63 51 124 55 135 5 11 14 36 21 55 7 19 20 53 31 75 21 45 48 119 56 153 3 12 10 22 15 22 6 0 7 7 4 16 -4 9 7 51 23 93 30 80 63 186 65 211 1 8 9 42 19 75 28 93 44 152 66 250 12 50 26 106 30 125 5 19 15 67 21 105 7 39 18 95 26 126 7 30 18 84 23 120 5 35 17 109 25 164 8 55 18 125 21 155 3 30 7 71 10 90 21 177 26 239 36 400 38 639 -5 1335 -106 1705 -8 28 -30 136 -50 240 -20 105 -40 204 -46 220 -10 33 -58 226 -66 265 -9 41 -102 352 -119 395 -9 22 -26 74 -39 115 -13 41 -37 105 -54 142 -17 36 -31 70 -31 75 0 4 -8 24 -19 43 -10 19 -22 46 -26 60 -19 62 -183 404 -297 620 -28 52 -71 133 -95 180 -25 47 -52 92 -59 101 -8 8 -14 18 -14 21 0 6 -104 177 -176 290 -98 153 -390 560 -458 638 -17 20 -47 56 -66 80 -189 239 -663 717 -923 930 -17 14 -51 43 -76 64 -25 22 -80 64 -121 95 -41 30 -109 83 -151 116 -41 33 -129 96 -193 140 -65 44 -138 97 -163 118 -24 20 -52 37 -62 37 -10 0 -28 9 -41 20 -27 23 -243 150 -257 150 -5 0 -25 12 -44 26 -39 29 -83 49 -151 70 -26 8 -51 20 -55 27 -11 17 -70 57 -84 57 -6 0 -23 7 -37 14 -123 67 -534 243 -647 277 -22 6 -60 19 -85 29 -25 9 -92 31 -150 49 -58 18 -125 39 -150 47 -197 64 -246 79 -330 101 -125 33 -453 104 -600 130 -19 3 -43 13 -52 21 -16 14 -20 13 -35 0 -10 -9 -25 -14 -33 -12 -8 2 -39 9 -67 15 -29 6 -53 15 -53 20 0 4 -24 5 -53 2 -34 -3 -62 -1 -77 7 -15 8 -75 14 -154 17 -72 2 -185 7 -251 12 -66 6 -213 10 -327 9 -113 0 -211 2 -216 6 -5 3 -65 3 -133 1 -167 -7 -219 -6 -240 6 -18 9 -50 10 -81 2z"/>
                                    <path d="M7318 17065 c-2 -2 -120 -5 -264 -7 -144 -3 -265 -8 -271 -11 -5 -3 -45 -9 -89 -12 -93 -7 -126 -11 -259 -31 -55 -8 -127 -17 -160 -19 -33 -3 -91 -12 -130 -20 -38 -8 -112 -22 -164 -30 -52 -9 -102 -20 -112 -25 -9 -6 -75 -23 -146 -39 -70 -16 -175 -43 -233 -59 -58 -16 -139 -39 -180 -50 -41 -12 -100 -31 -130 -43 -99 -38 -245 -89 -257 -89 -7 0 -36 -11 -65 -24 -29 -14 -143 -64 -253 -111 -205 -88 -388 -177 -416 -201 -8 -8 -21 -14 -28 -14 -32 0 -472 -253 -497 -286 -6 -8 -14 -14 -17 -14 -11 0 -144 -95 -162 -115 -5 -7 -21 -18 -35 -25 -14 -7 -60 -41 -103 -74 -44 -34 -98 -74 -122 -91 -46 -32 -51 -36 -207 -164 -116 -95 -416 -368 -463 -420 -16 -19 -54 -58 -84 -85 -74 -71 -334 -368 -376 -431 -19 -29 -66 -89 -104 -133 -100 -116 -207 -260 -308 -415 -21 -32 -64 -94 -95 -137 -32 -44 -58 -86 -58 -95 0 -8 -4 -15 -9 -15 -5 0 -16 -19 -26 -42 -9 -24 -35 -74 -58 -113 -67 -110 -229 -430 -257 -505 -7 -19 -30 -71 -50 -115 -21 -44 -43 -98 -50 -120 -7 -22 -25 -61 -41 -88 -16 -26 -29 -53 -29 -60 0 -7 -4 -17 -9 -22 -14 -16 -81 -199 -81 -222 0 -12 -3 -23 -7 -25 -5 -1 -19 -25 -32 -53 -12 -27 -27 -58 -32 -67 -5 -10 -9 -27 -9 -38 0 -10 -11 -45 -25 -76 -14 -31 -25 -69 -25 -84 0 -15 -13 -72 -29 -126 -16 -55 -32 -115 -36 -134 -4 -19 -17 -73 -30 -120 -27 -100 -62 -261 -75 -345 -5 -33 -17 -105 -26 -160 -8 -55 -22 -131 -29 -170 -25 -125 -54 -425 -61 -640 -4 -132 -10 -213 -17 -217 -8 -5 -8 -13 1 -30 7 -14 10 -63 9 -128 -3 -108 6 -365 18 -503 3 -43 8 -129 9 -192 1 -63 7 -120 13 -127 6 -7 14 -29 16 -48 3 -19 6 -35 7 -35 1 0 3 -25 5 -55 5 -71 22 -175 45 -275 10 -44 21 -100 24 -125 10 -73 32 -177 66 -305 17 -66 33 -127 35 -135 15 -70 84 -290 193 -615 160 -480 413 -1007 662 -1380 37 -55 77 -118 89 -140 27 -51 101 -156 152 -217 21 -26 39 -50 40 -55 0 -4 17 -29 37 -55 20 -25 66 -84 102 -130 35 -45 85 -106 110 -134 25 -28 61 -70 80 -93 78 -96 120 -142 250 -274 74 -76 140 -144 146 -150 25 -26 275 -260 296 -276 13 -10 46 -39 73 -65 28 -25 77 -65 109 -89 32 -23 84 -63 114 -90 30 -26 61 -47 69 -47 7 0 13 -4 13 -9 0 -5 17 -20 38 -32 20 -13 43 -29 49 -35 12 -11 133 -96 171 -119 50 -31 119 -76 222 -145 99 -67 186 -115 400 -225 68 -35 198 -95 207 -95 4 0 72 -32 151 -71 169 -82 200 -95 387 -161 269 -95 300 -106 355 -127 30 -12 66 -23 80 -24 14 -2 30 -6 35 -9 6 -3 66 -24 135 -46 120 -39 169 -52 217 -58 12 -1 26 -5 31 -8 12 -7 256 -58 292 -61 14 -1 43 -6 65 -13 36 -9 91 -17 205 -27 19 -1 46 -5 60 -9 14 -3 52 -8 85 -12 33 -3 74 -7 90 -9 55 -7 149 -15 285 -25 74 -6 185 -16 245 -23 183 -20 940 -6 1020 20 18 5 59 11 105 14 65 5 265 31 272 35 5 3 28 7 51 9 61 3 285 46 352 66 17 5 66 18 110 29 145 35 250 65 265 75 8 5 25 8 37 7 12 -2 32 2 45 9 13 7 34 13 48 15 44 4 120 36 120 51 0 9 6 12 18 8 11 -3 52 6 93 21 41 14 89 30 107 36 17 6 32 15 32 20 0 5 5 6 10 3 6 -4 23 1 38 11 15 10 35 19 44 21 16 3 65 20 133 47 17 6 41 19 55 28 14 9 39 20 55 24 17 4 41 13 55 20 14 7 70 34 125 60 55 26 102 50 105 53 3 3 12 7 21 9 15 2 67 28 344 172 142 73 260 142 292 170 7 5 16 10 20 10 8 0 139 81 160 100 7 5 15 10 18 10 12 0 128 84 138 101 7 11 19 19 27 19 8 1 32 13 52 28 21 15 81 58 134 96 53 38 101 75 108 81 6 6 29 24 51 40 22 16 51 39 65 52 14 13 50 43 80 66 31 23 74 58 95 78 22 20 67 60 100 89 101 88 434 431 550 564 33 38 69 78 80 90 11 11 50 59 87 106 38 47 72 90 78 97 5 7 10 15 10 19 0 4 19 28 43 55 60 68 67 76 115 143 23 33 42 64 42 69 0 4 17 29 38 55 20 26 42 54 47 63 6 9 31 47 56 85 25 38 54 83 65 101 10 17 49 81 87 141 37 60 67 113 67 116 0 3 16 31 36 62 31 49 198 382 269 539 13 28 34 75 48 105 14 30 32 73 40 95 8 22 31 79 50 126 53 132 143 402 172 519 14 58 30 114 34 125 23 57 72 235 90 325 5 25 20 97 35 161 14 64 28 140 31 168 3 29 7 56 10 61 9 15 73 525 81 645 4 66 8 136 10 155 5 62 6 678 1 687 -2 4 -8 82 -11 173 -4 91 -11 181 -16 200 -5 19 -11 62 -15 95 -3 33 -8 74 -10 90 -2 17 -7 59 -10 95 -5 60 -33 226 -57 345 -5 28 -18 77 -28 110 -11 33 -28 116 -40 184 -11 69 -30 156 -41 195 -12 39 -31 114 -45 166 -55 223 -276 801 -314 825 -6 3 -10 17 -10 31 0 13 -16 56 -36 95 -19 39 -33 78 -30 86 3 8 2 12 -3 8 -9 -5 -52 70 -174 305 -33 63 -66 122 -73 130 -7 9 -17 24 -21 35 -4 11 -37 68 -73 128 -36 59 -73 121 -82 139 -9 17 -33 48 -53 68 -19 19 -35 39 -35 43 0 4 -17 31 -37 60 -21 30 -83 118 -138 197 -55 79 -112 156 -126 171 -15 16 -24 30 -22 33 2 2 -7 13 -21 24 -15 11 -26 23 -26 27 0 6 -47 61 -167 200 -179 205 -494 535 -511 535 -4 0 -18 16 -31 35 -13 19 -27 35 -32 35 -5 0 -57 44 -117 98 -105 94 -237 206 -292 247 -15 11 -48 35 -73 54 -26 19 -47 39 -47 43 0 16 -38 49 -52 46 -8 -2 -26 5 -39 14 -26 19 -290 192 -412 270 -40 26 -82 50 -93 54 -10 4 -24 14 -29 21 -6 8 -28 25 -50 38 -50 29 -174 102 -197 115 -10 6 -26 14 -35 20 -38 21 -138 74 -143 75 -3 1 -50 22 -104 48 -54 26 -102 47 -106 47 -4 0 -54 20 -111 44 -294 123 -670 250 -947 321 -76 20 -145 40 -154 45 -10 6 -28 10 -41 10 -12 0 -76 11 -142 25 -112 24 -170 34 -365 65 -41 6 -126 21 -189 31 -62 11 -115 18 -118 15 -2 -2 -18 0 -34 4 -27 8 -226 25 -424 36 -88 5 -424 12 -427 9z"/>
                                </g>
                            </svg>
                        </div>
                        <div class="logo-text">
                            <h1 style="color: white; text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">${this.t('platformTitle')}</h1>
                            <p style="color: white; text-shadow: 1px 1px 2px rgba(0,0,0,0.3);">${this.t('platformSubtitle')}</p>
                        </div>
                    </div>
                    
                    <div class="header-controls">
                        <div class="language-selector">
                            <button type="button" class="language-btn ${this.currentLanguage === 'english' ? 'active' : ''}" 
                                    onclick="app.setLanguage('english')">English</button>
                            <button type="button" class="language-btn ${this.currentLanguage === 'hindi' ? 'active' : ''}" 
                                    onclick="app.setLanguage('hindi')">हिंदी</button>
                            <button type="button" class="language-btn ${this.currentLanguage === 'punjabi' ? 'active' : ''}" 
                                    onclick="app.setLanguage('punjabi')">ਪੰਜਾਬੀ</button>
                        </div>
                        
                        <div class="user-info">
                            <div class="user-avatar">${this.currentUser.name.charAt(0).toUpperCase()}</div>
                            <div class="user-details">
                                <h4>${this.currentUser.name}</h4>
                                <p>${this.t(this.currentUser.role)}</p>
                            </div>
                        </div>
                        
                        <button class="btn btn-danger btn-sm" onclick="app.logout()">
                            <i class="fas fa-sign-out-alt"></i>
                            <span class="hidden-mobile">${this.t('logout')}</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderStudentDashboard() {
        return `
            <div class="container">
                ${this.renderHeader()}
                
                <div class="nav-tabs">
                    <button class="nav-tab ${this.currentTab === 'courses' ? 'active' : ''}" onclick="app.setStudentTab('courses')">
                        <i class="fas fa-book"></i> ${this.t('courses')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'progress' ? 'active' : ''}" onclick="app.setStudentTab('progress')">
                        <i class="fas fa-chart-line"></i> ${this.t('progress')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'achievements' ? 'active' : ''}" onclick="app.setStudentTab('achievements')">
                        <i class="fas fa-trophy"></i> ${this.t('achievements')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'downloads' ? 'active' : ''}" onclick="app.setStudentTab('downloads')">
                        <i class="fas fa-download"></i> ${this.t('downloads')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'digital-literacy' ? 'active' : ''}" onclick="app.setStudentTab('digital-literacy')">
                        <i class="fas fa-laptop"></i> ${this.t('digitalLiteracy')}
                    </button>
                </div>
                
                <div id="student-content" class="fade-in">
                    ${this.renderStudentContent()}
                </div>
            </div>
        `;
    }

    renderStudentContent() {
        switch(this.currentTab) {
            case 'courses': return this.renderStudentCourses();
            case 'progress': return this.renderStudentProgress();
            case 'achievements': return this.renderStudentAchievements();
            case 'downloads': return this.renderStudentDownloads();
            case 'digital-literacy': return this.renderDigitalLiteracy();
            default: return this.renderStudentCourses();
        }
    }

    renderStudentCourses() {
        return `
            <!-- Welcome Message -->
            <div class="card mb-xl">
                <div class="flex-between">
                    <div>
                        <h2 class="text-2xl font-bold mb-sm">
                            ${this.t('welcomeBack')}, ${this.currentUser.name}! 👋
                        </h2>
                        <p class="text-gray-600">${this.t('continueJourney')}</p>
                    </div>
                    <div class="text-right">
                        <div class="text-lg font-bold text-primary-600">${this.t('totalProgress')}</div>
                        <div class="text-3xl font-extrabold text-primary-500">67%</div>
                    </div>
                </div>
            </div>

            <!-- Course Grid -->
            <div class="grid grid-auto mb-xl">
                <div class="course-card math card-interactive" onclick="app.openCourse('1')">
                    <div class="course-header">
                        <div class="course-icon">
                            <i class="fas fa-calculator"></i>
                        </div>
                        <h3 class="course-title">${this.t('mathematics')}</h3>
                    </div>
                    <p class="course-description">${this.t('mathDescription')}</p>
                    <div class="course-stats">
                        <div class="course-progress">
                            <div class="course-progress-label">${this.t('progress')}</div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 65%;"></div>
                            </div>
                        </div>
                        <div class="course-badge">65%</div>
                    </div>
                </div>
                
                <div class="course-card science card-interactive" onclick="app.openCourse('2')">
                    <div class="course-header">
                        <div class="course-icon">
                            <i class="fas fa-flask"></i>
                        </div>
                        <h3 class="course-title">${this.t('science')}</h3>
                    </div>
                    <p class="course-description">${this.t('scienceDescription')}</p>
                    <div class="course-stats">
                        <div class="course-progress">
                            <div class="course-progress-label">${this.t('progress')}</div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 40%;"></div>
                            </div>
                        </div>
                        <div class="course-badge">40%</div>
                    </div>
                </div>
                
                <div class="course-card digital card-interactive" onclick="app.openCourse('3')">
                    <div class="course-header">
                        <div class="course-icon">
                            <i class="fas fa-laptop"></i>
                        </div>
                        <h3 class="course-title">${this.t('digitalLiteracy')}</h3>
                    </div>
                    <p class="course-description">${this.t('digitalDescription')}</p>
                    <div class="course-stats">
                        <div class="course-progress">
                            <div class="course-progress-label">${this.t('progress')}</div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 80%;"></div>
                            </div>
                        </div>
                        <div class="course-badge">80%</div>
                    </div>
                </div>

                <div class="course-card english card-interactive" onclick="app.openCourse('4')">
                    <div class="course-header">
                        <div class="course-icon">
                            <i class="fas fa-language"></i>
                        </div>
                        <h3 class="course-title">${this.t('english')}</h3>
                    </div>
                    <p class="course-description">${this.t('englishDescription')}</p>
                    <div class="course-stats">
                        <div class="course-progress">
                            <div class="course-progress-label">${this.t('progress')}</div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 30%;"></div>
                            </div>
                        </div>
                        <div class="course-badge">${this.t('new')}</div>
                    </div>
                </div>
            </div>
            
            <!-- Recent Activity -->
            <div class="card">
                <div class="flex-between mb-lg">
                    <h3 class="text-xl font-semibold">
                        <i class="fas fa-clock text-primary-500"></i> ${this.t('recentActivity')}
                    </h3>
                    <button class="btn btn-secondary btn-sm" onclick="app.viewAllActivity()">
                        ${this.t('viewAll')}
                    </button>
                </div>
                
                <div class="lesson-item completed">
                    <div class="lesson-info">
                        <div class="lesson-icon"><i class="fas fa-check-circle"></i></div>
                        <div class="lesson-details">
                            <h4>${this.t('introToAlgebra')}</h4>
                            <p>${this.t('completedYesterday')} • 95% ${this.t('score')}</p>
                        </div>
                    </div>
                    <div class="lesson-meta">
                        <div class="lesson-status completed">${this.t('completed')}</div>
                        <div class="lesson-duration">
                            <i class="fas fa-clock"></i> 15 ${this.t('min')}
                        </div>
                    </div>
                </div>
                
                <div class="lesson-item in-progress">
                    <div class="lesson-info">
                        <div class="lesson-icon"><i class="fas fa-play-circle"></i></div>
                        <div class="lesson-details">
                            <h4>${this.t('linearEquations')}</h4>
                            <p>${this.t('inProgress')} • 70% ${this.t('complete')}</p>
                        </div>
                    </div>
                    <div class="lesson-meta">
                        <div class="lesson-status in-progress">${this.t('inProgress')}</div>
                        <div class="lesson-duration">
                            <i class="fas fa-clock"></i> 8 / 20 ${this.t('min')}
                        </div>
                    </div>
                </div>

                <div class="lesson-item">
                    <div class="lesson-info">
                        <div class="lesson-icon"><i class="fas fa-star"></i></div>
                        <div class="lesson-details">
                            <h4>${this.t('recommendedForYou')}</h4>
                            <p>${this.t('algebraQuiz')} • ${this.t('estimatedTime')}: 10 ${this.t('min')}</p>
                        </div>
                    </div>
                    <div class="lesson-meta">
                        <button class="btn btn-primary btn-sm" onclick="app.startRecommended()">
                            ${this.t('start')}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderTeacherDashboard() {
        return `
            <div class="container">
                ${this.renderHeader()}
                
                <div class="nav-tabs">
                    <button class="nav-tab ${this.currentTab === 'overview' ? 'active' : ''}" onclick="app.setTeacherTab('overview')">
                        <i class="fas fa-chart-pie"></i> ${this.t('overview')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'students' ? 'active' : ''}" onclick="app.setTeacherTab('students')">
                        <i class="fas fa-users"></i> ${this.t('students')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'manage-students' ? 'active' : ''}" onclick="app.setTeacherTab('manage-students')">
                        <i class="fas fa-user-plus"></i> ${this.t('manageStudents')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'lessons' ? 'active' : ''}" onclick="app.setTeacherTab('lessons')">
                        <i class="fas fa-book"></i> ${this.t('lessons')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'assignments' ? 'active' : ''}" onclick="app.setTeacherTab('assignments')">
                        <i class="fas fa-tasks"></i> ${this.t('assignments')}
                    </button>
                </div>
                
                <div id="teacher-content" class="fade-in">
                    ${this.renderTeacherContent()}
                </div>
            </div>
        `;
    }

    renderTeacherContent() {
        switch(this.currentTab) {
            case 'overview': return this.renderTeacherOverview();
            case 'students': return this.renderTeacherStudents();
            case 'manage-students': return this.renderTeacherManageStudents();
            case 'lessons': return this.renderTeacherLessons();
            case 'assignments': return this.renderTeacherAssignments();
            default: return this.renderTeacherOverview();
        }
    }

    setTeacherTab(tab) {
        this.currentTab = tab;
        this.render();
    }

    renderTeacherOverview() {
        return `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-number">42</div>
                    <div class="stat-label">${this.t('totalStudents')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">8</div>
                    <div class="stat-label">${this.t('activeCourses')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">156</div>
                    <div class="stat-label">${this.t('lessonsCompleted')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">87%</div>
                    <div class="stat-label">${this.t('averageScore')}</div>
                </div>
            </div>
            
            <div class="card-grid">
                <div class="card">
                    <h3><i class="fas fa-chart-line"></i> ${this.t('studentProgress')}</h3>
                    <div class="student-progress-list">
                        <div class="lesson-item">
                            <div class="lesson-info">
                                <div class="user-avatar">S</div>
                                <div>
                                    <h4>Simran Kaur</h4>
                                    <p style="color: #666; font-size: 14px;">Mathematics - 85% complete</p>
                                </div>
                            </div>
                            <div class="lesson-status completed">Excellent</div>
                        </div>
                        
                        <div class="lesson-item">
                            <div class="lesson-info">
                                <div class="user-avatar">R</div>
                                <div>
                                    <h4>Ravi Kumar</h4>
                                    <p style="color: #666; font-size: 14px;">Science - 72% complete</p>
                                </div>
                            </div>
                            <div class="lesson-status in-progress">Good</div>
                        </div>
                        
                        <div class="lesson-item">
                            <div class="lesson-info">
                                <div class="user-avatar">P</div>
                                <div>
                                    <h4>Priya Singh</h4>
                                    <p style="color: #666; font-size: 14px;">Digital Literacy - 95% complete</p>
                                </div>
                            </div>
                            <div class="lesson-status completed">Outstanding</div>
                        </div>
                    </div>
                </div>
                
                <div class="card">
                    <h3><i class="fas fa-bell"></i> ${this.t('recentActivity')}</h3>
                    <div class="activity-list">
                        <div style="padding: 10px 0; border-bottom: 1px solid #eee;">
                            <p><strong>Simran Kaur</strong> completed Linear Equations</p>
                            <p style="color: #666; font-size: 12px;">2 hours ago</p>
                        </div>
                        <div style="padding: 10px 0; border-bottom: 1px solid #eee;">
                            <p><strong>Ravi Kumar</strong> started Digital Literacy Module</p>
                            <p style="color: #666; font-size: 12px;">5 hours ago</p>
                        </div>
                        <div style="padding: 10px 0;">
                            <p><strong>Priya Singh</strong> scored 95% in Science Quiz</p>
                            <p style="color: #666; font-size: 12px;">1 day ago</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderAdminDashboard() {
        return `
            <div class="container">
                ${this.renderHeader()}
                
                <div class="nav-tabs">
                    <button class="nav-tab ${this.currentTab === 'analytics' ? 'active' : ''}" onclick="app.setAdminTab('analytics')">
                        <i class="fas fa-chart-bar"></i> ${this.t('analytics')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'users' ? 'active' : ''}" onclick="app.setAdminTab('users')">
                        <i class="fas fa-users-cog"></i> ${this.t('userManagement')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'teachers' ? 'active' : ''}" onclick="app.setAdminTab('teachers')">
                        <i class="fas fa-chalkboard-teacher"></i> ${this.t('teacherManagement')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'schools' ? 'active' : ''}" onclick="app.setAdminTab('schools')">
                        <i class="fas fa-school"></i> ${this.t('schoolManagement')}
                    </button>
                    <button class="nav-tab ${this.currentTab === 'courses' ? 'active' : ''}" onclick="app.setAdminTab('courses')">
                        <i class="fas fa-book-open"></i> ${this.t('courseManagement')}
                    </button>
                </div>
                
                <div id="admin-content" class="fade-in">
                    ${this.renderAdminContent()}
                </div>
            </div>
        `;
    }

    renderAdminContent() {
        switch(this.currentTab) {
            case 'analytics': return this.renderAdminAnalytics();
            case 'users': return this.renderAdminUsers();
            case 'teachers': return this.renderAdminTeachers();
            case 'schools': return this.renderAdminSchools();
            case 'courses': return this.renderAdminCourses();
            default: return this.renderAdminAnalytics();
        }
    }

    setAdminTab(tab) {
        this.currentTab = tab;
        this.render();
    }

    renderAdminAnalytics() {
        return `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-number">1,247</div>
                    <div class="stat-label">${this.t('totalStudents')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">86</div>
                    <div class="stat-label">${this.t('teachers')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">24</div>
                    <div class="stat-label">${this.t('schools')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">92%</div>
                    <div class="stat-label">${this.t('systemUptime')}</div>
                </div>
            </div>
            
            <div class="card-grid">
                <div class="card">
                    <h3><i class="fas fa-chart-pie"></i> ${this.t('usageStatistics')}</h3>
                    <div style="padding: 20px; text-align: center;">
                        <div style="margin-bottom: 15px;">
                            <strong>${this.t('dailyActiveUsers')}</strong>
                            <div style="font-size: 2rem; color: #667eea; margin: 10px 0;">847</div>
                        </div>
                        <div style="margin-bottom: 15px;">
                            <strong>${this.t('lessonsCompleted')}</strong>
                            <div style="font-size: 2rem; color: #28a745; margin: 10px 0;">2,341</div>
                        </div>
                        <div>
                            <strong>${this.t('averageSessionTime')}</strong>
                            <div style="font-size: 2rem; color: #ffc107; margin: 10px 0;">34min</div>
                        </div>
                    </div>
                </div>
                
                <div class="card">
                    <h3><i class="fas fa-globe"></i> ${this.t('languageDistribution')}</h3>
                    <div style="padding: 20px;">
                        <div style="margin-bottom: 15px;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                                <span>ਪੰਜਾਬੀ (Punjabi)</span>
                                <span>65%</span>
                            </div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 65%;"></div>
                            </div>
                        </div>
                        
                        <div style="margin-bottom: 15px;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                                <span>हिंदी (Hindi)</span>
                                <span>25%</span>
                            </div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 25%;"></div>
                            </div>
                        </div>
                        
                        <div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                                <span>English</span>
                                <span>10%</span>
                            </div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 10%;"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="card">
                <h3><i class="fas fa-school"></i> ${this.t('schoolPerformance')}</h3>
                <div class="lesson-item">
                    <div class="lesson-info">
                        <div class="lesson-icon"><i class="fas fa-trophy"></i></div>
                        <div>
                            <h4>Government High School Nabha</h4>
                            <p style="color: #666; font-size: 14px;">287 students • 94% completion rate</p>
                        </div>
                    </div>
                    <div class="lesson-status completed">Top Performer</div>
                </div>
                
                <div class="lesson-item">
                    <div class="lesson-info">
                        <div class="lesson-icon"><i class="fas fa-medal"></i></div>
                        <div>
                            <h4>Primary School Bhadson</h4>
                            <p style="color: #666; font-size: 14px;">156 students • 89% completion rate</p>
                        </div>
                    </div>
                    <div class="lesson-status in-progress">Excellent</div>
                </div>
                
                <div class="lesson-item">
                    <div class="lesson-info">
                        <div class="lesson-icon"><i class="fas fa-star"></i></div>
                        <div>
                            <h4>Rural School Dhanaula</h4>
                            <p style="color: #666; font-size: 14px;">98 students • 82% completion rate</p>
                        </div>
                    </div>
                    <div class="lesson-status in-progress">Good</div>
                </div>
            </div>
        `;
    }

    renderCourseDetail() {
        return `
            <div class="container">
                ${this.renderHeader()}
                
                <div class="card">
                    <button onclick="app.setView('student-dashboard')" style="background: none; border: none; color: #667eea; margin-bottom: 20px; cursor: pointer;">
                        <i class="fas fa-arrow-left"></i> ${this.t('backToCourses')}
                    </button>
                    
                    <h2><i class="fas fa-calculator"></i> ${this.t('mathematics')} - ${this.t('grade8')}</h2>
                    <p style="color: #666; margin: 10px 0 20px 0;">${this.t('mathDescription')}</p>
                    
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 65%;"></div>
                    </div>
                    <p style="margin-top: 10px; color: #666;">65% ${this.t('completed')} • 8 ${this.t('of')} 12 ${this.t('lessons')}</p>
                </div>
                
                <div class="card">
                    <h3>${this.t('lessons')}</h3>
                    
                    <div class="lesson-item completed" onclick="app.openLesson('1')">
                        <div class="lesson-info">
                            <div class="lesson-icon"><i class="fas fa-play"></i></div>
                            <div>
                                <h4>${this.t('introToAlgebra')}</h4>
                                <p style="color: #666; font-size: 14px;">15 ${this.t('minutes')} • ${this.t('video')}</p>
                            </div>
                        </div>
                        <div class="lesson-status completed">${this.t('completed')}</div>
                    </div>
                    
                    <div class="lesson-item" onclick="app.openLesson('2')">
                        <div class="lesson-info">
                            <div class="lesson-icon"><i class="fas fa-book"></i></div>
                            <div>
                                <h4>${this.t('linearEquations')}</h4>
                                <p style="color: #666; font-size: 14px;">20 ${this.t('minutes')} • ${this.t('interactive')}</p>
                            </div>
                        </div>
                        <div class="lesson-status in-progress">${this.t('inProgress')}</div>
                    </div>
                    
                    <div class="lesson-item" onclick="app.openLesson('3')">
                        <div class="lesson-info">
                            <div class="lesson-icon"><i class="fas fa-question-circle"></i></div>
                            <div>
                                <h4>${this.t('algebraQuiz')}</h4>
                                <p style="color: #666; font-size: 14px;">10 ${this.t('minutes')} • ${this.t('quiz')}</p>
                            </div>
                        </div>
                        <div class="lesson-status not-started">${this.t('notStarted')}</div>
                    </div>
                    
                    <div class="lesson-item" onclick="app.openLesson('4')">
                        <div class="lesson-info">
                            <div class="lesson-icon"><i class="fas fa-calculator"></i></div>
                            <div>
                                <h4>${this.t('solvingEquations')}</h4>
                                <p style="color: #666; font-size: 14px;">25 ${this.t('minutes')} • ${this.t('practice')}</p>
                            </div>
                        </div>
                        <div class="lesson-status not-started">${this.t('notStarted')}</div>
                    </div>
                </div>
            </div>
        `;
    }

    renderLessonDetail() {
        return `
            <div class="container">
                ${this.renderHeader()}
                
                <div class="card">
                    <button onclick="app.setView('course-detail')" style="background: none; border: none; color: #667eea; margin-bottom: 20px; cursor: pointer;">
                        <i class="fas fa-arrow-left"></i> ${this.t('backToLessons')}
                    </button>
                    
                    <h2>${this.t('linearEquations')}</h2>
                    <p style="color: #666; margin: 10px 0 20px 0;">${this.t('learnLinearEquations')}</p>
                    
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                        <h4 style="margin-bottom: 15px;">${this.t('lessonContent')}</h4>
                        <p style="margin-bottom: 15px;">${this.t('linearEquationIntro')}</p>
                        
                        <div style="background: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
                            <h5>${this.t('example')}:</h5>
                            <p style="font-family: monospace; font-size: 18px; margin: 10px 0;">2x + 5 = 13</p>
                            <p>${this.t('solutionSteps')}:</p>
                            <ol style="margin-left: 20px; margin-top: 10px;">
                                <li>2x + 5 - 5 = 13 - 5</li>
                                <li>2x = 8</li>
                                <li>x = 4</li>
                            </ol>
                        </div>
                        
                        <button onclick="app.startQuiz()" class="quiz-submit">
                            <i class="fas fa-play"></i> ${this.t('startPracticeQuiz')}
                        </button>
                    </div>
                    
                    <div id="quiz-container" class="hidden">
                        ${this.renderQuiz()}
                    </div>
                </div>
            </div>
        `;
    }

    renderQuiz() {
        return `
            <div class="quiz-container">
                <h3><i class="fas fa-question-circle"></i> ${this.t('practiceQuiz')}</h3>
                
                <div class="question">
                    <h4>${this.t('question')} 1: ${this.t('solveEquation')} 3x + 7 = 22</h4>
                    <div class="quiz-options">
                        <div class="quiz-option" onclick="app.selectOption(this, false)">x = 3</div>
                        <div class="quiz-option" onclick="app.selectOption(this, true)">x = 5</div>
                        <div class="quiz-option" onclick="app.selectOption(this, false)">x = 7</div>
                        <div class="quiz-option" onclick="app.selectOption(this, false)">x = 9</div>
                    </div>
                </div>
                
                <div class="question">
                    <h4>${this.t('question')} 2: ${this.t('whatIs')} x ${this.t('in')} 2x - 4 = 10?</h4>
                    <div class="quiz-options">
                        <div class="quiz-option" onclick="app.selectOption(this, false)">x = 6</div>
                        <div class="quiz-option" onclick="app.selectOption(this, true)">x = 7</div>
                        <div class="quiz-option" onclick="app.selectOption(this, false)">x = 8</div>
                        <div class="quiz-option" onclick="app.selectOption(this, false)">x = 9</div>
                    </div>
                </div>
                
                <div class="question">
                    <h4>${this.t('question')} 3: ${this.t('solveFor')} y: 5y + 15 = 40</h4>
                    <div class="quiz-options">
                        <div class="quiz-option" onclick="app.selectOption(this, false)">y = 3</div>
                        <div class="quiz-option" onclick="app.selectOption(this, false)">y = 4</div>
                        <div class="quiz-option" onclick="app.selectOption(this, true)">y = 5</div>
                        <div class="quiz-option" onclick="app.selectOption(this, false)">y = 6</div>
                    </div>
                </div>
                
                <button onclick="app.submitQuiz()" class="quiz-submit" id="submit-quiz">
                    <i class="fas fa-check"></i> ${this.t('submitQuiz')}
                </button>
                
                <div id="quiz-result" class="quiz-result hidden">
                    <h3><i class="fas fa-trophy"></i> ${this.t('quizResults')}</h3>
                    <p id="score-text"></p>
                    <button onclick="app.completeLesson()" class="quiz-submit">
                        <i class="fas fa-arrow-right"></i> ${this.t('nextLesson')}
                    </button>
                </div>
            </div>
        `;
    }

    // Event handlers and utility methods
    attachEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                this.login(formData.get('email'), formData.get('password'), formData.get('role'));
            });
        }
    }

    openCourse(courseId) {
        this.currentCourseId = courseId;
        this.setView('course-detail');
    }

    openLesson(lessonId) {
        this.currentLessonId = lessonId;
        this.setView('lesson-detail');
    }

    startQuiz() {
        document.getElementById('quiz-container').classList.remove('hidden');
        document.getElementById('quiz-container').scrollIntoView({ behavior: 'smooth' });
    }

    selectOption(element, isCorrect) {
        // Remove previous selections in this question
        const options = element.parentNode.querySelectorAll('.quiz-option');
        options.forEach(opt => opt.classList.remove('selected'));
        
        // Mark current selection
        element.classList.add('selected');
        element.dataset.correct = isCorrect;
    }

    submitQuiz() {
        const questions = document.querySelectorAll('.question');
        let correct = 0;
        let total = questions.length;
        
        questions.forEach(question => {
            const selectedOption = question.querySelector('.quiz-option.selected');
            if (selectedOption) {
                const isCorrect = selectedOption.dataset.correct === 'true';
                if (isCorrect) {
                    selectedOption.classList.add('correct');
                    correct++;
                } else {
                    selectedOption.classList.add('incorrect');
                    // Show correct answer
                    const correctOption = question.querySelector('.quiz-option[onclick*="true"]');
                    if (correctOption) {
                        correctOption.classList.add('correct');
                    }
                }
            }
        });
        
        const score = Math.round((correct / total) * 100);
        const resultDiv = document.getElementById('quiz-result');
        const scoreText = document.getElementById('score-text');
        
        scoreText.textContent = `${this.t('yourScore')}: ${score}% (${correct}/${total} ${this.t('correct')})`;
        resultDiv.classList.remove('hidden');
        
        // Store progress
        this.updateProgress(this.currentLessonId, true, score);
        
        document.getElementById('submit-quiz').style.display = 'none';
    }

    completeLesson() {
        this.showNotification(this.t('lessonCompleted'), 'success');
        this.setView('course-detail');
    }

    async updateProgress(lessonId, completed, score) {
        try {
            await this.apiCall('/progress', 'POST', { lessonId, completed, score });
        } catch (error) {
            console.error('Failed to update progress:', error);
        }
    }

    setStudentTab(tab) {
        this.currentTab = tab;
        this.render();
    }

    renderStudentAchievements() {
        return `
            <div class="grid grid-2 mb-xl">
                <div class="stat-card">
                    <div class="stat-number">12</div>
                    <div class="stat-label">${this.t('achievementsUnlocked')}</div>
                    <div class="stat-trend up">+3 ${this.t('thisWeek')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">890</div>
                    <div class="stat-label">${this.t('totalPoints')}</div>
                    <div class="stat-trend up">+150 ${this.t('thisWeek')}</div>
                </div>
            </div>

            <div class="card mb-xl">
                <h3 class="text-xl font-semibold mb-lg">
                    <i class="fas fa-trophy text-warning-500"></i> ${this.t('recentAchievements')}
                </h3>
                
                <div class="grid grid-auto">
                    <div class="achievement-card unlocked">
                        <div class="achievement-icon">🏆</div>
                        <h4>${this.t('mathMaster')}</h4>
                        <p>${this.t('complete10MathLessons')}</p>
                        <div class="achievement-date">${this.t('unlockedYesterday')}</div>
                    </div>
                    
                    <div class="achievement-card unlocked">
                        <div class="achievement-icon">⚡</div>
                        <h4>${this.t('speedLearner')}</h4>
                        <p>${this.t('complete5LessonsInOneDay')}</p>
                        <div class="achievement-date">${this.t('unlocked3DaysAgo')}</div>
                    </div>
                    
                    <div class="achievement-card unlocked">
                        <div class="achievement-icon">🎯</div>
                        <h4>${this.t('perfectScore')}</h4>
                        <p>${this.t('score100PercentOnQuiz')}</p>
                        <div class="achievement-date">${this.t('unlockedLastWeek')}</div>
                    </div>
                    
                    <div class="achievement-card locked">
                        <div class="achievement-icon">🌟</div>
                        <h4>${this.t('scienceExplorer')}</h4>
                        <p>${this.t('complete15ScienceLessons')}</p>
                        <div class="achievement-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 60%;"></div>
                            </div>
                            <span>9/15 ${this.t('lessons')}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card">
                <h3 class="text-xl font-semibold mb-lg">
                    <i class="fas fa-chart-line text-primary-500"></i> ${this.t('progressStreaks')}
                </h3>
                
                <div class="streak-container">
                    <div class="streak-stat">
                        <div class="streak-number">7</div>
                        <div class="streak-label">${this.t('currentStreak')}</div>
                        <div class="streak-sublabel">${this.t('days')}</div>
                    </div>
                    
                    <div class="streak-calendar">
                        <div class="streak-day active"></div>
                        <div class="streak-day active"></div>
                        <div class="streak-day active"></div>
                        <div class="streak-day active"></div>
                        <div class="streak-day active"></div>
                        <div class="streak-day active"></div>
                        <div class="streak-day active"></div>
                        <div class="streak-day"></div>
                        <div class="streak-day"></div>
                        <div class="streak-day"></div>
                    </div>
                    
                    <div class="streak-stat">
                        <div class="streak-number">21</div>
                        <div class="streak-label">${this.t('longestStreak')}</div>
                        <div class="streak-sublabel">${this.t('days')}</div>
                    </div>
                </div>
            </div>
        `;
    }

    viewAllActivity() {
        this.notificationSystem.show(this.t('featureComingSoon'), 'info');
    }

    startRecommended() {
        this.openLesson('3');
    }

    renderStudentProgress() {
        return `
            <div class="card">
                <h3><i class="fas fa-chart-line"></i> ${this.t('myProgress')}</h3>
                
                <div style="margin-bottom: 30px;">
                    <h4>${this.t('overallProgress')}</h4>
                    <div class="progress-bar mt-10">
                        <div class="progress-fill" style="width: 67%;"></div>
                    </div>
                    <p style="margin-top: 10px; color: #666;">67% ${this.t('completed')} • 24 ${this.t('of')} 36 ${this.t('lessons')}</p>
                </div>
                
                <div class="card-grid">
                    <div class="card">
                        <h4>${this.t('mathematics')}</h4>
                        <div class="progress-bar mt-10">
                            <div class="progress-fill" style="width: 65%;"></div>
                        </div>
                        <p style="margin-top: 10px; color: #666;">8/12 ${this.t('lessons')} • ${this.t('averageScore')}: 89%</p>
                    </div>
                    
                    <div class="card">
                        <h4>${this.t('science')}</h4>
                        <div class="progress-bar mt-10">
                            <div class="progress-fill" style="width: 40%;"></div>
                        </div>
                        <p style="margin-top: 10px; color: #666;">6/15 ${this.t('lessons')} • ${this.t('averageScore')}: 92%</p>
                    </div>
                    
                    <div class="card">
                        <h4>${this.t('digitalLiteracy')}</h4>
                        <div class="progress-bar mt-10">
                            <div class="progress-fill" style="width: 80%;"></div>
                        </div>
                        <p style="margin-top: 10px; color: #666;">8/10 ${this.t('lessons')} • ${this.t('averageScore')}: 95%</p>
                    </div>
                </div>
            </div>
        `;
    }

    renderStudentDownloads() {
        return `
            <!-- Storage Usage -->
            <div class="card mb-xl">
                <div class="flex-between mb-lg">
                    <h3><i class="fas fa-hdd text-primary-500"></i> ${this.t('storageUsage')}</h3>
                    <button class="btn btn-secondary btn-sm" onclick="app.clearCache()">
                        <i class="fas fa-broom"></i> ${this.t('clearCache')}
                    </button>
                </div>
                
                <div class="storage-info">
                    <div class="storage-bar">
                        <div class="storage-used" style="width: 35%;"></div>
                    </div>
                    <div class="storage-details">
                        <span>${this.t('used')}: 875 MB</span>
                        <span>${this.t('available')}: 1.6 GB</span>
                    </div>
                </div>
            </div>

            <!-- Downloadable Content -->
            <div class="card mb-xl">
                <h3><i class="fas fa-download text-success-500"></i> ${this.t('availableDownloads')}</h3>
                <p class="text-gray-600 mb-lg">${this.t('downloadDescription')}</p>
                
                <div class="download-item">
                    <div class="download-info">
                        <div class="download-icon math">
                            <i class="fas fa-calculator"></i>
                        </div>
                        <div class="download-details">
                            <h4>${this.t('mathematicsVideos')}</h4>
                            <p>${this.t('completeVideoCollection')} • 15 ${this.t('videos')}</p>
                            <div class="download-meta">
                                <span class="download-size">250 MB</span>
                                <span class="download-quality">HD Quality</span>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-primary btn-sm download-btn" onclick="app.downloadContent('math-videos')" data-content="math-videos">
                        <i class="fas fa-download"></i> ${this.t('download')}
                    </button>
                </div>
                
                <div class="download-item">
                    <div class="download-info">
                        <div class="download-icon science">
                            <i class="fas fa-flask"></i>
                        </div>
                        <div class="download-details">
                            <h4>${this.t('scienceExperiments')}</h4>
                            <p>${this.t('interactiveLabExperiments')} • 12 ${this.t('experiments')}</p>
                            <div class="download-meta">
                                <span class="download-size">180 MB</span>
                                <span class="download-quality">Interactive</span>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-primary btn-sm download-btn" onclick="app.downloadContent('science-experiments')" data-content="science-experiments">
                        <i class="fas fa-download"></i> ${this.t('download')}
                    </button>
                </div>
                
                <div class="download-item downloaded">
                    <div class="download-info">
                        <div class="download-icon games">
                            <i class="fas fa-gamepad"></i>
                        </div>
                        <div class="download-details">
                            <h4>${this.t('regionalLanguageGames')}</h4>
                            <p>${this.t('punjabiHindiGames')} • 6 ${this.t('games')}</p>
                            <div class="download-meta">
                                <span class="download-size">300 MB</span>
                                <span class="download-quality">Multilingual</span>
                            </div>
                        </div>
                    </div>
                    <div class="download-status">
                        <i class="fas fa-check-circle"></i> ${this.t('downloaded')}
                    </div>
                </div>
                
                <div class="download-item">
                    <div class="download-info">
                        <div class="download-icon digital">
                            <i class="fas fa-laptop"></i>
                        </div>
                        <div class="download-details">
                            <h4>${this.t('digitalLiteracyTools')}</h4>
                            <p>${this.t('handsOnComputerTraining')} • 8 ${this.t('modules')}</p>
                            <div class="download-meta">
                                <span class="download-size">120 MB</span>
                                <span class="download-quality">Interactive</span>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-primary btn-sm download-btn" onclick="app.downloadContent('digital-literacy-tools')" data-content="digital-literacy-tools">
                        <i class="fas fa-download"></i> ${this.t('download')}
                    </button>
                </div>
                
                <div class="download-item">
                    <div class="download-info">
                        <div class="download-icon english">
                            <i class="fas fa-language"></i>
                        </div>
                        <div class="download-details">
                            <h4>${this.t('englishPronunciationGuide')}</h4>
                            <p>${this.t('audioGuidesProperPronunciation')} • 50 ${this.t('lessons')}</p>
                            <div class="download-meta">
                                <span class="download-size">200 MB</span>
                                <span class="download-quality">Audio HD</span>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-primary btn-sm download-btn" onclick="app.downloadContent('english-pronunciation')" data-content="english-pronunciation">
                        <i class="fas fa-download"></i> ${this.t('download')}
                    </button>
                </div>
            </div>

            <!-- Downloaded Content -->
            <div class="card">
                <h3><i class="fas fa-check-circle text-success-500"></i> ${this.t('downloadedContent')}</h3>
                
                <div class="download-item downloaded">
                    <div class="download-info">
                        <div class="download-icon games">
                            <i class="fas fa-gamepad"></i>
                        </div>
                        <div class="download-details">
                            <h4>${this.t('regionalLanguageGames')}</h4>
                            <p>${this.t('downloadedOn')}: ${this.t('march15')}</p>
                            <div class="download-meta">
                                <span class="download-size">300 MB</span>
                                <span class="last-played">${this.t('lastPlayed')}: ${this.t('today')}</span>
                            </div>
                        </div>
                    </div>
                    <div class="download-actions">
                        <button class="btn btn-success btn-sm" onclick="app.playOfflineGames()">
                            <i class="fas fa-play"></i> ${this.t('play')}
                        </button>
                        <button class="btn btn-secondary btn-sm" onclick="app.removeDownload('language-games')">
                            <i class="fas fa-trash"></i> ${this.t('remove')}
                        </button>
                    </div>
                </div>
                
                <div class="download-item downloaded">
                    <div class="download-info">
                        <div class="download-icon math">
                            <i class="fas fa-book"></i>
                        </div>
                        <div class="download-details">
                            <h4>${this.t('mathPracticeQuizzes')}</h4>
                            <p>${this.t('downloadedOn')}: ${this.t('march10')}</p>
                            <div class="download-meta">
                                <span class="download-size">45 MB</span>
                                <span class="last-used">${this.t('lastUsed')}: ${this.t('yesterday')}</span>
                            </div>
                        </div>
                    </div>
                    <div class="download-actions">
                        <button class="btn btn-success btn-sm" onclick="app.openOfflineQuizzes()">
                            <i class="fas fa-play"></i> ${this.t('open')}
                        </button>
                        <button class="btn btn-secondary btn-sm" onclick="app.removeDownload('math-quizzes')">
                            <i class="fas fa-trash"></i> ${this.t('remove')}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderDigitalLiteracy() {
        return `
            <!-- Regional Language Games Section -->
            <div class="card mb-xl">
                <div class="flex-between mb-lg">
                    <h3><i class="fas fa-gamepad text-primary-500"></i> ${this.t('regionalLanguageGames')}</h3>
                    <button class="btn btn-primary btn-sm" onclick="app.viewAllGames()">
                        <i class="fas fa-th"></i> ${this.t('viewAllGames')}
                    </button>
                </div>
                <p class="text-gray-600 mb-lg">${this.t('learnThroughPlay')}</p>
                
                <div class="grid grid-auto">
                    <div class="game-card punjabi" onclick="app.playGame('word-match-punjabi')">
                        <div class="game-header">
                            <div class="game-icon">🔤</div>
                            <div class="game-language">ਪੰਜਾਬੀ</div>
                        </div>
                        <h4>${this.t('punjabiWordMatching')}</h4>
                        <p>${this.t('matchWordsWithMeanings')}</p>
                        <div class="game-stats">
                            <div class="game-stat">
                                <i class="fas fa-clock"></i>
                                <span>15 ${this.t('min')}</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-star"></i>
                                <span>4.8</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-users"></i>
                                <span>1.2k</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="game-card hindi" onclick="app.playGame('number-hindi')">
                        <div class="game-header">
                            <div class="game-icon">🔢</div>
                            <div class="game-language">हिंदी</div>
                        </div>
                        <h4>${this.t('hindiNumberGame')}</h4>
                        <p>${this.t('learnNumbersInteractively')}</p>
                        <div class="game-stats">
                            <div class="game-stat">
                                <i class="fas fa-clock"></i>
                                <span>20 ${this.t('min')}</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-star"></i>
                                <span>4.6</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-users"></i>
                                <span>980</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="game-card punjabi" onclick="app.playGame('alphabet-punjabi')">
                        <div class="game-header">
                            <div class="game-icon">📚</div>
                            <div class="game-language">ਪੰਜਾਬੀ</div>
                        </div>
                        <h4>${this.t('alphabetAdventure')}</h4>
                        <p>${this.t('explorePunjabiAlphabet')}</p>
                        <div class="game-stats">
                            <div class="game-stat">
                                <i class="fas fa-clock"></i>
                                <span>25 ${this.t('min')}</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-star"></i>
                                <span>4.9</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-users"></i>
                                <span>1.5k</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="game-card multilingual" onclick="app.playGame('math-challenge')">
                        <div class="game-header">
                            <div class="game-icon">🧮</div>
                            <div class="game-language">Multi</div>
                        </div>
                        <h4>${this.t('mathChallengeArena')}</h4>
                        <p>${this.t('competitiveMathChallenges')}</p>
                        <div class="game-stats">
                            <div class="game-stat">
                                <i class="fas fa-clock"></i>
                                <span>18 ${this.t('min')}</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-star"></i>
                                <span>4.7</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-users"></i>
                                <span>2.1k</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="game-card cultural" onclick="app.playGame('cultural-heritage')">
                        <div class="game-header">
                            <div class="game-icon">🏛️</div>
                            <div class="game-language">Cultural</div>
                        </div>
                        <h4>${this.t('punjabiHeritage')}</h4>
                        <p>${this.t('explorePunjabiCulture')}</p>
                        <div class="game-stats">
                            <div class="game-stat">
                                <i class="fas fa-clock"></i>
                                <span>30 ${this.t('min')}</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-star"></i>
                                <span>4.8</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-users"></i>
                                <span>856</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="game-card science" onclick="app.playGame('science-lab')">
                        <div class="game-header">
                            <div class="game-icon">🔬</div>
                            <div class="game-language">Science</div>
                        </div>
                        <h4>${this.t('virtualScienceLab')}</h4>
                        <p>${this.t('safeScienceExperiments')}</p>
                        <div class="game-stats">
                            <div class="game-stat">
                                <i class="fas fa-clock"></i>
                                <span>35 ${this.t('min')}</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-star"></i>
                                <span>4.9</span>
                            </div>
                            <div class="game-stat">
                                <i class="fas fa-users"></i>
                                <span>1.8k</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Digital Literacy Training -->
            <div class="card">
                <h3><i class="fas fa-laptop text-digital-500"></i> ${this.t('digitalLiteracyTraining')}</h3>
                <p class="text-gray-600 mb-lg">${this.t('digitalLiteracyDescription')}</p>
                
                <div class="grid grid-auto">
                    <div class="course-card digital card-interactive" onclick="app.openDigitalModule('basic-computer')">
                        <div class="course-header">
                            <div class="course-icon">
                                <i class="fas fa-desktop"></i>
                            </div>
                            <h4>${this.t('basicComputer')}</h4>
                        </div>
                        <p>${this.t('basicComputerDesc')}</p>
                        <div class="course-stats">
                            <div class="course-progress">
                                <div class="course-progress-label">${this.t('progress')}</div>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: 100%;"></div>
                                </div>
                            </div>
                            <div class="course-badge completed">100%</div>
                        </div>
                    </div>
                    
                    <div class="course-card digital card-interactive" onclick="app.openDigitalModule('internet-basics')">
                        <div class="course-header">
                            <div class="course-icon">
                                <i class="fas fa-globe"></i>
                            </div>
                            <h4>${this.t('internetBasics')}</h4>
                        </div>
                        <p>${this.t('internetBasicsDesc')}</p>
                        <div class="course-stats">
                            <div class="course-progress">
                                <div class="course-progress-label">${this.t('progress')}</div>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: 80%;"></div>
                                </div>
                            </div>
                            <div class="course-badge">80%</div>
                        </div>
                    </div>
                    
                    <div class="course-card digital card-interactive" onclick="app.openDigitalModule('online-safety')">
                        <div class="course-header">
                            <div class="course-icon">
                                <i class="fas fa-shield-alt"></i>
                            </div>
                            <h4>${this.t('onlineSafety')}</h4>
                        </div>
                        <p>${this.t('onlineSafetyDesc')}</p>
                        <div class="course-stats">
                            <div class="course-progress">
                                <div class="course-progress-label">${this.t('progress')}</div>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: 60%;"></div>
                                </div>
                            </div>
                            <div class="course-badge">60%</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    downloadContent(contentId) {
        const button = document.querySelector(`[data-content="${contentId}"]`);
        if (button) {
            button.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${this.t('downloading')}...`;
            button.disabled = true;
        }
        
        this.notificationSystem.show(this.t('downloadStarted'), 'info');
        
        // Simulate realistic download progress
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                clearInterval(progressInterval);
                progress = 100;
                
                if (button) {
                    button.innerHTML = `<i class="fas fa-check"></i> ${this.t('downloaded')}`;
                    button.classList.remove('btn-primary');
                    button.classList.add('btn-success');
                }
                
                this.notificationSystem.show(this.t('downloadCompleted'), 'success');
                this.offlineStorage.storeContent(contentId, { 
                    downloaded: true, 
                    timestamp: Date.now(),
                    size: this.getContentSize(contentId)
                });
                
                // Update UI to show downloaded state
                setTimeout(() => this.render(), 1000);
            }
        }, 200);
    }

    getContentSize(contentId) {
        const sizes = {
            'math-videos': '250MB',
            'science-experiments': '180MB',
            'language-games': '300MB',
            'digital-literacy-tools': '120MB',
            'english-pronunciation': '200MB'
        };
        return sizes[contentId] || '100MB';
    }

    clearCache() {
        if (confirm(this.t('confirmClearCache'))) {
            localStorage.clear();
            this.notificationSystem.show(this.t('cacheCleared'), 'success');
            setTimeout(() => location.reload(), 1000);
        }
    }

    removeDownload(contentId) {
        if (confirm(this.t('confirmRemoveDownload'))) {
            this.offlineStorage.removeContent(contentId);
            this.notificationSystem.show(this.t('downloadRemoved'), 'success');
            this.render();
        }
    }

    playOfflineGames() {
        this.setView('game-center');
    }

    openOfflineQuizzes() {
        this.setView('offline-quizzes');
    }

    playGame(gameId) {
        this.currentGame = gameId;
        this.setView('game-play');
    }

    viewAllGames() {
        this.setView('game-center');
    }

    openDigitalModule(moduleId) {
        this.notificationSystem.show(this.t('moduleOpening'), 'info');
        setTimeout(() => {
            this.setView('digital-module');
            this.currentModule = moduleId;
        }, 500);
    }

    // Teacher Methods
    renderTeacherStudents() {
        return `
            <div class="card mb-xl">
                <div class="flex-between mb-lg">
                    <h3><i class="fas fa-users text-govt-blue"></i> ${this.t('myStudents')}</h3>
                    <div class="flex gap-md">
                        <button class="btn btn-secondary btn-sm" onclick="app.exportStudentData()">
                            <i class="fas fa-download"></i> ${this.t('exportData')}
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="app.setTeacherTab('manage-students')">
                            <i class="fas fa-user-plus"></i> ${this.t('addStudent')}
                        </button>
                    </div>
                </div>
                
                <div class="student-grid">
                    <div class="student-card">
                        <div class="student-avatar">S</div>
                        <div class="student-info">
                            <h4>Simran Kaur</h4>
                            <p>${this.t('grade')}: 8th | ${this.t('language')}: ਪੰਜਾਬੀ</p>
                            <div class="student-progress">
                                <span>${this.t('progress')}: 85%</span>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: 85%;"></div>
                                </div>
                            </div>
                        </div>
                        <div class="student-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewStudentDetails('3')">
                                <i class="fas fa-eye"></i> ${this.t('view')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editStudent('3')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="app.removeStudent('3')">
                                <i class="fas fa-trash"></i> ${this.t('remove')}
                            </button>
                        </div>
                    </div>

                    <div class="student-card">
                        <div class="student-avatar">R</div>
                        <div class="student-info">
                            <h4>Ravi Kumar</h4>
                            <p>${this.t('grade')}: 8th | ${this.t('language')}: हिंदी</p>
                            <div class="student-progress">
                                <span>${this.t('progress')}: 72%</span>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: 72%;"></div>
                                </div>
                            </div>
                        </div>
                        <div class="student-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewStudentDetails('4')">
                                <i class="fas fa-eye"></i> ${this.t('view')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editStudent('4')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="app.removeStudent('4')">
                                <i class="fas fa-trash"></i> ${this.t('remove')}
                            </button>
                        </div>
                    </div>

                    <div class="student-card">
                        <div class="student-avatar">P</div>
                        <div class="student-info">
                            <h4>Priya Singh</h4>
                            <p>${this.t('grade')}: 8th | ${this.t('language')}: English</p>
                            <div class="student-progress">
                                <span>${this.t('progress')}: 95%</span>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: 95%;"></div>
                                </div>
                            </div>
                        </div>
                        <div class="student-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewStudentDetails('5')">
                                <i class="fas fa-eye"></i> ${this.t('view')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editStudent('5')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="app.removeStudent('5')">
                                <i class="fas fa-trash"></i> ${this.t('remove')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderTeacherManageStudents() {
        return `
            <div class="card mb-xl">
                <h3><i class="fas fa-user-plus text-govt-blue"></i> ${this.t('addNewStudent')}</h3>
                <p class="text-gray-600 mb-lg">${this.t('addStudentDescription')}</p>
                
                <form id="addStudentForm" class="govt-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="studentName">
                                <i class="fas fa-user"></i> ${this.t('studentName')}
                            </label>
                            <input type="text" id="studentName" name="name" class="form-input" placeholder="${this.t('enterStudentName')}" required>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label" for="studentEmail">
                                <i class="fas fa-envelope"></i> ${this.t('email')}
                            </label>
                            <input type="email" id="studentEmail" name="email" class="form-input" placeholder="${this.t('enterStudentEmail')}" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="studentGrade">
                                <i class="fas fa-layer-group"></i> ${this.t('grade')}
                            </label>
                            <select id="studentGrade" name="grade" class="form-select" required>
                                <option value="" disabled selected>${this.t('selectGrade')}</option>
                                <option value="6th">6th ${this.t('grade')}</option>
                                <option value="7th">7th ${this.t('grade')}</option>
                                <option value="8th">8th ${this.t('grade')}</option>
                                <option value="9th">9th ${this.t('grade')}</option>
                                <option value="10th">10th ${this.t('grade')}</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label" for="studentLanguage">
                                <i class="fas fa-language"></i> ${this.t('preferredLanguage')}
                            </label>
                            <select id="studentLanguage" name="language" class="form-select" required>
                                <option value="punjabi">ਪੰਜਾਬੀ (Punjabi)</option>
                                <option value="hindi">हिंदी (Hindi)</option>
                                <option value="english">English</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="submit" class="btn btn-success btn-lg">
                            <i class="fas fa-user-plus"></i> ${this.t('addStudent')}
                        </button>
                        <button type="button" class="btn btn-secondary btn-lg" onclick="app.setTeacherTab('students')">
                            <i class="fas fa-arrow-left"></i> ${this.t('backToStudents')}
                        </button>
                    </div>
                </form>
            </div>

            <div class="card">
                <h3><i class="fas fa-users-cog text-govt-orange"></i> ${this.t('bulkStudentOperations')}</h3>
                
                <div class="bulk-operations">
                    <div class="bulk-option">
                        <div class="bulk-icon">
                            <i class="fas fa-file-import"></i>
                        </div>
                        <div class="bulk-details">
                            <h4>${this.t('importStudents')}</h4>
                            <p>${this.t('importFromCSV')}</p>
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="app.importStudents()">
                            <i class="fas fa-upload"></i> ${this.t('import')}
                        </button>
                    </div>
                    
                    <div class="bulk-option">
                        <div class="bulk-icon">
                            <i class="fas fa-file-export"></i>
                        </div>
                        <div class="bulk-details">
                            <h4>${this.t('exportStudents')}</h4>
                            <p>${this.t('exportToCSV')}</p>
                        </div>
                        <button class="btn btn-secondary btn-sm" onclick="app.exportStudents()">
                            <i class="fas fa-download"></i> ${this.t('export')}
                        </button>
                    </div>
                    
                    <div class="bulk-option">
                        <div class="bulk-icon">
                            <i class="fas fa-bell"></i>
                        </div>
                        <div class="bulk-details">
                            <h4>${this.t('notifyParents')}</h4>
                            <p>${this.t('sendProgressReports')}</p>
                        </div>
                        <button class="btn btn-warning btn-sm" onclick="app.notifyParents()">
                            <i class="fas fa-paper-plane"></i> ${this.t('notify')}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderTeacherLessons() {
        return `
            <div class="card mb-xl">
                <div class="flex-between mb-lg">
                    <h3><i class="fas fa-book text-govt-green"></i> ${this.t('lessonManagement')}</h3>
                    <button class="btn btn-success btn-sm" onclick="app.createNewLesson()">
                        <i class="fas fa-plus"></i> ${this.t('createLesson')}
                    </button>
                </div>
                
                <div class="lesson-management-grid">
                    <div class="lesson-mgmt-card">
                        <div class="lesson-mgmt-header">
                            <h4>${this.t('mathematics')} - ${this.t('linearEquations')}</h4>
                            <div class="lesson-status published">${this.t('published')}</div>
                        </div>
                        <div class="lesson-mgmt-stats">
                            <div class="stat"><i class="fas fa-users"></i> 42 ${this.t('students')}</div>
                            <div class="stat"><i class="fas fa-check-circle"></i> 38 ${this.t('completed')}</div>
                            <div class="stat"><i class="fas fa-star"></i> 4.8 ${this.t('avgRating')}</div>
                        </div>
                        <div class="lesson-mgmt-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.editLesson('2')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.viewLessonStats('2')">
                                <i class="fas fa-chart-bar"></i> ${this.t('stats')}
                            </button>
                        </div>
                    </div>

                    <div class="lesson-mgmt-card">
                        <div class="lesson-mgmt-header">
                            <h4>${this.t('science')} - ${this.t('basicChemistry')}</h4>
                            <div class="lesson-status draft">${this.t('draft')}</div>
                        </div>
                        <div class="lesson-mgmt-stats">
                            <div class="stat"><i class="fas fa-users"></i> 0 ${this.t('students')}</div>
                            <div class="stat"><i class="fas fa-clock"></i> ${this.t('notPublished')}</div>
                            <div class="stat"><i class="fas fa-edit"></i> ${this.t('inProgress')}</div>
                        </div>
                        <div class="lesson-mgmt-actions">
                            <button class="btn btn-sm btn-success" onclick="app.publishLesson('8')">
                                <i class="fas fa-paper-plane"></i> ${this.t('publish')}
                            </button>
                            <button class="btn btn-sm btn-primary" onclick="app.editLesson('8')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderTeacherAssignments() {
        return `
            <div class="card mb-xl">
                <div class="flex-between mb-lg">
                    <h3><i class="fas fa-tasks text-govt-orange"></i> ${this.t('assignmentManagement')}</h3>
                    <button class="btn btn-primary btn-sm" onclick="app.createAssignment()">
                        <i class="fas fa-plus"></i> ${this.t('createAssignment')}
                    </button>
                </div>
                
                <div class="assignment-list">
                    <div class="assignment-item active">
                        <div class="assignment-info">
                            <h4>${this.t('algebraQuiz')} - ${this.t('grade')} 8</h4>
                            <p>${this.t('dueDate')}: ${this.t('march25')} | ${this.t('submissions')}: 35/42</p>
                        </div>
                        <div class="assignment-stats">
                            <div class="stat-small success">83% ${this.t('avgScore')}</div>
                            <div class="stat-small">${this.t('active')}</div>
                        </div>
                        <div class="assignment-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewSubmissions('1')">
                                <i class="fas fa-list"></i> ${this.t('submissions')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editAssignment('1')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                        </div>
                    </div>

                    <div class="assignment-item">
                        <div class="assignment-info">
                            <h4>${this.t('scienceProject')} - ${this.t('grade')} 8</h4>
                            <p>${this.t('dueDate')}: ${this.t('april5')} | ${this.t('submissions')}: 12/42</p>
                        </div>
                        <div class="assignment-stats">
                            <div class="stat-small warning">29% ${this.t('submitted')}</div>
                            <div class="stat-small">${this.t('active')}</div>
                        </div>
                        <div class="assignment-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewSubmissions('2')">
                                <i class="fas fa-list"></i> ${this.t('submissions')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editAssignment('2')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Teacher Action Methods
    async addStudent(formData) {
        try {
            const response = await this.apiCall('/students', 'POST', {
                name: formData.get('name'),
                email: formData.get('email'),
                grade: formData.get('grade'),
                language: formData.get('language')
            });
            
            this.notificationSystem.show(this.t('studentAddedSuccessfully'), 'success');
            this.setTeacherTab('students');
        } catch (error) {
            this.notificationSystem.show(this.t('errorAddingStudent'), 'error');
        }
    }

    async removeStudent(studentId) {
        if (confirm(this.t('confirmRemoveStudent'))) {
            try {
                await this.apiCall(`/users/${studentId}`, 'DELETE');
                this.notificationSystem.show(this.t('studentRemovedSuccessfully'), 'success');
                this.render();
            } catch (error) {
                this.notificationSystem.show(this.t('errorRemovingStudent'), 'error');
            }
        }
    }

    viewStudentDetails(studentId) {
        this.currentStudentId = studentId;
        this.setView('student-details');
    }

    editStudent(studentId) {
        this.notificationSystem.show(this.t('editStudentFeature'), 'info');
    }

    exportStudentData() {
        this.notificationSystem.show(this.t('exportingData'), 'info');
        // Simulate export
        setTimeout(() => {
            this.notificationSystem.show(this.t('dataExported'), 'success');
        }, 2000);
    }

    importStudents() {
        this.notificationSystem.show(this.t('importFeature'), 'info');
    }

    exportStudents() {
        this.notificationSystem.show(this.t('exportFeature'), 'info');
    }

    notifyParents() {
        this.notificationSystem.show(this.t('notificationsFeature'), 'info');
    }

    // Admin Methods
    renderAdminTeachers() {
        return `
            <div class="card mb-xl">
                <div class="flex-between mb-lg">
                    <h3><i class="fas fa-chalkboard-teacher text-govt-blue"></i> ${this.t('teacherManagement')}</h3>
                    <button class="btn btn-success btn-sm" onclick="app.showAddTeacherForm()">
                        <i class="fas fa-user-plus"></i> ${this.t('addNewTeacher')}
                    </button>
                </div>
                
                <div class="teacher-grid">
                    <div class="teacher-card">
                        <div class="teacher-avatar">G</div>
                        <div class="teacher-info">
                            <h4>Gurpreet Singh</h4>
                            <p>${this.t('subjects')}: Mathematics, Science</p>
                            <p>${this.t('school')}: Government High School Nabha</p>
                            <div class="teacher-stats">
                                <span class="stat-badge">${this.t('students')}: 42</span>
                                <span class="stat-badge success">${this.t('active')}</span>
                            </div>
                        </div>
                        <div class="teacher-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.editTeacher('2')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.viewTeacherStats('2')">
                                <i class="fas fa-chart-bar"></i> ${this.t('stats')}
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="app.removeTeacher('2')">
                                <i class="fas fa-trash"></i> ${this.t('remove')}
                            </button>
                        </div>
                    </div>

                    <div class="teacher-card">
                        <div class="teacher-avatar">R</div>
                        <div class="teacher-info">
                            <h4>Rajesh Sharma</h4>
                            <p>${this.t('subjects')}: English, Social Studies</p>
                            <p>${this.t('school')}: Primary School Bhadson</p>
                            <div class="teacher-stats">
                                <span class="stat-badge">${this.t('students')}: 28</span>
                                <span class="stat-badge success">${this.t('active')}</span>
                            </div>
                        </div>
                        <div class="teacher-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.editTeacher('6')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.viewTeacherStats('6')">
                                <i class="fas fa-chart-bar"></i> ${this.t('stats')}
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="app.removeTeacher('6')">
                                <i class="fas fa-trash"></i> ${this.t('remove')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add Teacher Form (Hidden by default) -->
            <div id="addTeacherForm" class="card hidden">
                <h3><i class="fas fa-user-plus text-govt-green"></i> ${this.t('addNewTeacher')}</h3>
                
                <form class="govt-form" onsubmit="app.addTeacher(event)">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-user"></i> ${this.t('teacherName')}
                            </label>
                            <input type="text" name="name" class="form-input" placeholder="${this.t('enterTeacherName')}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-envelope"></i> ${this.t('email')}
                            </label>
                            <input type="email" name="email" class="form-input" placeholder="${this.t('enterTeacherEmail')}" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-school"></i> ${this.t('assignToSchool')}
                            </label>
                            <select name="school" class="form-select" required>
                                <option value="" disabled selected>${this.t('selectSchool')}</option>
                                <option value="Government High School Nabha">Government High School Nabha</option>
                                <option value="Primary School Bhadson">Primary School Bhadson</option>
                                <option value="Rural School Dhanaula">Rural School Dhanaula</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-language"></i> ${this.t('preferredLanguage')}
                            </label>
                            <select name="language" class="form-select" required>
                                <option value="punjabi">ਪੰਜਾਬੀ (Punjabi)</option>
                                <option value="hindi">हिंदी (Hindi)</option>
                                <option value="english">English</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">
                            <i class="fas fa-book"></i> ${this.t('subjects')}
                        </label>
                        <div class="subject-checkboxes">
                            <label class="checkbox-label">
                                <input type="checkbox" name="subjects" value="Mathematics"> ${this.t('mathematics')}
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" name="subjects" value="Science"> ${this.t('science')}
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" name="subjects" value="English"> ${this.t('english')}
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" name="subjects" value="Social Studies"> ${this.t('socialStudies')}
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" name="subjects" value="Digital Literacy"> ${this.t('digitalLiteracy')}
                            </label>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="submit" class="btn btn-success btn-lg">
                            <i class="fas fa-user-plus"></i> ${this.t('addTeacher')}
                        </button>
                        <button type="button" class="btn btn-secondary btn-lg" onclick="app.hideAddTeacherForm()">
                            <i class="fas fa-times"></i> ${this.t('cancel')}
                        </button>
                    </div>
                </form>
            </div>
        `;
    }

    renderAdminSchools() {
        return `
            <div class="card mb-xl">
                <div class="flex-between mb-lg">
                    <h3><i class="fas fa-school text-govt-teal"></i> ${this.t('schoolManagement')}</h3>
                    <button class="btn btn-success btn-sm" onclick="app.showAddSchoolForm()">
                        <i class="fas fa-plus"></i> ${this.t('addNewSchool')}
                    </button>
                </div>
                
                <div class="school-grid">
                    <div class="school-card">
                        <div class="school-header">
                            <div class="school-icon">
                                <i class="fas fa-university"></i>
                            </div>
                            <div class="school-status active">${this.t('active')}</div>
                        </div>
                        <div class="school-info">
                            <h4>Government High School Nabha</h4>
                            <p><i class="fas fa-map-marker-alt"></i> Nabha, Punjab</p>
                            <div class="school-stats">
                                <div class="school-stat">
                                    <span class="stat-number">387</span>
                                    <span class="stat-label">${this.t('students')}</span>
                                </div>
                                <div class="school-stat">
                                    <span class="stat-number">22</span>
                                    <span class="stat-label">${this.t('teachers')}</span>
                                </div>
                                <div class="school-stat">
                                    <span class="stat-number">96%</span>
                                    <span class="stat-label">${this.t('completion')}</span>
                                </div>
                            </div>
                        </div>
                        <div class="school-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewSchoolDetails('1')">
                                <i class="fas fa-eye"></i> ${this.t('view')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editSchool('1')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="app.generateSchoolReport('1')">
                                <i class="fas fa-file-alt"></i> ${this.t('report')}
                            </button>
                        </div>
                    </div>

                    <div class="school-card">
                        <div class="school-header">
                            <div class="school-icon">
                                <i class="fas fa-school"></i>
                            </div>
                            <div class="school-status active">${this.t('active')}</div>
                        </div>
                        <div class="school-info">
                            <h4>Primary School Bhadson</h4>
                            <p><i class="fas fa-map-marker-alt"></i> Bhadson, Punjab</p>
                            <div class="school-stats">
                                <div class="school-stat">
                                    <span class="stat-number">206</span>
                                    <span class="stat-label">${this.t('students')}</span>
                                </div>
                                <div class="school-stat">
                                    <span class="stat-number">15</span>
                                    <span class="stat-label">${this.t('teachers')}</span>
                                </div>
                                <div class="school-stat">
                                    <span class="stat-number">91%</span>
                                    <span class="stat-label">${this.t('completion')}</span>
                                </div>
                            </div>
                        </div>
                        <div class="school-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewSchoolDetails('2')">
                                <i class="fas fa-eye"></i> ${this.t('view')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editSchool('2')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="app.generateSchoolReport('2')">
                                <i class="fas fa-file-alt"></i> ${this.t('report')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add School Form -->
            <div id="addSchoolForm" class="card hidden">
                <h3><i class="fas fa-plus text-govt-green"></i> ${this.t('addNewSchool')}</h3>
                
                <form class="govt-form" onsubmit="app.addSchool(event)">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-school"></i> ${this.t('schoolName')}
                            </label>
                            <input type="text" name="name" class="form-input" placeholder="${this.t('enterSchoolName')}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-map-marker-alt"></i> ${this.t('location')}
                            </label>
                            <input type="text" name="location" class="form-input" placeholder="${this.t('enterLocation')}" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-layer-group"></i> ${this.t('schoolType')}
                            </label>
                            <select name="type" class="form-select" required>
                                <option value="" disabled selected>${this.t('selectSchoolType')}</option>
                                <option value="primary">${this.t('primarySchool')}</option>
                                <option value="middle">${this.t('middleSchool')}</option>
                                <option value="high">${this.t('highSchool')}</option>
                                <option value="senior-secondary">${this.t('seniorSecondary')}</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">
                                <i class="fas fa-users"></i> ${this.t('expectedStudents')}
                            </label>
                            <input type="number" name="capacity" class="form-input" placeholder="${this.t('enterCapacity')}" min="50" max="2000">
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="submit" class="btn btn-success btn-lg">
                            <i class="fas fa-plus"></i> ${this.t('addSchool')}
                        </button>
                        <button type="button" class="btn btn-secondary btn-lg" onclick="app.hideAddSchoolForm()">
                            <i class="fas fa-times"></i> ${this.t('cancel')}
                        </button>
                    </div>
                </form>
            </div>
        `;
    }

    renderAdminUsers() {
        return `
            <div class="card mb-xl">
                <div class="flex-between mb-lg">
                    <h3><i class="fas fa-users-cog text-govt-gray"></i> ${this.t('userManagement')}</h3>
                    <div class="flex gap-md">
                        <button class="btn btn-success btn-sm" onclick="app.showBulkUserOperations()">
                            <i class="fas fa-file-import"></i> ${this.t('bulkOperations')}
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="app.showAddUserForm()">
                            <i class="fas fa-user-plus"></i> ${this.t('addUser')}
                        </button>
                    </div>
                </div>
                
                <div class="user-management-tabs">
                    <button class="user-tab active" onclick="app.setUserTab('all')">${this.t('allUsers')}</button>
                    <button class="user-tab" onclick="app.setUserTab('students')">${this.t('students')}</button>
                    <button class="user-tab" onclick="app.setUserTab('teachers')">${this.t('teachers')}</button>
                    <button class="user-tab" onclick="app.setUserTab('admins')">${this.t('admins')}</button>
                </div>
                
                <div class="user-list">
                    <div class="user-item admin">
                        <div class="user-avatar admin">A</div>
                        <div class="user-details">
                            <h4>System Administrator</h4>
                            <p>admin@nabha.edu | ${this.t('admin')}</p>
                            <div class="user-meta">
                                <span class="user-badge admin">${this.t('systemAdmin')}</span>
                                <span class="user-date">${this.t('created')}: Jan 1, 2024</span>
                            </div>
                        </div>
                        <div class="user-actions">
                            <button class="btn btn-sm btn-secondary" onclick="app.editUser('1')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="app.resetPassword('1')">
                                <i class="fas fa-key"></i> ${this.t('resetPassword')}
                            </button>
                        </div>
                    </div>

                    <div class="user-item teacher">
                        <div class="user-avatar teacher">G</div>
                        <div class="user-details">
                            <h4>Gurpreet Singh</h4>
                            <p>teacher@nabha.edu | ${this.t('teacher')}</p>
                            <div class="user-meta">
                                <span class="user-badge teacher">${this.t('mathematics')}, ${this.t('science')}</span>
                                <span class="user-date">Government High School Nabha</span>
                            </div>
                        </div>
                        <div class="user-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewUserDetails('2')">
                                <i class="fas fa-eye"></i> ${this.t('view')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editUser('2')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="app.removeUser('2')">
                                <i class="fas fa-trash"></i> ${this.t('remove')}
                            </button>
                        </div>
                    </div>

                    <div class="user-item student">
                        <div class="user-avatar student">S</div>
                        <div class="user-details">
                            <h4>Simran Kaur</h4>
                            <p>student@nabha.edu | ${this.t('student')}</p>
                            <div class="user-meta">
                                <span class="user-badge student">${this.t('grade')} 8th</span>
                                <span class="user-date">Government High School Nabha</span>
                            </div>
                        </div>
                        <div class="user-actions">
                            <button class="btn btn-sm btn-primary" onclick="app.viewUserDetails('3')">
                                <i class="fas fa-eye"></i> ${this.t('view')}
                            </button>
                            <button class="btn btn-sm btn-secondary" onclick="app.editUser('3')">
                                <i class="fas fa-edit"></i> ${this.t('edit')}
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="app.removeUser('3')">
                                <i class="fas fa-trash"></i> ${this.t('remove')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Admin Action Methods
    showAddTeacherForm() {
        document.getElementById('addTeacherForm').classList.remove('hidden');
        document.getElementById('addTeacherForm').scrollIntoView({ behavior: 'smooth' });
    }

    hideAddTeacherForm() {
        document.getElementById('addTeacherForm').classList.add('hidden');
    }

    showAddSchoolForm() {
        document.getElementById('addSchoolForm').classList.remove('hidden');
        document.getElementById('addSchoolForm').scrollIntoView({ behavior: 'smooth' });
    }

    hideAddSchoolForm() {
        document.getElementById('addSchoolForm').classList.add('hidden');
    }

    async addTeacher(event) {
        event.preventDefault();
        const formData = new FormData(event.target);
        
        // Get selected subjects
        const subjects = Array.from(event.target.querySelectorAll('input[name="subjects"]:checked'))
            .map(cb => cb.value);
        
        try {
            const response = await this.apiCall('/users', 'POST', {
                name: formData.get('name'),
                email: formData.get('email'),
                role: 'teacher',
                school: formData.get('school'),
                language: formData.get('language'),
                subjects: subjects
            });
            
            this.notificationSystem.show(this.t('teacherAddedSuccessfully'), 'success');
            this.hideAddTeacherForm();
            this.render();
        } catch (error) {
            this.notificationSystem.show(this.t('errorAddingTeacher'), 'error');
        }
    }

    async addSchool(event) {
        event.preventDefault();
        const formData = new FormData(event.target);
        
        try {
            const response = await this.apiCall('/schools', 'POST', {
                name: formData.get('name'),
                location: formData.get('location'),
                type: formData.get('type'),
                capacity: formData.get('capacity')
            });
            
            this.notificationSystem.show(this.t('schoolAddedSuccessfully'), 'success');
            this.hideAddSchoolForm();
            this.render();
        } catch (error) {
            this.notificationSystem.show(this.t('errorAddingSchool'), 'error');
        }
    }

    async removeTeacher(teacherId) {
        if (confirm(this.t('confirmRemoveTeacher'))) {
            try {
                await this.apiCall(`/users/${teacherId}`, 'DELETE');
                this.notificationSystem.show(this.t('teacherRemovedSuccessfully'), 'success');
                this.render();
            } catch (error) {
                this.notificationSystem.show(this.t('errorRemovingTeacher'), 'error');
            }
        }
    }

    viewSchoolDetails(schoolId) {
        this.notificationSystem.show(this.t('schoolDetailsFeature'), 'info');
    }

    generateSchoolReport(schoolId) {
        this.notificationSystem.show(this.t('generatingReport'), 'info');
        setTimeout(() => {
            this.notificationSystem.show(this.t('reportGenerated'), 'success');
        }, 2000);
    }

    // Login Helper Methods
    fillCredentials(email, password, role) {
        document.getElementById('email').value = email;
        document.getElementById('password').value = password;
        document.getElementById('role').value = role;
        
        // Trigger floating label animation
        document.getElementById('email').dispatchEvent(new Event('input'));
        document.getElementById('password').dispatchEvent(new Event('input'));
        document.getElementById('role').dispatchEvent(new Event('change'));
        
        // Add visual feedback
        document.querySelectorAll('.credential-card').forEach(card => {
            card.classList.remove('selected');
        });
        document.querySelector(`.credential-card.${role}`).classList.add('selected');
        
        this.notificationSystem.show(this.t('credentialsFilled'), 'info');
    }
}

// Offline Storage Class
class OfflineStorage {
    constructor() {
        this.storageKey = 'nabha_learning_offline';
        this.init();
    }

    init() {
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify({
                courses: [],
                lessons: [],
                progress: [],
                pendingActions: [],
                downloadedContent: {}
            }));
        }
    }

    getData() {
        return JSON.parse(localStorage.getItem(this.storageKey));
    }

    setData(data) {
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    }

    addAction(action) {
        const data = this.getData();
        data.pendingActions.push({ ...action, id: Date.now(), timestamp: Date.now() });
        this.setData(data);
    }

    getPendingActions() {
        return this.getData().pendingActions;
    }

    removeAction(actionId) {
        const data = this.getData();
        data.pendingActions = data.pendingActions.filter(action => action.id !== actionId);
        this.setData(data);
    }

    storeContent(contentId, content) {
        const data = this.getData();
        data.downloadedContent[contentId] = content;
        this.setData(data);
    }

    getContent(contentId) {
        return this.getData().downloadedContent[contentId];
    }

    removeContent(contentId) {
        const data = this.getData();
        delete data.downloadedContent[contentId];
        this.setData(data);
    }

    getAllDownloads() {
        return this.getData().downloadedContent;
    }

    getTotalStorageUsed() {
        const downloads = this.getAllDownloads();
        let totalSize = 0;
        Object.values(downloads).forEach(download => {
            if (download.size) {
                // Convert size string to MB number for calculation
                const sizeNum = parseInt(download.size.replace('MB', ''));
                totalSize += sizeNum;
            }
        });
        return totalSize;
    }
}

// Translations Class
class Translations {
    constructor() {
        this.translations = {
            english: {
                platformTitle: "Nabha Digital Learning Platform",
                platformSubtitle: "Rural Education Innovation",
                email: "Email",
                password: "Password",
                role: "Role",
                student: "Student",
                teacher: "Teacher",
                admin: "Admin",
                login: "Login",
                logout: "Logout",
                demoCredentials: "Demo Credentials",
                loginSuccess: "Login successful!",
                loginError: "Invalid credentials",
                logoutSuccess: "Logged out successfully",
                courses: "Courses",
                progress: "Progress",
                downloads: "Downloads",
                digitalLiteracy: "Digital Literacy",
                mathematics: "Mathematics",
                science: "Science",
                mathDescription: "Learn fundamental math concepts",
                scienceDescription: "Explore science through experiments",
                digitalDescription: "Master digital skills",
                completed: "Completed",
                inProgress: "In Progress",
                notStarted: "Not Started",
                recentActivity: "Recent Activity",
                introToAlgebra: "Introduction to Algebra",
                linearEquations: "Linear Equations",
                completedYesterday: "Completed yesterday",
                backToCourses: "Back to Courses",
                grade8: "Grade 8",
                lessons: "Lessons",
                of: "of",
                minutes: "minutes",
                video: "Video",
                interactive: "Interactive",
                quiz: "Quiz",
                practice: "Practice",
                algebraQuiz: "Algebra Quiz",
                solvingEquations: "Solving Equations",
                backToLessons: "Back to Lessons",
                learnLinearEquations: "Learn to solve linear equations step by step",
                lessonContent: "Lesson Content",
                linearEquationIntro: "A linear equation is an equation where the highest power of the variable is 1. These equations form straight lines when graphed.",
                example: "Example",
                solutionSteps: "Solution Steps",
                startPracticeQuiz: "Start Practice Quiz",
                practiceQuiz: "Practice Quiz",
                question: "Question",
                solveEquation: "Solve the equation",
                whatIs: "What is",
                in: "in",
                solveFor: "Solve for",
                submitQuiz: "Submit Quiz",
                quizResults: "Quiz Results",
                yourScore: "Your Score",
                correct: "correct",
                nextLesson: "Next Lesson",
                lessonCompleted: "Lesson completed successfully!",
                myProgress: "My Progress",
                overallProgress: "Overall Progress",
                averageScore: "Average Score",
                offlineContent: "Offline Content",
                downloadDescription: "Download content to access offline",
                mathematicsVideos: "Mathematics Videos",
                scienceTextbooks: "Science Textbooks",
                digitalLiteracyModule: "Digital Literacy Module",
                download: "Download",
                downloaded: "Downloaded",
                downloadStarted: "Download started...",
                downloadCompleted: "Download completed!",
                digitalLiteracyTraining: "Digital Literacy Training",
                digitalLiteracyDescription: "Essential computer and internet skills for the digital age",
                basicComputer: "Basic Computer",
                basicComputerDesc: "Learn computer fundamentals",
                internetBasics: "Internet Basics",
                internetBasicsDesc: "Understanding the internet",
                onlineSafety: "Online Safety",
                onlineSafetyDesc: "Stay safe online",
                moduleOpening: "Opening module...",
                overview: "Overview",
                students: "Students",
                assignments: "Assignments",
                totalStudents: "Total Students",
                activeCourses: "Active Courses",
                lessonsCompleted: "Lessons Completed",
                studentProgress: "Student Progress",
                analytics: "Analytics",
                userManagement: "User Management",
                courseManagement: "Course Management",
                settings: "Settings",
                teachers: "Teachers",
                schools: "Schools",
                systemUptime: "System Uptime",
                usageStatistics: "Usage Statistics",
                dailyActiveUsers: "Daily Active Users",
                averageSessionTime: "Average Session Time",
                languageDistribution: "Language Distribution",
                schoolPerformance: "School Performance",
                // Enhanced UI translations
                welcomeBack: "Welcome back",
                continueJourney: "Continue your learning journey",
                totalProgress: "Total Progress",
                progress: "Progress",
                new: "New",
                english: "English",
                englishDescription: "Master English language skills",
                viewAll: "View All",
                score: "Score",
                complete: "Complete",
                min: "min",
                recommendedForYou: "Recommended for You",
                estimatedTime: "Estimated time",
                start: "Start",
                achievements: "Achievements",
                achievementsUnlocked: "Achievements Unlocked",
                thisWeek: "this week",
                totalPoints: "Total Points",
                recentAchievements: "Recent Achievements",
                mathMaster: "Math Master",
                complete10MathLessons: "Complete 10 math lessons",
                unlockedYesterday: "Unlocked yesterday",
                speedLearner: "Speed Learner",
                complete5LessonsInOneDay: "Complete 5 lessons in one day",
                unlocked3DaysAgo: "Unlocked 3 days ago",
                perfectScore: "Perfect Score",
                score100PercentOnQuiz: "Score 100% on a quiz",
                unlockedLastWeek: "Unlocked last week",
                scienceExplorer: "Science Explorer",
                complete15ScienceLessons: "Complete 15 science lessons",
                lessons: "lessons",
                progressStreaks: "Progress Streaks",
                currentStreak: "Current Streak",
                days: "days",
                longestStreak: "Longest Streak",
                featureComingSoon: "Feature coming soon!",
                // Form enhancements
                enterEmail: "Enter your email",
                enterPassword: "Enter your password",
                selectRole: "Select your role",
                // Enhanced download and games features
                storageUsage: "Storage Usage",
                clearCache: "Clear Cache",
                used: "Used",
                available: "Available",
                availableDownloads: "Available Downloads",
                completeVideoCollection: "Complete video collection",
                videos: "videos",
                scienceExperiments: "Science Experiments",
                interactiveLabExperiments: "Interactive lab experiments",
                experiments: "experiments",
                regionalLanguageGames: "Regional Language Games",
                punjabiHindiGames: "Punjabi & Hindi educational games",
                games: "games",
                digitalLiteracyTools: "Digital Literacy Tools",
                handsOnComputerTraining: "Hands-on computer training",
                modules: "modules",
                englishPronunciationGuide: "English Pronunciation Guide",
                audioGuidesProperPronunciation: "Audio guides for proper pronunciation",
                downloadedContent: "Downloaded Content",
                downloadedOn: "Downloaded on",
                march15: "March 15",
                march10: "March 10",
                lastPlayed: "Last played",
                today: "Today",
                yesterday: "Yesterday",
                play: "Play",
                remove: "Remove",
                mathPracticeQuizzes: "Math Practice Quizzes",
                lastUsed: "Last used",
                open: "Open",
                downloading: "Downloading",
                confirmClearCache: "Are you sure you want to clear all cached data?",
                cacheCleared: "Cache cleared successfully",
                confirmRemoveDownload: "Are you sure you want to remove this download?",
                downloadRemoved: "Download removed successfully",
                // Games translations
                learnThroughPlay: "Learn through interactive games in your language",
                viewAllGames: "View All Games",
                punjabiWordMatching: "Punjabi Word Matching",
                matchWordsWithMeanings: "Match words with their meanings",
                hindiNumberGame: "Hindi Number Game",
                learnNumbersInteractively: "Learn numbers interactively",
                alphabetAdventure: "Alphabet Adventure",
                explorePunjabiAlphabet: "Explore the Punjabi alphabet",
                mathChallengeArena: "Math Challenge Arena",
                competitiveMathChallenges: "Competitive math challenges",
                punjabiHeritage: "Punjabi Heritage",
                explorePunjabiCulture: "Explore Punjab's rich culture",
                virtualScienceLab: "Virtual Science Lab",
                safeScienceExperiments: "Safe science experiments",
                // Government branding
                governmentOfPunjab: "Government of Punjab",
                educationDepartment: "Education Department",
                digitalIndiaInitiative: "Digital India Initiative",
                officialEducationPortal: "Official Education Portal",
                authorizedPersonnelOnly: "Authorized Personnel Only",
                // Enhanced admin/teacher functionality
                teacherManagement: "Teacher Management",
                schoolManagement: "School Management",
                manageStudents: "Manage Students",
                addNewTeacher: "Add New Teacher",
                addNewSchool: "Add New School",
                teacherName: "Teacher Name",
                enterTeacherName: "Enter teacher full name",
                enterTeacherEmail: "Enter teacher email address",
                assignToSchool: "Assign to School",
                selectSchool: "Select School",
                preferredLanguage: "Preferred Language",
                subjects: "Subjects",
                addTeacher: "Add Teacher",
                cancel: "Cancel",
                schoolName: "School Name",
                enterSchoolName: "Enter school name",
                location: "Location",
                enterLocation: "Enter school location",
                schoolType: "School Type",
                selectSchoolType: "Select School Type",
                primarySchool: "Primary School",
                middleSchool: "Middle School",
                highSchool: "High School",
                seniorSecondary: "Senior Secondary",
                expectedStudents: "Expected Students",
                enterCapacity: "Enter student capacity",
                addSchool: "Add School",
                socialStudies: "Social Studies",
                completion: "Completion",
                report: "Report",
                view: "View",
                edit: "Edit",
                remove: "Remove",
                teacherAddedSuccessfully: "Teacher added successfully!",
                errorAddingTeacher: "Error adding teacher",
                schoolAddedSuccessfully: "School added successfully!",
                errorAddingSchool: "Error adding school",
                confirmRemoveTeacher: "Are you sure you want to remove this teacher?",
                teacherRemovedSuccessfully: "Teacher removed successfully!",
                errorRemovingTeacher: "Error removing teacher",
                schoolDetailsFeature: "School details feature coming soon",
                generatingReport: "Generating school report...",
                reportGenerated: "School report generated successfully!",
                // Student management
                myStudents: "My Students",
                exportData: "Export Data",
                addStudent: "Add Student",
                addNewStudent: "Add New Student",
                addStudentDescription: "Add a new student to your school",
                studentName: "Student Name",
                enterStudentName: "Enter student full name",
                enterStudentEmail: "Enter student email address",
                selectGrade: "Select Grade",
                backToStudents: "Back to Students",
                bulkStudentOperations: "Bulk Student Operations",
                importStudents: "Import Students",
                importFromCSV: "Import student data from CSV file",
                import: "Import",
                exportStudents: "Export Students",
                exportToCSV: "Export student data to CSV file",
                export: "Export",
                notifyParents: "Notify Parents",
                sendProgressReports: "Send progress reports to parents",
                notify: "Notify",
                studentAddedSuccessfully: "Student added successfully!",
                errorAddingStudent: "Error adding student",
                confirmRemoveStudent: "Are you sure you want to remove this student?",
                studentRemovedSuccessfully: "Student removed successfully!",
                errorRemovingStudent: "Error removing student",
                editStudentFeature: "Edit student feature coming soon",
                exportingData: "Exporting student data...",
                dataExported: "Data exported successfully!",
                importFeature: "Import feature coming soon",
                exportFeature: "Export feature coming soon",
                notificationsFeature: "Notifications feature coming soon",
                // Login enhancements
                signingIn: "Signing In...",
                fullSystemAccess: "Full System Access",
                studentManagement: "Student Management",
                learningAndGames: "Learning & Games",
                credentialsFilled: "Credentials filled! Click Login to continue"
            },
            hindi: {
                platformTitle: "नाभा डिजिटल शिक्षा मंच",
                platformSubtitle: "ग्रामीण शिक्षा नवाचार",
                email: "ईमेल",
                password: "पासवर्ड",
                role: "भूमिका",
                student: "छात्र",
                teacher: "शिक्षक",
                admin: "प्रशासक",
                login: "लॉगिन",
                logout: "लॉगआउट",
                demoCredentials: "डेमो क्रेडेंशियल",
                loginSuccess: "लॉगिन सफल!",
                loginError: "गलत क्रेडेंशियल",
                logoutSuccess: "सफलतापूर्वक लॉगआउट",
                courses: "पाठ्यक्रम",
                progress: "प्रगति",
                downloads: "डाउनलोड",
                digitalLiteracy: "डिजिटल साक्षरता",
                mathematics: "गणित",
                science: "विज्ञान",
                mathDescription: "मौलिक गणित अवधारणाएं सीखें",
                scienceDescription: "प्रयोगों के माध्यम से विज्ञान का अन्वेषण करें",
                digitalDescription: "डिजिटल कौशल में महारत हासिल करें",
                completed: "पूर्ण",
                inProgress: "प्रगति में",
                notStarted: "शुरू नहीं हुआ",
                recentActivity: "हाल की गतिविधि",
                introToAlgebra: "बीजगणित का परिचय",
                linearEquations: "रैखिक समीकरण",
                completedYesterday: "कल पूरा किया",
                backToCourses: "पाठ्यक्रमों पर वापस जाएं",
                grade8: "कक्षा 8",
                lessons: "पाठ",
                of: "का",
                minutes: "मिनट",
                video: "वीडियो",
                interactive: "इंटरैक्टिव",
                quiz: "प्रश्नोत्तरी",
                practice: "अभ्यास",
                algebraQuiz: "बीजगणित प्रश्नोत्तरी",
                solvingEquations: "समीकरण हल करना",
                backToLessons: "पाठों पर वापस जाएं",
                learnLinearEquations: "रैखिक समीकरणों को चरणबद्ध तरीके से हल करना सीखें",
                lessonContent: "पाठ सामग्री",
                linearEquationIntro: "एक रैखिक समीकरण वह समीकरण है जहां चर की उच्चतम शक्ति 1 है। ग्राफ पर ये समीकरण सीधी रेखाएं बनाते हैं।",
                example: "उदाहरण",
                solutionSteps: "समाधान के चरण",
                startPracticeQuiz: "अभ्यास प्रश्नोत्तरी शुरू करें",
                practiceQuiz: "अभ्यास प्रश्नोत्तरी",
                question: "प्रश्न",
                solveEquation: "समीकरण हल करें",
                whatIs: "क्या है",
                in: "में",
                solveFor: "के लिए हल करें",
                submitQuiz: "प्रश्नोत्तरी जमा करें",
                quizResults: "प्रश्नोत्तरी परिणाम",
                yourScore: "आपका स्कोर",
                correct: "सही",
                nextLesson: "अगला पाठ",
                lessonCompleted: "पाठ सफलतापूर्वक पूरा हुआ!",
                myProgress: "मेरी प्रगति",
                overallProgress: "समग्र प्रगति",
                averageScore: "औसत स्कोर",
                offlineContent: "ऑफलाइन सामग्री",
                downloadDescription: "ऑफलाइन पहुंच के लिए सामग्री डाउनलोड करें",
                mathematicsVideos: "गणित वीडियो",
                scienceTextbooks: "विज्ञान पाठ्यपुस्तकें",
                digitalLiteracyModule: "डिजिटल साक्षरता मॉड्यूल",
                download: "डाउनलोड",
                downloaded: "डाउनलोड किया गया",
                downloadStarted: "डाउनलोड शुरू हो गया...",
                downloadCompleted: "डाउनलोड पूरा हो गया!",
                digitalLiteracyTraining: "डिजिटल साक्षरता प्रशिक्षण",
                digitalLiteracyDescription: "डिजिटल युग के लिए आवश्यक कंप्यूटर और इंटरनेट कौशल",
                basicComputer: "बुनियादी कंप्यूटर",
                basicComputerDesc: "कंप्यूटर की बुनियादी बातें सीखें",
                internetBasics: "इंटरनेट की बुनियादी बातें",
                internetBasicsDesc: "इंटरनेट को समझना",
                onlineSafety: "ऑनलाइन सुरक्षा",
                onlineSafetyDesc: "ऑनलाइन सुरक्षित रहें",
                moduleOpening: "मॉड्यूल खोला जा रहा है...",
                overview: "अवलोकन",
                students: "छात्र",
                assignments: "असाइनमेंट",
                totalStudents: "कुल छात्र",
                activeCourses: "सक्रिय पाठ्यक्रम",
                lessonsCompleted: "पूरे किए गए पाठ",
                studentProgress: "छात्र प्रगति",
                analytics: "विश्लेषण",
                userManagement: "उपयोगकर्ता प्रबंधन",
                courseManagement: "पाठ्यक्रम प्रबंधन",
                settings: "सेटिंग्स",
                teachers: "शिक्षक",
                schools: "स्कूल",
                systemUptime: "सिस्टम अपटाइम",
                usageStatistics: "उपयोग आंकड़े",
                dailyActiveUsers: "दैनिक सक्रिय उपयोगकर्ता",
                averageSessionTime: "औसत सत्र समय",
                languageDistribution: "भाषा वितरण",
                schoolPerformance: "स्कूल प्रदर्शन"
            },
            punjabi: {
                platformTitle: "ਨਾਭਾ ਡਿਜੀਟਲ ਸਿੱਖਿਆ ਮੰਚ",
                platformSubtitle: "ਪਿੰਡੀ ਸਿੱਖਿਆ ਨਵੀਨਤਾ",
                email: "ਈਮੇਲ",
                password: "ਪਾਸਵਰਡ",
                role: "ਭੂਮਿਕਾ",
                student: "ਵਿਦਿਆਰਥੀ",
                teacher: "ਅਧਿਆਪਕ",
                admin: "ਪ੍ਰਸ਼ਾਸਕ",
                login: "ਲਾਗਇਨ",
                logout: "ਲਾਗਆਉਟ",
                demoCredentials: "ਡੈਮੋ ਪ੍ਰਮਾਣ-ਪੱਤਰ",
                loginSuccess: "ਲਾਗਇਨ ਸਫਲ!",
                loginError: "ਗਲਤ ਪ੍ਰਮਾਣ-ਪੱਤਰ",
                logoutSuccess: "ਸਫਲਤਾਪੂਰਵਕ ਲਾਗਆਉਟ",
                courses: "ਕੋਰਸ",
                progress: "ਤਰੱਕੀ",
                downloads: "ਡਾਊਨਲੋਡ",
                digitalLiteracy: "ਡਿਜੀਟਲ ਸਾਖਰਤਾ",
                mathematics: "ਗਣਿਤ",
                science: "ਵਿਗਿਆਨ",
                mathDescription: "ਬੁਨਿਆਦੀ ਗਣਿਤ ਸੰਕਲਪ ਸਿੱਖੋ",
                scienceDescription: "ਪ੍ਰਯੋਗਾਂ ਰਾਹੀਂ ਵਿਗਿਆਨ ਦੀ ਖੋਜ ਕਰੋ",
                digitalDescription: "ਡਿਜੀਟਲ ਹੁਨਰਾਂ ਵਿੱਚ ਮਾਹਰ ਬਣੋ",
                completed: "ਪੂਰਾ ਹੋਇਆ",
                inProgress: "ਜਾਰੀ ਹੈ",
                notStarted: "ਸ਼ੁਰੂ ਨਹੀਂ ਹੋਇਆ",
                recentActivity: "ਹਾਲ ਦੀ ਗਤੀਵਿਧੀ",
                introToAlgebra: "ਬੀਜਗਣਿਤ ਦਾ ਪਰਿਚਯ",
                linearEquations: "ਰੇਖਿਕ ਸਮੀਕਰਣ",
                completedYesterday: "ਕੱਲ੍ਹ ਪੂਰਾ ਕੀਤਾ",
                backToCourses: "ਕੋਰਸਾਂ ਤੇ ਵਾਪਸ ਜਾਓ",
                grade8: "ਕਲਾਸ 8",
                lessons: "ਪਾਠ",
                of: "ਦੇ",
                minutes: "ਮਿੰਟ",
                video: "ਵੀਡੀਓ",
                interactive: "ਇੰਟਰਐਕਟਿਵ",
                quiz: "ਪ੍ਰਸ਼ਨੋਤਰੀ",
                practice: "ਅਭਿਆਸ",
                algebraQuiz: "ਬੀਜਗਣਿਤ ਪ੍ਰਸ਼ਨੋਤਰੀ",
                solvingEquations: "ਸਮੀਕਰਣ ਹੱਲ ਕਰਨਾ",
                backToLessons: "ਪਾਠਾਂ ਤੇ ਵਾਪਸ ਜਾਓ",
                learnLinearEquations: "ਰੇਖਿਕ ਸਮੀਕਰਣਾਂ ਨੂੰ ਕਦਮ-ਦਰ-ਕਦਮ ਹੱਲ ਕਰਨਾ ਸਿੱਖੋ",
                lessonContent: "ਪਾਠ ਸਮਗਰੀ",
                linearEquationIntro: "ਰੇਖਿਕ ਸਮੀਕਰਣ ਉਹ ਸਮੀਕਰਣ ਹੈ ਜਿੱਥੇ ਵੇਰੀਏਬਲ ਦੀ ਸਭ ਤੋਂ ਉੱਚੀ ਸ਼ਕਤੀ 1 ਹੈ। ਗ੍ਰਾਫ ਤੇ ਇਹ ਸਮੀਕਰਣ ਸਿੱਧੀਆਂ ਲਾਈਨਾਂ ਬਣਾਉਂਦੇ ਹਨ।",
                example: "ਉਦਾਹਰਣ",
                solutionSteps: "ਹੱਲ ਦੇ ਕਦਮ",
                startPracticeQuiz: "ਅਭਿਆਸ ਪ੍ਰਸ਼ਨੋਤਰੀ ਸ਼ੁਰੂ ਕਰੋ",
                practiceQuiz: "ਅਭਿਆਸ ਪ੍ਰਸ਼ਨੋਤਰੀ",
                question: "ਪ੍ਰਸ਼ਨ",
                solveEquation: "ਸਮੀਕਰਣ ਹੱਲ ਕਰੋ",
                whatIs: "ਕੀ ਹੈ",
                in: "ਵਿੱਚ",
                solveFor: "ਲਈ ਹੱਲ ਕਰੋ",
                submitQuiz: "ਪ੍ਰਸ਼ਨੋਤਰੀ ਜਮ੍ਹਾਂ ਕਰੋ",
                quizResults: "ਪ੍ਰਸ਼ਨੋਤਰੀ ਨਤੀਜੇ",
                yourScore: "ਤੁਹਾਡਾ ਸਕੋਰ",
                correct: "ਸਹੀ",
                nextLesson: "ਅਗਲਾ ਪਾਠ",
                lessonCompleted: "ਪਾਠ ਸਫਲਤਾਪੂਰਵਕ ਪੂਰਾ ਹੋਇਆ!",
                myProgress: "ਮੇਰੀ ਤਰੱਕੀ",
                overallProgress: "ਸਮੁੱਚੀ ਤਰੱਕੀ",
                averageScore: "ਔਸਤ ਸਕੋਰ",
                offlineContent: "ਆਫਲਾਈਨ ਸਮਗਰੀ",
                downloadDescription: "ਆਫਲਾਈਨ ਪਹੁੰਚ ਲਈ ਸਮਗਰੀ ਡਾਊਨਲੋਡ ਕਰੋ",
                mathematicsVideos: "ਗਣਿਤ ਵੀਡੀਓ",
                scienceTextbooks: "ਵਿਗਿਆਨ ਪਾਠ-ਪੁਸਤਕਾਂ",
                digitalLiteracyModule: "ਡਿਜੀਟਲ ਸਾਖਰਤਾ ਮਾਡਿਊਲ",
                download: "ਡਾਊਨਲੋਡ",
                downloaded: "ਡਾਊਨਲੋਡ ਕੀਤਾ ਗਿਆ",
                downloadStarted: "ਡਾਊਨਲੋਡ ਸ਼ੁਰੂ ਹੋ ਗਿਆ...",
                downloadCompleted: "ਡਾਊਨਲੋਡ ਪੂਰਾ ਹੋ ਗਿਆ!",
                digitalLiteracyTraining: "ਡਿਜੀਟਲ ਸਾਖਰਤਾ ਸਿਖਲਾਈ",
                digitalLiteracyDescription: "ਡਿਜੀਟਲ ਯੁੱਗ ਲਈ ਜ਼ਰੂਰੀ ਕੰਪਿਊਟਰ ਅਤੇ ਇੰਟਰਨੈੱਟ ਹੁਨਰ",
                basicComputer: "ਬੁਨਿਆਦੀ ਕੰਪਿਊਟਰ",
                basicComputerDesc: "ਕੰਪਿਊਟਰ ਦੀਆਂ ਬੁਨਿਆਦੀ ਗੱਲਾਂ ਸਿੱਖੋ",
                internetBasics: "ਇੰਟਰਨੈੱਟ ਬੁਨਿਆਦੀ ਗੱਲਾਂ",
                internetBasicsDesc: "ਇੰਟਰਨੈੱਟ ਨੂੰ ਸਮਝਣਾ",
                onlineSafety: "ਆਨਲਾਈਨ ਸੁਰੱਖਿਆ",
                onlineSafetyDesc: "ਆਨਲਾਈਨ ਸੁਰੱਖਿਤ ਰਹੋ",
                moduleOpening: "ਮਾਡਿਊਲ ਖੋਲਿਆ ਜਾ ਰਿਹਾ ਹੈ...",
                overview: "ਸੰਖੇਪ",
                students: "ਵਿਦਿਆਰਥੀ",
                assignments: "ਅਸਾਈਨਮੈਂਟ",
                totalStudents: "ਕੁੱਲ ਵਿਦਿਆਰਥੀ",
                activeCourses: "ਸਰਗਰਮ ਕੋਰਸ",
                lessonsCompleted: "ਪੂਰੇ ਕੀਤੇ ਪਾਠ",
                studentProgress: "ਵਿਦਿਆਰਥੀ ਤਰੱਕੀ",
                analytics: "ਵਿਸ਼ਲੇਸ਼ਣ",
                userManagement: "ਉਪਭੋਗਤਾ ਪ੍ਰਬੰਧਨ",
                courseManagement: "ਕੋਰਸ ਪ੍ਰਬੰਧਨ",
                settings: "ਸੈਟਿੰਗਾਂ",
                teachers: "ਅਧਿਆਪਕ",
                schools: "ਸਕੂਲ",
                systemUptime: "ਸਿਸਟਮ ਅਪਟਾਈਮ",
                usageStatistics: "ਵਰਤੋਂ ਅੰਕੜੇ",
                dailyActiveUsers: "ਰੋਜ਼ਾਨਾ ਸਰਗਰਮ ਉਪਭੋਗਤਾ",
                averageSessionTime: "ਔਸਤ ਸੈਸ਼ਨ ਸਮਾਂ",
                languageDistribution: "ਭਾਸ਼ਾ ਵੰਡ",
                schoolPerformance: "ਸਕੂਲ ਪ੍ਰਦਰਸ਼ਨ"
            }
        };
    }

    get(key, language, params = {}) {
        const langTranslations = this.translations[language] || this.translations.english;
        let translation = langTranslations[key] || this.translations.english[key] || key;
        
        // Replace parameters
        Object.keys(params).forEach(param => {
            translation = translation.replace(`{${param}}`, params[param]);
        });
        
        return translation;
    }
}

// Analytics Class
class Analytics {
    constructor() {
        this.events = [];
    }

    track(event, data = {}) {
        this.events.push({
            event,
            data,
            timestamp: Date.now(),
            userId: app?.currentUser?.id || 'anonymous'
        });
        
        // In a real app, send to analytics service
        console.log('Analytics:', event, data);
    }

    getEvents() {
        return this.events;
    }
}

// Enhanced Gamification System
class Gamification {
    constructor() {
        this.achievements = [];
        this.points = 0;
        this.streak = 0;
    }

    checkAchievements(action, data) {
        // Achievement logic here
        if (action === 'lesson_completed' && data.score >= 90) {
            this.unlockAchievement('perfect_score');
        }
    }

    unlockAchievement(id) {
        // Unlock achievement logic
        console.log('Achievement unlocked:', id);
    }
}

// Enhanced Video Player
class VideoPlayer {
    constructor() {
        this.currentVideo = null;
        this.progress = 0;
    }

    play(videoUrl) {
        // Video player logic
        console.log('Playing video:', videoUrl);
    }

    pause() {
        // Pause logic
    }

    seek(time) {
        // Seek logic
    }
}

// Enhanced Progress Tracker
class ProgressTracker {
    constructor() {
        this.sessions = [];
        this.dailyGoals = {};
    }

    trackSession(lessonId, timeSpent, score) {
        this.sessions.push({
            lessonId,
            timeSpent,
            score,
            timestamp: Date.now()
        });
    }

    getDailyProgress() {
        const today = new Date().toDateString();
        return this.sessions.filter(s => 
            new Date(s.timestamp).toDateString() === today
        );
    }
}

// Enhanced Notification System
class NotificationSystem {
    constructor() {
        this.notifications = [];
    }

    show(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type} fade-in`;
        notification.innerHTML = `
            <i class="fas fa-${this.getIcon(type)}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }

    getIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
}

// Initialize the application
const app = new DigitalLearningPlatform();

// Service Worker for offline support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
