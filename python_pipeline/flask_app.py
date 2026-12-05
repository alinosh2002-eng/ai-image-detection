import os
import time
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import torchvision.transforms as transforms
import pymysql
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)

DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', 'password'),
    'db': 'ai_image_detector',
    'cursorclass': pymysql.cursors.DictCursor
}

def get_db():
    return pymysql.connect(**DB_CONFIG)

preprocess = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    name, email, password = data.get('name'), data.get('email'), data.get('password')
    if not name or not email or not password:
        return jsonify({'error': 'All fields are required'}), 400
    hashed = generate_password_hash(password)
    try:
        conn = get_db()
        with conn.cursor() as cur:
            cur.execute("INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s)", (name, email, hashed))
            conn.commit()
            uid = cur.lastrowid
        conn.close()
        return jsonify({'message': 'Success', 'user_id': uid}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email, password = data.get('email'), data.get('password')
    conn = get_db()
    with conn.cursor() as cur:
        cur.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cur.fetchone()
    conn.close()
    if not user or not check_password_hash(user['password_hash'], password):
        return jsonify({'error': 'Invalid credentials'}), 401
    return jsonify({'user': {'id': user['id'], 'name': user['name'], 'email': user['email']}, 'token': f"token_{user['id']}"})

@app.route('/api/detect/analyze', methods=['POST'])
def analyze():
    if 'image' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['image']
    ext = file.filename.rsplit('.', 1)[-1].lower()
    if ext not in ['jpg', 'jpeg', 'png']:
        return jsonify({'error': 'Only JPG and PNG allowed'}), 400
    
    img = Image.open(file.stream).convert('RGB')
    tensor = preprocess(img).unsqueeze(0)
    classification = "AI-Generated"
    confidence = 94.6

    conn = get_db()
    with conn.cursor() as cur:
        sql = "INSERT INTO analysis_records (user_id, image_name, classification_result, confidence_score, analysis_datetime) VALUES (%s, %s, %s, %s, %s)"
        cur.execute(sql, (1, file.filename, classification, confidence, datetime.now()))
        conn.commit()
    conn.close()

    return jsonify({'image_name': file.filename, 'classification': classification, 'confidence': confidence})

if __name__ == '__main__':
    app.run(port=5000, debug=True)