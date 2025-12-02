// Check if there are any users in localStorage, if not, create default users
document.addEventListener('DOMContentLoaded', function() {
    initializeDefaultUsers();
    checkExistingSession();
    setupLoginForm();
});

function initializeDefaultUsers() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Create default admin and user if they don't exist
    const defaultUsers = [
        {
            id: 1,
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@apm.org',
            password: 'admin123',
            role: 'admin',
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            firstName: 'Regular',
            lastName: 'User',
            email: 'user@apm.org',
            password: 'user123',
            role: 'user',
            createdAt: new Date().toISOString()
        }
    ];

    // Only add default users if no users exist
    if (users.length === 0) {
        localStorage.setItem('users', JSON.stringify(defaultUsers));
    }
}

function checkExistingSession() {
    const session = JSON.parse(localStorage.getItem('session') || '{}');
    if (session.isLoggedIn) {
        redirectBasedOnRole(session.user.role);
    }
}

function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    resetErrorMessages();
    
    if (!validateForm(email, password)) return;
    
    authenticateUser(email, password, rememberMe);
}

function resetErrorMessages() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.style.display = 'none';
    });
    
    const existingError = document.querySelector('.form-footer .error-message');
    if (existingError) {
        existingError.remove();
    }
}

function validateForm(email, password) {
    let isValid = true;
    
    if (!isValidEmail(email)) {
        document.getElementById('emailError').style.display = 'block';
        isValid = false;
    }
    
    if (password.length < 6) {
        document.getElementById('passwordError').style.display = 'block';
        isValid = false;
    }
    
    return isValid;
}

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

function authenticateUser(email, password, rememberMe) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        createUserSession(user, rememberMe);
        redirectBasedOnRole(user.role);
    } else {
        showLoginError();
    }
}

function createUserSession(user, rememberMe) {
    const session = {
        isLoggedIn: true,
        user: {
            id: user.id,
            name: `${user.firstName} ${user.lastName}`,
            email: user.email,
            role: user.role,
            avatar: user.avatar || null,
            phone: user.phone || ''
        },
        expiresAt: rememberMe ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null
    };
    
    localStorage.setItem('session', JSON.stringify(session));
}

function redirectBasedOnRole(role) {
    if (role === 'admin') {
        window.location.href = 'admin_dashboard.html';
    } else {
        window.location.href = 'user_dashboard.html';
    }
}

function showLoginError() {
    const loginForm = document.getElementById('loginForm');
    const submitButton = loginForm.querySelector('button[type="submit"]');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = 'Invalid email or password';
    errorDiv.style.display = 'block';
    errorDiv.style.marginTop = '15px';
    errorDiv.style.textAlign = 'center';
    
    loginForm.insertBefore(errorDiv, submitButton.nextSibling);
    
    // Remove error message after 3 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 3000);
}
