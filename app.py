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

# search car models - eg Honda City 2015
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

# list all car models
@app.route("/api/oem", methods=["GET"])
def oem_list():
    db = get_db()
    rows = db.execute("SELECT * FROM car_models").fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

# list all cars with optional filters
@app.route("/api/inventory", methods=["GET"])
def inventory_list():
    max_price = request.args.get("max_price", type=float)
    color = request.args.get("color", "")
    min_mileage = request.args.get("min_mileage", type=float)

    query = """
        SELECT mi.*, cm.manufacturer, cm.model_name, cm.year as model_year,
               cm.mileage_kmpl, cm.power_bhp, u.name as dealer_name
        FROM marketplace_inventory mi
        JOIN car_models cm ON mi.car_model_id = cm.id
        JOIN users u ON mi.dealer_id = u.id
        WHERE 1=1
    """
    params = []

    if max_price:
        query += " AND mi.price <= ?"
        params.append(max_price)
    if color:
        query += " AND LOWER(mi.color) = ?"
        params.append(color.lower())
    if min_mileage:
        query += " AND cm.mileage_kmpl >= ?"
        params.append(min_mileage)

    db = get_db()
    rows = db.execute(query, params).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

# get single car detail
@app.route("/api/inventory/<int:car_id>", methods=["GET"])
def inventory_detail(car_id):
    db = get_db()
    row = db.execute("""
        SELECT mi.*, cm.manufacturer, cm.model_name, cm.year as model_year,
               cm.list_price as original_price, cm.available_colors,
               cm.mileage_kmpl, cm.power_bhp, cm.max_speed_kmph,
               u.name as dealer_name
        FROM marketplace_inventory mi
        JOIN car_models cm ON mi.car_model_id = cm.id
        JOIN users u ON mi.dealer_id = u.id
        WHERE mi.id=?
    """, (car_id,)).fetchone()
    db.close()

    if not row:
        return jsonify({"error": "Car not found"}), 404
    return jsonify(dict(row))

# add new car listing
@app.route("/api/inventory", methods=["POST"])
def inventory_add():
    data = request.json
    if not data.get("dealer_id") or not data.get("title") or not data.get("price"):
        return jsonify({"error": "dealer_id, title and price are required"}), 400

    db = get_db()
    cur = db.execute("""
        INSERT INTO marketplace_inventory
        (dealer_id, car_model_id, title, description, image_url, price,
         kms_driven, color, major_scratches, original_paint,
         accidents_reported, previous_buyers, registration_place)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data["dealer_id"], data.get("car_model_id", 1),
        data["title"], data.get("description", ""),
        data.get("image_url", ""), data["price"],
        data.get("kms_driven", 0), data.get("color", ""),
        data.get("major_scratches", 0), data.get("original_paint", "Yes"),
        data.get("accidents_reported", 0), data.get("previous_buyers", 1),
        data.get("registration_place", "")
    ))
    db.commit()
    new_id = cur.lastrowid
    db.close()
    return jsonify({"id": new_id, "message": "Car added"}), 201

# edit a listing
@app.route("/api/inventory/<int:car_id>", methods=["PUT"])
def inventory_update(car_id):
    data = request.json
    db = get_db()

    car = db.execute("SELECT * FROM marketplace_inventory WHERE id=?", (car_id,)).fetchone()
    if not car:
        db.close()
        return jsonify({"error": "Not found"}), 404

    allowed = ["title", "description", "image_url", "price", "kms_driven",
               "color", "major_scratches", "original_paint",
               "accidents_reported", "previous_buyers", "registration_place"]

    updates = []
    params = []
    for field in allowed:
        if field in data:
            updates.append(f"{field}=?")
            params.append(data[field])

    if not updates:
        db.close()
        return jsonify({"error": "Nothing to update"}), 400

    params.append(car_id)
    db.execute(f"UPDATE marketplace_inventory SET {', '.join(updates)} WHERE id=?", params)
    db.commit()
    db.close()
    return jsonify({"message": "Updated"})

# delete a listing
@app.route("/api/inventory/<int:car_id>", methods=["DELETE"])
def inventory_delete(car_id):
    db = get_db()
    result = db.execute("DELETE FROM marketplace_inventory WHERE id=?", (car_id,))
    db.commit()
    db.close()

    if result.rowcount == 0:
        return jsonify({"error": "Not found"}), 404
    return jsonify({"message": "Deleted"})


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)