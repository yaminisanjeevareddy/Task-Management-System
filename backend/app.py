import os
from datetime import timedelta
from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from database.models import db
from authroute import auth_bp

load_dotenv()  # Loads DATABASE_URL and JWT_SECRET_KEY from backend/.env

app = Flask(__name__)
CORS(app)  # Allows your React/Vite frontend to communicate with Flask

# PostgreSQL & JWT Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
    'DATABASE_URL', 'postgresql://postgres:password@localhost:5432/taskflow'
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'super-secret-key-change-me')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=12)

db.init_app(app)
jwt = JWTManager(app)

# Register your Authentication Blueprint
app.register_blueprint(auth_bp)

# When your friend creates backend/taskroute.py later, uncomment these 2 lines:
# from taskroute import task_bp
# app.register_blueprint(task_bp)

with app.app_context():
    db.create_all()  # Automatically creates the 'users' and 'tasks' tables in PostgreSQL

if __name__ == '__main__':
    app.run(debug=True, port=5000)
