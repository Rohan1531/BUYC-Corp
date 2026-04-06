from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

DB = "buyc.db"

def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    if os.path.exists(DB):
        return
    conn = sqlite3.connect(DB)
    with open("schema.sql") as f:
        conn.executescript(f.read())
    conn.close()

# signup
@app.route("/api/signup", methods=["POST"])
def signup():
    data = request.json
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "dealer")

    if not name or not email or not password:
        return jsonify({"error": "All fields required"}), 400

    db = get_db()
    try:
        db.execute(
            "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
            (name, email, password, role)
        )
        db.commit()
        user = db.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
        return jsonify({"id": user["id"], "name": user["name"], "role": user["role"]}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already exists"}), 409
    finally:
        db.close()

# login
@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    db = get_db()
    user = db.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
    db.close()

    if not user or user["password_hash"] != password:
        return jsonify({"error": "Wrong email or password"}), 401

    return jsonify({"id": user["id"], "name": user["name"], "role": user["role"]})

# total car models count
@app.route("/api/oem/count", methods=["GET"])
def oem_count():
    db = get_db()
    result = db.execute("SELECT COUNT(*) as total FROM car_models").fetchone()
    db.close()
    return jsonify({"total_models": result["total"]})

# search car models
@app.route("/api/oem/search", methods=["GET"])
def oem_search():
    manufacturer = request.args.get("manufacturer", "")
    model = request.args.get("model", "")
    year = request.args.get("year", "")

    query = "SELECT * FROM car_models WHERE 1=1"
    params = []

    if manufacturer:
        query += " AND LOWER(manufacturer) LIKE ?"
        params.append(f"%{manufacturer.lower()}%")
    if model:
        query += " AND LOWER(model_name) LIKE ?"
        params.append(f"%{model.lower()}%")
    if year:
        query += " AND year=?"
        params.append(int(year))

    db = get_db()
    rows = db.execute(query, params).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)