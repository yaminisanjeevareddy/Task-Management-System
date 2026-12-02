from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    user_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, index=True)  # Indexed for fast user search
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='MEMBER')  # 'ADMIN', 'PROJECT_MANAGER', 'MEMBER'

class Task(db.Model):
    __tablename__ = 'tasks'
    
    task_id = db.Column(db.Integer , primary_key=True)
    title = db.Column(db.String(150) , nullable=False)
    description = db.Column(db.Text)
    category = db.Column(db.String(50) , default='UI Design')
    status = db.Column(db.String(20) , default='TODO')  # 'TODO', 'IN_PROGRESS', 'COMPLETED'
    priority = db.Column(db.String(20) , default='Normal')  # 'Low', 'Normal', 'High'
    progress = db.Column(db.Integer , default=0)  # 0 to 100
    due_date = db.Column(db.Date, nullable=True)
    assignee_ids = db.Column(db.JSON, default=list)  # e.g., [2, 5]
    attachment_urls = db.Column(db.JSON, default=list)  # e.g., ["file1.pdf"]
    comments = db.Column(db.JSON, default=list)  # e.g., [{"user_id": 2, "body": "Done!", "time": "..."}]
    assigned_by = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.now)
