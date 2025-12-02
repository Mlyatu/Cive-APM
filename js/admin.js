// Admin Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    checkAuth();
    
    // Initialize the dashboard
    initDashboard();
    
    // Set up event listeners
    setupEventListeners();
});

// Check if user is authenticated and has admin role
function checkAuth() {
    const session = JSON.parse(localStorage.getItem('session') || '{}');
    
    if (!session.isLoggedIn || session.user.role !== 'admin') {
        window.location.href = 'login.html';
        return false;
    }
    
    return true;
}

// Initialize the dashboard
function initDashboard() {
    // Set admin name
    const session = JSON.parse(localStorage.getItem('session') || '{}');
    document.getElementById('adminName').textContent = session.user.name || 'Admin';
    
    // Set current date
    const now = new Date();
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Load dashboard data
    loadDashboardData();
    
    // Set up navigation
    setupNavigation();
}

// Set up event listeners
function setupEventListeners() {
    // Mobile menu toggle
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            document.getElementById('sidebar').classList.toggle('active');
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

// Load dashboard data
function loadDashboardData() {
    // In a real app, you would fetch this data from an API
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Update dashboard stats
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('activeLessons').textContent = '12'; // Example data
    document.getElementById('totalMentors').textContent = '5'; // Example data
    document.getElementById('totalResources').textContent = '24'; // Example data

    // Add sample activity
    const activities = [
        { date: formatDate(new Date()), activity: 'Login', user: 'Admin', details: 'Logged in to the system' },
        { date: formatDate(new Date(Date.now() - 3600000)), activity: 'User Added', user: 'John Doe', details: 'New user registered' },
        { date: formatDate(new Date(Date.now() - 7200000)), activity: 'Lesson Updated', user: 'Admin', details: 'Updated lesson: Basic Signs' },
    ];

    const activityTable = document.getElementById('activityTable');
    if (activityTable) {
        activityTable.innerHTML = activities.map(activity => `
            <tr>
                <td>${activity.date}</td>
                <td>${activity.activity}</td>
                <td>${activity.user}</td>
                <td>${activity.details}</td>
            </tr>
        `).join('');
    }
}

// Set up navigation
function setupNavigation() {
    const menuItems = document.querySelectorAll('.nav-menu li');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            menuItems.forEach(i => i.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            const section = this.getAttribute('data-section');
            loadSection(section);
        });
    });
}

// Load section content
function loadSection(section) {
    const pageTitle = document.getElementById('pageTitle');
    const dashboardContent = document.getElementById('dashboardContent');
    const dynamicContent = document.getElementById('dynamicContent');
    
    if (!pageTitle || !dashboardContent || !dynamicContent) return;
    
    // Hide dashboard content when loading other sections
    dashboardContent.classList.remove('active');
    
    // Set page title based on section
    const sectionTitles = {
        'dashboard': 'Admin Dashboard',
        'lessons': 'Manage Lessons',
        'practice': 'Practice Materials',
        'dictionary': 'Sign Language Dictionary',
        'timetable': 'Class Timetable',
        'resources': 'Learning Resources',
        'mentors': 'Manage Mentors',
        'wordOfDay': 'Word of the Day',
        'users': 'User Management'
    };
    
    pageTitle.textContent = sectionTitles[section] || 'Admin Panel';
    
    // Load section content
    if (section === 'dashboard') {
        dashboardContent.classList.add('active');
        dynamicContent.innerHTML = '';
    } else {
        loadSectionContent(section, dynamicContent);
    }
    
    // Close mobile menu after selection
    if (window.innerWidth <= 992) {
        document.getElementById('sidebar').classList.remove('active');
    }
}

