from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from werkzeug.security import generate_password_hash
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'instance', 'users.db')

app = Flask(__name__)


CORS(
    app,
    origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
        "http://localhost:5177"  
    ],
    supports_credentials=True
)


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

ADMIN_CREDENTIALS = {'username': 'admin', 'password': 'admin123'}

@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    data = request.json
    if data.get('username') == ADMIN_CREDENTIALS['username'] and \
       data.get('password') == ADMIN_CREDENTIALS['password']:
        return jsonify({"token": "dummy-admin-token", "admin": {"username": "admin"}})
    return jsonify({"error": "Invalid credentials"}), 401


@app.route('/api/admin/users', methods=['GET'])
def list_users():
    conn = get_db_connection()
    users = conn.execute("SELECT id, username, email, created_at FROM users").fetchall()
    conn.close()
    return jsonify({"users": [dict(u) for u in users]})

@app.route('/api/admin/users', methods=['POST'])
def add_user():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    if not username or not email or not password:
        return jsonify({"error": "All fields required"}), 400
    hashed_password = generate_password_hash(password)
    conn = get_db_connection()
    conn.execute("INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
                 (username, email, hashed_password))
    conn.commit()
    conn.close()
    return jsonify({"message": "User added"}), 201

@app.route('/api/admin/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    conn = get_db_connection()
    conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "User deleted"}), 200

@app.route('/api/admin/detailed-stats', methods=['GET'])
def detailed_stats():
    conn = get_db_connection()
    total_users = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    conn.close()
    stats = {
        "sqlite_users": total_users,
        "sqlalchemy_users": total_users,  
        "total_admins": 1,                
        "recent_sqlite_users": total_users,
        "model_available": False,
        "database_available": True
    }
    return jsonify(stats)

if __name__ == "__main__":
    # Run on port 5001
    app.run(port=5001, debug=True)
