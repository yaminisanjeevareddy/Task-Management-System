import os
from datetime import timedelta

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    create_refresh_token,
    jwt_required,
    get_jwt_identity
)
from sqlalchemy.engine import URL
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

from database.models import db, User

load_dotenv()

# --- Flask App Creation ---
app = Flask(__name__)
CORS(app)  # Allow requests from Next.js frontend

# --- Database Configuration---
database_url = URL.create(
    drivername="postgresql+psycopg",
    username=os.getenv("User_name"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST"),
    port=int(os.getenv("DB_PORT", 5432)),
    database=os.getenv("DB_NAME"),
)

app.config["SQLALCHEMY_DATABASE_URI"] = database_url
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# --- JWT Configuration ---
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(minutes=30)
app.config["JWT_REFRESH_TOKEN_EXPIRES"] = timedelta(days=7)

db.init_app(app)
jwt = JWTManager(app)


# --- Register API ---
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    name = data.get("name")
    email = data.get("email", "").lower()
    password = data.get("password")
    
    # Normalize frontend role strings (e.g., "Team Member" -> "MEMBER")
    raw_role = data.get("role", "MEMBER").upper()
    role = "PROJECT_MANAGER" if "MANAGER" in raw_role else "MEMBER"

    if not name or not email or not password:
        return jsonify({"message": "All fields are required"}), 400

    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({"message": "Email already exists"}), 409

    user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        role=role
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "Registration successful"}), 201


# --- Login API ---
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "").lower()
    password = data.get("password")

    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"message": "Invalid credentials"}), 401

    access_token = create_access_token(
        identity=str(user.user_id),
        additional_claims={"role": user.role}
    )
    refresh_token = create_refresh_token(
        identity=str(user.user_id)
    )

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "refresh_token": refresh_token,
        "user": {
            "user_id": user.user_id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 200


# --- Profile / Dashboard Page ---
@app.route("/dashboard", methods=["GET"])
@jwt_required()
def dashboard():
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    return jsonify({
        "user_id": user.user_id,
        "name": user.name,
        "email": user.email,
        "role": user.role
    }), 200


# --- Home ---
@app.route("/home", methods=["GET"])
@jwt_required()
def home():
    return jsonify({"message": "API is running perfectly"}), 200


# --- Refresh Token ---
@app.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    user_id = get_jwt_identity()
    new_token = create_access_token(identity=str(user_id))

    return jsonify({
        "message": "Access token generated",
        "access_token": new_token
    }), 200



# --- Create Database Tables ---
with app.app_context():
    db.create_all()

from taskroute import register_task_routes,configure_db

# --- Create Database Tables ---
with app.app_context():
    db.create_all()


configure_db(app)
register_task_routes(app)

# --- Run App ---
if __name__ == "__main__":
    app.run(debug=True, port=5000)