// Load content for a specific section
function loadSectionContent(section, container) {
    // In a real app, you would fetch this content from the server
    const sectionTitles = {
        'lessons': 'Lessons',
        'practice': 'Practice Materials',
        'dictionary': 'Dictionary Entries',
        'timetable': 'Class Schedule',
        'resources': 'Learning Resources',
        'mentors': 'Mentors',
        'wordOfDay': 'Word of the Day',
        'users': 'Users'
    };
    
    const sectionIcons = {
        'lessons': 'book',
        'practice': 'hands',
        'dictionary': 'book-open',
        'timetable': 'calendar-alt',
        'resources': 'folder-open',
        'mentors': 'users',
        'wordOfDay': 'calendar-day',
        'users': 'user-cog'
    };
    
    const title = sectionTitles[section] || section;
    const icon = sectionIcons[section] || 'cog';
    
    container.innerHTML = `
        <div class="table-responsive">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h2><i class="fas fa-${icon} me-2"></i>${title}</h2>
                <button class="btn btn-primary" id="addNewBtn">
                    <i class="fas fa-plus"></i> Add New
                </button>
            </div>
            
            <div class="search-filter mb-3">
                <div class="row">
                    <div class="col-md-6">
                        <div class="input-group">
                            <input type="text" class="form-control" placeholder="Search ${title.toLowerCase()}...">
                            <button class="btn btn-outline-secondary" type="button">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <select class="form-select">
                            <option>Filter by Status</option>
                            <option>Active</option>
                            <option>Inactive</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <select class="form-select">
                            <option>Sort by Date</option>
                            <option>Newest First</option>
                            <option>Oldest First</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <table class="table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>1</td>
                        <td>Sample ${title.slice(0, -1)} 1</td>
                        <td>This is a sample ${title.toLowerCase().slice(0, -1)}</td>
                        <td><span class="badge bg-success">Active</span></td>
                        <td>
                            <button class="btn btn-sm btn-primary">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                    <tr>
                        <td>2</td>
                        <td>Sample ${title.slice(0, -1)} 2</td>
                        <td>Another sample ${title.toLowerCase().slice(0, -1)}</td>
                        <td><span class="badge bg-warning text-dark">Pending</span></td>
                        <td>
                            <button class="btn btn-sm btn-primary">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
            
            <div class="d-flex justify-content-between align-items-center mt-3">
                <div class="text-muted">Showing 1 to 2 of 2 entries</div>
                <nav>
                    <ul class="pagination mb-0">
                        <li class="page-item disabled">
                            <a class="page-link" href="#" tabindex="-1">Previous</a>
                        </li>
                        <li class="page-item active"><a class="page-link" href="#">1</a></li>
                        <li class="page-item">
                            <a class="page-link" href="#">Next</a>
                        </li>
                    </ul>
                </nav>
            </div>
        </div>
    `;
    
    // Add event listener for the Add New button
    const addNewBtn = document.getElementById('addNewBtn');
    if (addNewBtn) {
        addNewBtn.addEventListener('click', () => showAddModal(section));
    }
}

// Show add new item modal
function showAddModal(section) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add New ${section.charAt(0).toUpperCase() + section.slice(1)}</h3>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close">&times;</button>
            </div>
            <div class="modal-body">
                <form id="addForm">
                    <div class="form-group">
                        <label for="itemName">Name</label>
                        <input type="text" class="form-control" id="itemName" required>
                    </div>
                    <div class="form-group">
                        <label for="itemDescription">Description</label>
                        <textarea class="form-control" id="itemDescription" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="itemStatus">Status</label>
                        <select class="form-control" id="itemStatus" required>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" id="closeModal">Close</button>
                <button type="button" class="btn btn-primary" id="saveItem">Save changes</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Show modal
    setTimeout(() => {
        modal.style.opacity = '1';
        modal.querySelector('.modal-content').style.transform = 'translateY(0)';
    }, 10);
    
    // Close modal when clicking the close button
    const closeBtn = modal.querySelector('#closeModal');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.opacity = '0';
            modal.querySelector('.modal-content').style.transform = 'translateY(-20px)';
            setTimeout(() => {
                document.body.removeChild(modal);
            }, 300);
        });
    }
    
    // Close when clicking outside the modal
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.opacity = '0';
            modal.querySelector('.modal-content').style.transform = 'translateY(-20px)';
            setTimeout(() => {
                document.body.removeChild(modal);
            }, 300);
        }
    });
    
    // Save item
    const saveBtn = modal.querySelector('#saveItem');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            // In a real app, you would save the item to the server here
            alert(`${section.charAt(0).toUpperCase() + section.slice(1)} saved successfully!`);
            
            // Close the modal
            modal.style.opacity = '0';
            modal.querySelector('.modal-content').style.transform = 'translateY(-20px)';
            setTimeout(() => {
                document.body.removeChild(modal);
            }, 300);
            
            // Refresh the section
            const activeSection = document.querySelector('.nav-menu li.active');
            if (activeSection) {
                loadSection(activeSection.getAttribute('data-section'));
            }
        });
    }
}

// Format date for display
function formatDate(date) {
    return new Date(date).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Logout function
function logout() {
    // Clear session
    localStorage.removeItem('session');
    
    // Redirect to login page
    window.location.href = 'login.html';
}

// Export functions for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        checkAuth,
        loadDashboardData,
        setupNavigation,
        loadSection,
        formatDate,
        logout
    };
}
