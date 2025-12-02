import os
from flask import Flask, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
import json
from datetime import datetime

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'static/uploads'
app.config['MAX_CONTENT_LENGTH'] = 2 * 1024 * 1024  # 2MB max file size
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'gif'}

# Ensure upload folder exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# User data file path
USERS_FILE = 'users.json'

def load_users():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

@app.route('/api/upload_avatar', methods=['POST'])
def upload_avatar():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    user_id = request.form.get('user_id')
    
    if not user_id:
        return jsonify({'error': 'User ID is required'}), 400
        
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    if file and allowed_file(file.filename):
        filename = f"avatar_{user_id}_{int(datetime.now().timestamp())}.{file.filename.rsplit('.', 1)[1].lower()}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Update user's avatar in the database
        users = load_users()
        if user_id in users:
            # Delete old avatar if exists
            old_avatar = users[user_id].get('avatar')
            if old_avatar and os.path.exists(os.path.join(app.config['UPLOAD_FOLDER'], old_avatar)):
                try:
                    os.remove(os.path.join(app.config['UPLOAD_FOLDER'], old_avatar))
                except:
                    pass
            
            users[user_id]['avatar'] = filename
            save_users(users)
            
            return jsonify({
                'success': True,
                'avatar_url': f"/static/uploads/{filename}"
            })
        
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify({'error': 'Invalid file type'}), 400

@app.route('/api/update_profile', methods=['POST'])
def update_profile():
    data = request.get_json()
    user_id = data.get('user_id')
    
    if not user_id:
        return jsonify({'error': 'User ID is required'}), 400
    
    users = load_users()
    if user_id not in users:
        return jsonify({'error': 'User not found'}), 404
    
    # Update user data
    user = users[user_id]
    user.update({
        'name': data.get('name', user.get('name', '')),
        'email': data.get('email', user.get('email', '')),
        'phone': data.get('phone', user.get('phone', ''))
    })
    
    save_users(users)
    return jsonify({'success': True, 'user': user})

@app.route('/static/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
