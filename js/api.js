const API_BASE_URL = 'http://localhost:5000/api';

// Helper function to make API calls
async function apiRequest(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {}
    };

    if (data) {
        if (data instanceof FormData) {
            options.body = data;
        } else {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const responseData = await response.json();
        
        if (!response.ok) {
            throw new Error(responseData.error || 'Something went wrong');
        }
        
        return responseData;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// User API
export const userApi = {
    // Upload profile picture
    async uploadAvatar(userId, file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('user_id', userId);
        
        return await apiRequest('/upload_avatar', 'POST', formData);
    },
    
    // Update user profile
    async updateProfile(userId, profileData) {
        return await apiRequest('/update_profile', 'POST', {
            user_id: userId,
            ...profileData
        });
    }
};

// Helper function to get current user ID from session
function getCurrentUserId() {
    const session = JSON.parse(localStorage.getItem('session') || '{}');
    return session.user?.id;
}

// Initialize profile functionality
export function initProfile() {
    const avatarInput = document.getElementById('avatarInput');
    const avatarPreview = document.querySelector('.profile-avatar img');
    const editAvatarBtn = document.querySelector('.btn-edit-avatar');
    const profileForm = document.getElementById('profileForm');
    
    // Handle avatar upload
    if (avatarInput && editAvatarBtn) {
        editAvatarBtn.addEventListener('click', () => {
            avatarInput.click();
        });
        
        avatarInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const userId = getCurrentUserId();
            if (!userId) {
                alert('Please log in to update your profile picture');
                return;
            }
            
            try {
                const result = await userApi.uploadAvatar(userId, file);
                if (result.avatar_url) {
                    // Update avatar preview
                    avatarPreview.src = result.avatar_url;
                    
                    // Update avatar in sidebar
                    const sidebarAvatar = document.querySelector('.user-avatar img');
                    if (sidebarAvatar) {
                        sidebarAvatar.src = result.avatar_url;
                    }
                    
                    // Update session
                    const session = JSON.parse(localStorage.getItem('session') || '{}');
                    if (session.user) {
                        session.user.avatar = result.avatar_url;
                        localStorage.setItem('session', JSON.stringify(session));
                    }
                }
            } catch (error) {
                console.error('Error uploading avatar:', error);
                alert('Failed to upload avatar. Please try again.');
            }
        });
    }
    
    // Handle profile form submission
    if (profileForm) {
        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const userId = getCurrentUserId();
            if (!userId) {
                alert('Please log in to update your profile');
                return;
            }
            
            const formData = {
                name: document.getElementById('fullName')?.value || '',
                email: document.getElementById('email')?.value || '',
                phone: document.getElementById('phone')?.value || ''
            };
            
            try {
                await userApi.updateProfile(userId, formData);
                
                // Update session
                const session = JSON.parse(localStorage.getItem('session') || '{}');
                if (session.user) {
                    session.user.name = formData.name;
                    localStorage.setItem('session', JSON.stringify(session));
                    
                    // Update UI
                    const userNameElements = document.querySelectorAll('.user-name, #userName, #profileName');
                    userNameElements.forEach(el => {
                        if (el) el.textContent = formData.name;
                    });
                }
                
                alert('Profile updated successfully!');
            } catch (error) {
                console.error('Error updating profile:', error);
                alert('Failed to update profile. Please try again.');
            }
        });
    }
}
