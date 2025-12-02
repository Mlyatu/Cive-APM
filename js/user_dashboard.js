// user_dashboard.js

// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the dashboard
    initDashboard();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load initial data
    loadDashboardData();
    
    // Check authentication
    checkAuth();
});

// Check if user is authenticated
function checkAuth() {
    const session = JSON.parse(localStorage.getItem('session') || '{}');
    
    if (!session.isLoggedIn) {
        // Redirect to login page if not authenticated
        window.location.href = 'login.html';
        return false;
    }
    
    return true;
}

// Initialize the dashboard
function initDashboard() {
    // Set logo for all pages
    updateLogo();
    
    // Set user information
    updateUserInfo();
    
    // Set current date
    updateCurrentDate();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Handle initial page load
    handleInitialLoad();
    
    // Set active menu item based on URL hash
    setActiveMenuItem();
}

// Update logo for all pages
function updateLogo() {
    const logoImages = document.querySelectorAll('.logo-container img, .logo-box img');
    const logoPath = 'image/Seventh-day Adventist Church - Wikipedia.jpeg';
    
    logoImages.forEach(logo => {
        logo.src = logoPath;
        logo.alt = 'Sign Language Learning Logo';
    });
}

// Handle initial page load and back/forward navigation
function handleInitialLoad() {
    // Always load the dashboard on initial page load
    if (!window.location.hash || window.location.hash === '') {
        window.location.hash = '#dashboard';
    }
    
    // Load the section based on the hash
    const section = window.location.hash;
    if (section === '#dashboard') {
        loadDashboardData();
    } else {
        loadSection(section);
    }
    
    // Set up popstate event listener for back/forward navigation
    window.addEventListener('popstate', function() {
        const section = window.location.hash || '#dashboard';
        if (section === '#dashboard') {
            loadDashboardData();
        } else {
            loadSection(section);
        }
    });
}

// Update user information in the sidebar
function updateUserInfo() {
    const session = JSON.parse(localStorage.getItem('session') || '{}');
    const user = session.user || {};
    
    // Update user name
    const userNameElements = document.querySelectorAll('.user-name, #userName, #profileName');
    userNameElements.forEach(el => {
        if (el) el.textContent = user.name || 'User';
    });
    
    // Update user avatar in sidebar
    const userAvatar = document.querySelector('.user-avatar img');
    if (userAvatar) {
        userAvatar.src = user.avatar ? `/static/uploads/${user.avatar}` : 'assets/default-avatar.png';
        userAvatar.onerror = function() {
            this.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2Yzc2ODAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjAgMjF2LTJhNCA0IDAgMCAwLTQtNEg4YTQgNCAwIDAgMC00IDR2MiI+PC9wYXRoPjxjaXJjbGUgY3g9IjEyIiBjeT0iNyIgcj0iNCI+PC9jaXJjbGU+PC9zdmc+';
            this.style.padding = '10px';
            this.style.backgroundColor = '#f0f0f0';
            this.style.borderRadius = '50%';
        };
    }
    
    // Update profile section if it's open
    if (window.location.hash === '#profile') {
        const profileAvatar = document.querySelector('.profile-avatar img');
        if (profileAvatar) {
            profileAvatar.src = user.avatar ? `/static/uploads/${user.avatar}` : 'assets/default-avatar.png';
        }
    }
}

// Update current date in the header
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    
    const dateString = now.toLocaleDateString('en-US', options);
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        dateElement.textContent = dateString;
    }
}

// Initialize mobile menu toggle
function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
}

// Set active menu item based on URL hash
function setActiveMenuItem() {
    const currentHash = window.location.hash || '#dashboard';
    const menuItems = document.querySelectorAll('.nav-menu a');
    
    menuItems.forEach(item => {
        const itemHash = item.getAttribute('href');
        if (itemHash === currentHash) {
            item.classList.add('active');
            
            // Update page title
            const pageTitle = document.querySelector('.page-title');
            if (pageTitle && item.textContent) {
                pageTitle.textContent = item.textContent.trim();
            }
        } else {
            item.classList.remove('active');
        }
    });
}

