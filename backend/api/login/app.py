from flask import Flask, request, jsonify,flash,redirect
from flask_jwt_extended import JWTManager, create_access_token
from flask_cors import CORS
import psycopg2
from psycopg2.extras import RealDictCursor
from werkzeug.security import check_password_hash,generate_password_hash

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": ["http://localhost:3000", "http://127.0.0.1:3000"]}})


app.config["SECRET_KEY"] = "123456"
app.config["JWT_SECRET_KEY"] = "123456" 
jwt = JWTManager(app)


def my_db():
    return psycopg2.connect(
        host="localhost",
        database="task management",
        password="123456",
        user="postgres"
    )


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    conn = my_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    cur.execute("SELECT * FROM users WHERE email = %s", (email,))
    user = cur.fetchone()
    cur.close()
    conn.close()

    #Check if email exists
    if user is None:
        return jsonify({"error": "Email does not exist! Please register."}), 401

    # Check the submitted password against the stored password hash
    if not check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid password!"}), 401

    #Create JWT token
    access_token = create_access_token(identity=str(user["user_id"]))

    #Return JSON expected by your Next.js LoginPage
    return jsonify({
        "token": access_token,
        "user": {
            "id": user["user_id"],
            "email": user["email"],
            "name": user.get("name", "")
        }
    }), 200


#if user is not registered then register first
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    conn = my_db()
    cur = conn.cursor()
    cur.execute("SELECT email FROM users WHERE email = %s", (email,))
    if cur.fetchone() is not None:
        cur.close()
        conn.close()
        return jsonify({"error": "Email already exists!"}), 409

    hashed_password = generate_password_hash(password)
    cur.execute(
        'INSERT INTO users ("email", "password") VALUES (%s, %s)',
        (email, hashed_password)
    )
    conn.commit()
    cur.close()
    conn.close()

    return jsonify({"msg": "User Created!"}), 201

    


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