// Set up event listeners
function setupEventListeners() {
    // Navigation menu clicks
    const navLinks = document.querySelectorAll('.nav-menu a:not(.logout-btn)');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href');
            
            // Update URL hash
            window.location.hash = target;
            
            // Update active state
            navLinks.forEach(item => item.classList.remove('active'));
            this.classList.add('active');
            
            // Update page title
            const pageTitle = document.querySelector('.page-title');
            if (pageTitle) {
                pageTitle.textContent = this.textContent.trim();
            }
            
            // Load content for the selected section
            loadSection(target);
            
            // Close mobile menu if open
            const sidebar = document.querySelector('.sidebar');
            if (sidebar && window.innerWidth <= 992) {
                sidebar.classList.remove('active');
            }
            
            // Store the last visited section in session storage
            sessionStorage.setItem('lastVisitedSection', target);
        });
    });
    
    // Handle back/forward navigation
    window.addEventListener('popstate', function() {
        const section = window.location.hash || '#dashboard';
        const navLink = document.querySelector(`.nav-menu a[href="${section}"]`);
        
        if (navLink) {
            // Update active state
            document.querySelectorAll('.nav-menu a').forEach(item => item.classList.remove('active'));
            navLink.classList.add('active');
            
            // Update page title
            const pageTitle = document.querySelector('.page-title');
            if (pageTitle) {
                pageTitle.textContent = navLink.textContent.trim();
            }
            
            // Load the section
            loadSection(section);
        }
    });
    
    // Logout button
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
    
    // Handle browser back/forward buttons
    window.addEventListener('popstate', function() {
        setActiveMenuItem();
    });
}

// Load dashboard data
function loadDashboardData() {
    // Ensure the dashboard content structure exists
    const contentContainer = document.getElementById('mainContent');
    if (!contentContainer) return;
    
    // Set the dashboard content structure if it doesn't exist
    if (!contentContainer.querySelector('.stats-grid')) {
        contentContainer.innerHTML = `
            <div class="stats-grid" id="statsContainer"></div>
            <div class="dashboard-content">
                <div class="dashboard-row">
                    <div class="dashboard-col-8">
                        <div class="dashboard-section">
                            <div class="section-header">
                                <h2 class="section-title">Recent Activity</h2>
                                <a href="#" class="view-all">View All <i data-feather="arrow-right" width="14" height="14"></i></a>
                            </div>
                            <ul class="activity-list"></ul>
                        </div>
                    </div>
                    <div class="dashboard-col-4">
                        <div class="dashboard-section">
                            <div class="section-header">
                                <h2 class="section-title">Upcoming Events</h2>
                                <a href="#" class="view-all">View All</a>
                            </div>
                            <div class="events-grid"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // In a real app, you would fetch this data from an API
    const stats = {
        totalLessons: 12,
        completedLessons: 8,
        activeCourses: 4,
        streakDays: 5
    };
    
    const recentActivities = [
        {
            id: 1,
            title: 'Completed Lesson: Basic Greetings',
            description: 'You have successfully completed the Basic Greetings lesson',
            time: '2 hours ago',
            icon: 'check-circle'
        },
        {
            id: 2,
            title: 'New Lesson Available',
            description: 'A new lesson on Family Members is now available',
            time: '1 day ago',
            icon: 'bell'
        },
        {
            id: 3,
            title: 'Practice Reminder',
            description: 'Remember to practice your daily lessons',
            time: '2 days ago',
            icon: 'clock'
        }
    ];
    
    const upcomingEvents = [
        {
            id: 1,
            title: 'Live Q&A Session',
            description: 'Join our live Q&A session with sign language experts',
            date: '15',
            month: 'Dec',
            time: '14:00 - 15:00',
            location: 'Online'
        },
        {
            id: 2,
            title: 'Beginner Workshop',
            description: 'Introduction to Sign Language for beginners',
            date: '18',
            month: 'Dec',
            time: '10:00 - 12:00',
            location: 'Main Hall'
        }
    ];
    
    // Update stats
    updateStats(stats);
    
    // Update recent activities
    updateRecentActivities(recentActivities);
    
    // Update upcoming events
    updateUpcomingEvents(upcomingEvents);
    
    // Initialize Feather Icons
    if (window.feather) {
        feather.replace();
    }
}

// Update stats cards
function updateStats(stats) {
    if (!stats) return;
    
    const statsData = [
        { id: 'totalLessons', label: 'Total Lessons', value: stats.totalLessons || 0, icon: 'book', trend: 'up', trendValue: '12%' },
        { id: 'completedLessons', label: 'Completed', value: stats.completedLessons || 0, icon: 'check-circle', trend: 'up', trendValue: '5%' },
        { id: 'activeCourses', label: 'Active Courses', value: stats.activeCourses || 0, icon: 'layers', trend: 'same', trendValue: '0%' },
        { id: 'streakDays', label: 'Day Streak', value: stats.streakDays || 0, icon: 'zap', trend: 'up', trendValue: '2 days' }
    ];
    
    const statsContainer = document.querySelector('.stats-grid');
    if (!statsContainer) return;
    
    statsContainer.innerHTML = statsData.map(stat => `
        <div class="stat-card fade-in">
            <div class="stat-header">
                <div class="stat-info">
                    <h3>${stat.value}</h3>
                    <p>${stat.label}</p>
                    <div class="stat-trend ${stat.trend === 'up' ? 'trend-up' : stat.trend === 'down' ? 'trend-down' : ''}">
                        <span class="trend-icon">${getTrendIcon(stat.trend)}</span>
                        ${stat.trendValue}
                    </div>
                </div>
                <div class="stat-icon icon-${stat.id === 'totalLessons' ? 'blue' : stat.id === 'completedLessons' ? 'green' : stat.id === 'activeCourses' ? 'orange' : 'red'}">
                    <i data-feather="${stat.icon}"></i>
                </div>
            </div>
        </div>
    `).join('');
    
    // Initialize Feather Icons
    if (window.feather) {
        feather.replace();
    }
}

// Get trend icon
function getTrendIcon(trend) {
    switch (trend) {
        case 'up': return '↑';
        case 'down': return '↓';
        default: return '→';
    }
}

// Update recent activities
function updateRecentActivities(activities) {
    const activitiesContainer = document.querySelector('.activity-list');
    if (!activitiesContainer || !activities || activities.length === 0) return;
    
    activitiesContainer.innerHTML = activities.map(activity => `
        <li class="activity-item fade-in">
            <div class="activity-icon">
                <i data-feather="${activity.icon || 'activity'}"></i>
            </div>
            <div class="activity-content">
                <h4 class="activity-title">${activity.title || 'Activity'}</h4>
                <p class="activity-desc">${activity.description || ''}</p>
                <span class="activity-time">
                    <i data-feather="clock" width="14" height="14"></i>
                    ${activity.time || 'Just now'}
                </span>
            </div>
        </li>
    `).join('');
    
    // Initialize Feather Icons
    if (window.feather) {
        feather.replace();
    }
}

// Update upcoming events
function updateUpcomingEvents(events) {
    const eventsContainer = document.querySelector('.events-grid');
    if (!eventsContainer || !events || events.length === 0) return;
    
    eventsContainer.innerHTML = events.map(event => `
        <div class="event-card fade-in">
            <div class="event-header">
                <div class="event-date">${event.date || '15'}</div>
                <div class="event-month">${event.month || 'Dec'}</div>
            </div>
            <div class="event-body">
                <h3 class="event-title">${event.title || 'Event'}</h3>
                <p class="event-desc">${event.description || 'No description available'}</p>
                <div class="event-meta">
                    <span class="event-meta-item">
                        <i data-feather="clock" width="14" height="14"></i>
                        ${event.time || 'N/A'}
                    </span>
                    <span class="event-meta-item">
                        <i data-feather="map-pin" width="14" height="14"></i>
                        ${event.location || 'Online'}
                    </span>
                </div>
            </div>
            <div class="event-actions">
                <button class="btn btn-primary">Join Event</button>
            </div>
        </div>
    `).join('');
    
    // Initialize Feather Icons
    if (window.feather) {
        feather.replace();
    }
}

// Load section content
function loadSection(section) {
    // If no section specified, default to dashboard
    if (!section) {
        section = '#dashboard';
        window.location.hash = 'dashboard';
    }
    
    const contentContainer = document.getElementById('mainContent');
    if (!contentContainer) return;
    
    // Show loading state
    contentContainer.innerHTML = '<div class="text-center py-5">Loading...</div>';
    
    // Update URL hash without triggering a page reload
    if (window.location.hash !== section) {
        history.pushState(null, null, section);
    }
    
    // Load content based on the section
    let content = '';
    
    switch(section) {
        case '#dashboard':
            loadDashboardData();
            return; // Return early since loadDashboardData will update the UI
            
        case '#lessons':
            content = `
                <div class="dashboard-section">
                    <div class="section-header">
                        <h2 class="section-title">My Lessons</h2>
                        <a href="#" class="view-all">View All <i data-feather="arrow-right" width="14" height="14"></i></a>
                    </div>
                    <div class="lessons-grid">
                        <div class="lesson-card">
                            <div class="lesson-icon">
                                <i data-feather="book-open"></i>
                            </div>
                            <h3>Basic Greetings</h3>
                            <p>Learn common greetings in sign language</p>
                            <div class="progress">
                                <div class="progress-bar" style="width: 65%">65%</div>
                            </div>
                            <button class="btn btn-primary">Continue</button>
                        </div>
                        <div class="lesson-card">
                            <div class="lesson-icon">
                                <i data-feather="users"></i>
                            </div>
                            <h3>Family Members</h3>
                            <p>Signs for family relationships</p>
                            <div class="progress">
                                <div class="progress-bar" style="width: 30%">30%</div>
                            </div>
                            <button class="btn btn-primary">Continue</button>
                        </div>
                        <div class="lesson-card">
                            <div class="lesson-icon">
                                <i data-feather="shopping-bag"></i>
                            </div>
                            <h3>Shopping</h3>
                            <p>Essential signs for shopping</p>
                            <div class="progress">
                                <div class="progress-bar" style="width: 10%">10%</div>
                            </div>
                            <button class="btn btn-primary">Start</button>
                        </div>
                    </div>
                </div>
            `;
            break;
            
        case '#practice':
            content = `
                <div class="dashboard-section">
                    <div class="section-header">
                        <h2 class="section-title">Practice</h2>
                        <a href="#" class="view-all">View All <i data-feather="arrow-right" width="14" height="14"></i></a>
                    </div>
                    <div class="practice-options">
                        <div class="practice-card">
                            <i data-feather="repeat" class="practice-icon"></i>
                            <h3>Review Lessons</h3>
                            <p>Practice what you've learned</p>
                            <button class="btn btn-primary">Start Review</button>
                        </div>
                        <div class="practice-card">
                            <i data-feather="award" class="practice-icon"></i>
                            <h3>Take a Quiz</h3>
                            <p>Test your knowledge</p>
                            <button class="btn btn-primary">Start Quiz</button>
                        </div>
                        <div class="practice-card">
                            <i data-feather="video" class="practice-icon"></i>
                            <h3>Watch Videos</h3>
                            <p>Learn from experts</p>
                            <button class="btn btn-primary">Watch Now</button>
                        </div>
                    </div>
                </div>
            `;
            break;
            
        case '#dictionary':
            content = `
                <div class="dashboard-section">
                    <div class="section-header">
                        <h2 class="section-title">Dictionary</h2>
                        <div class="search-box">
                            <input type="text" placeholder="Search signs...">
                            <button><i data-feather="search"></i></button>
                        </div>
                    </div>
                    <div class="dictionary-categories">
                        <button class="category-btn active">All</button>
                        <button class="category-btn">Greetings</button>
                        <button class="category-btn">Family</button>
                        <button class="category-btn">Food</button>
                        <button class="category-btn">Places</button>
                    </div>
                    <div class="dictionary-words">
                        <div class="word-card">
                            <div class="word-video">
                                <i data-feather="play-circle"></i>
                            </div>
                            <h3>Hello</h3>
                            <p>Greeting</p>
                        </div>
                        <div class="word-card">
                            <div class="word-video">
                                <i data-feather="play-circle"></i>
                            </div>
                            <h3>Thank You</h3>
                            <p>Expression</p>
                        </div>
                        <div class="word-card">
                            <div class="word-video">
                                <i data-feather="play-circle"></i>
                            </div>
                            <h3>Help</h3>
                            <p>Action</p>
                        </div>
                    </div>
                </div>
            `;
            break;
            
        case '#timetable':
            content = `
                <div class="dashboard-section">
                    <div class="section-header">
                        <h2 class="section-title">My Schedule</h2>
                        <button class="btn btn-primary"><i data-feather="plus"></i> Add Event</button>
                    </div>
                    <div class="calendar">
                        <div class="calendar-header">
                            <button><i data-feather="chevron-left"></i></button>
                            <h3>December 2025</h3>
                            <button><i data-feather="chevron-right"></i></button>
                        </div>
                        <div class="weekdays">
                            <div>Sun</div>
                            <div>Mon</div>
                            <div>Tue</div>
                            <div>Wed</div>
                            <div>Thu</div>
                            <div>Fri</div>
                            <div>Sat</div>
                        </div>
                        <div class="days">
                            <!-- Calendar days will be populated by JavaScript -->
                            ${Array(42).fill('<div></div>').join('')}
                        </div>
                    </div>
                    <div class="upcoming-events">
                        <h3>Upcoming Events</h3>
                        <div class="event-item">
                            <div class="event-time">10:00 AM</div>
                            <div class="event-details">
                                <h4>Lesson: Basic Greetings</h4>
                                <p>With Instructor John</p>
                            </div>
                        </div>
                        <div class="event-item">
                            <div class="event-time">2:00 PM</div>
                            <div class="event-details">
                                <h4>Practice Session</h4>
                                <p>Group practice</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            break;
            
        case '#resources':
            content = `
                <div class="dashboard-section">
                    <div class="section-header">
                        <h2 class="section-title">Resources</h2>
                        <div class="resource-filters">
                            <select>
                                <option>All Categories</option>
                                <option>Videos</option>
                                <option>Documents</option>
                                <option>Links</option>
                            </select>
                        </div>
                    </div>
                    <div class="resources-grid">
                        <div class="resource-card">
                            <div class="resource-icon">
                                <i data-feather="film"></i>
                            </div>
                            <h3>Basic Signs Video</h3>
                            <p>Learn the basic signs in this comprehensive video tutorial.</p>
                            <button class="btn btn-outline">View</button>
                        </div>
                        <div class="resource-card">
                            <div class="resource-icon">
                                <i data-feather="file-text"></i>
                            </div>
                            <h3>Beginner's Guide</h3>
                            <p>PDF guide to get you started with sign language.</p>
                            <button class="btn btn-outline">Download</button>
                        </div>
                        <div class="resource-card">
                            <div class="resource-icon">
                                <i data-feather="link"></i>
                            </div>
                            <h3>Useful Websites</h3>
                            <p>Collection of helpful sign language learning websites.</p>
                            <button class="btn btn-outline">Visit</button>
                        </div>
                    </div>
                </div>
            `;
            break;
            
        case '#mentors':
            content = `
                <div class="dashboard-section">
                    <div class="section-header">
                        <h2 class="section-title">Mentors</h2>
                        <button class="btn btn-primary"><i data-feather="plus"></i> Find a Mentor</button>
                    </div>
                    <div class="mentors-grid">
                        <div class="mentor-card">
                            <div class="mentor-avatar">
                                <img src="assets/mentor1.jpg" alt="Mentor" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2Yzc2ODAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjAgMjF2LTJhNCA0IDAgMCAwLTQtNEg4YTQgNCAwIDAgMC00IDR2MiI+PC9wYXRoPjxjaXJjbGUgY3g9IjEyIiBjeT0iNyIgcj0iNCI+PC9jaXJjbGU+PC9zdmc+'; this.onerror=null; this.style.padding='10px'; this.style.backgroundColor='#f0f0f0'; this.style.borderRadius='50%';">
                            </div>
                            <h3>John Doe</h3>
                            <p class="mentor-title">Sign Language Expert</p>
                            <div class="mentor-rating">
                                <i data-feather="star" class="filled"></i>
                                <i data-feather="star" class="filled"></i>
                                <i data-feather="star" class="filled"></i>
                                <i data-feather="star" class="filled"></i>
                                <i data-feather="star"></i>
                                <span>4.0</span>
                            </div>
                            <button class="btn btn-outline">Message</button>
                        </div>
                        <div class="mentor-card">
                            <div class="mentor-avatar">
                                <img src="assets/mentor2.jpg" alt="Mentor" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2Yzc2ODAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjAgMjF2LTJhNCA0IDAgMCAwLTQtNEg4YTQgNCAwIDAgMC00IDR2MiI+PC9wYXRoPjxjaXJjbGUgY3g9IjEyIiBjeT0iNyIgcj0iNCI+PC9jaXJjbGU+PC9zdmc+'; this.onerror=null; this.style.padding='10px'; this.style.backgroundColor='#f0f0f0'; this.style.borderRadius='50%';">
                            </div>
                            <h3>Jane Smith</h3>
                            <p class="mentor-title">ASL Instructor</p>
                            <div class="mentor-rating">
                                <i data-feather="star" class="filled"></i>
                                <i data-feather="star" class="filled"></i>
                                <i data-feather="star" class="filled"></i>
                                <i data-feather="star" class="filled"></i>
                                <i data-feather="star" class="filled"></i>
                                <span>5.0</span>
                            </div>
                            <button class="btn btn-outline">Message</button>
                        </div>
                    </div>
                </div>
            `;
            break;
            
        case '#profile':
            const session = JSON.parse(localStorage.getItem('session') || '{}');
            const user = session.user || {};
            const avatarUrl = user.avatar ? `/static/uploads/${user.avatar}` : 'assets/default-avatar.png';
            
            content = `
                <div class="dashboard-section">
                    <div class="profile-header">
                        <div class="profile-avatar">
                            <img src="${avatarUrl}" alt="User" onerror="this.onerror=null; this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2Yzc2ODAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjAgMjF2LTJhNCA0IDAgMCAwLTQtNEg4YTQgNCAwIDAgMC00IDR2MiI+PC9wYXRoPjxjaXJjbGUgY3g9IjEyIiBjeT0iNyIgcj0iNCI+PC9jaXJjbGU+PC9zdmc+'; this.onerror=null; this.style.padding='10px'; this.style.backgroundColor='#f0f0f0'; this.style.borderRadius='50%';">
                            <button type="button" class="btn-edit-avatar" title="Change profile picture">
                                <i data-feather="camera"></i>
                            </button>
                            <input type="file" id="avatarInput" accept="image/*" style="display: none;">
                        </div>
                        <h2 id="profileName">${user.name || 'User'}</h2>
                        <p class="text-muted">${user.role === 'admin' ? 'Administrator' : 'Student'}</p>
                    </div>
                    
                    <div class="profile-section">
                        <h3>Account Information</h3>
                        <form id="profileForm">
                            <div class="form-group">
                                <label>Full Name</label>
                                <input type="text" id="fullName" class="form-control" value="${user.name || ''}" required>
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" id="email" class="form-control" value="${user.email || ''}" required>
                            </div>
                            <div class="form-group">
                                <label>Phone Number</label>
                                <input type="tel" id="phone" class="form-control" value="${user.phone || ''}">
                            </div>
                            <button type="submit" class="btn btn-primary">Save Changes</button>
                        </form>
                    </div>
                    
                    <div class="profile-section">
                        <h3>Change Password</h3>
                        <form id="passwordForm">
                            <div class="form-group">
                                <label>Current Password</label>
                                <input type="password" class="form-control" placeholder="Enter current password">
                            </div>
                            <div class="form-group">
                                <label>New Password</label>
                                <input type="password" class="form-control" placeholder="Enter new password">
                            </div>
                            <div class="form-group">
                                <label>Confirm New Password</label>
                                <input type="password" class="form-control" placeholder="Confirm new password">
                            </div>
                            <button type="submit" class="btn btn-primary">Update Password</button>
                        </form>
                    </div>
                    
                    <div class="profile-actions">
                        <button class="btn btn-outline"><i data-feather="settings"></i> Settings</button>
                        <button class="btn btn-outline"><i data-feather="help-circle"></i> Help & Support</button>
                        <button class="btn btn-danger" id="logoutBtn"><i data-feather="log-out"></i> Logout</button>
                    </div>
                </div>
            `;
            break;
            
        default:
            content = `
                <div class="dashboard-section">
                    <div class="text-center py-5">
                        <h2>Page Not Found</h2>
                        <p>The requested page could not be found.</p>
                        <a href="#dashboard" class="btn btn-primary">Go to Dashboard</a>
                    </div>
                </div>
            `;
    }
    
    // Update the content
    contentContainer.innerHTML = content;
    
    // Initialize Feather Icons
    if (window.feather) {
        feather.replace();
    }
    
    // Set up any event listeners for the loaded content
    initContentElements();
    
    // Update the active state in the navigation
    setActiveMenuItem();
}

// Initialize interactive elements in the loaded content
function initContentElements() {
    // Set up logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
    
        // Import and initialize profile functionality
    const profileScript = document.createElement('script');
    profileScript.src = 'js/api.js';
    profileScript.onload = function() {
        // Initialize profile functionality after the script is loaded
        if (typeof initProfile === 'function') {
            initProfile();
        }
    };
    document.head.appendChild(profileScript);
    
    // Set up password form submission
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // Handle password change
            alert('Password updated successfully!');
        });
    }
}

// Logout function
function logout() {
    // Clear session
    localStorage.removeItem('session');
    
    // Redirect to login page
    window.location.href = 'login.html';
}