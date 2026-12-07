
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = 'users'

    user_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='MEMBER')


class Task(db.Model):
    __tablename__ = 'tasks'

    task_id = db.Column(db.Integer, primary_key=True)

    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text)

    category = db.Column(db.String(50), default='UI Design')

    status = db.Column(db.String(20), default='PENDING')
    # PENDING, IN_PROGRESS, TESTING, COMPLETED

    priority = db.Column(db.String(20), default='MEDIUM')
    # LOW, MEDIUM, HIGH

    progress = db.Column(db.Integer, default=0)

    due_date = db.Column(db.Date, nullable=True)

    # One task belongs to one team member
    assigned_to = db.Column(
        db.Integer,
        db.ForeignKey('users.user_id'),
        nullable=False
    )

    # Project Manager who created the task
    assigned_by = db.Column(
        db.Integer,
        db.ForeignKey('users.user_id'),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.now
    )

    updated_at = db.Column(
        db.DateTime,
        default=datetime.now,
        onupdate=datetime.now
    )

    assignee = db.relationship(
        'User',
        foreign_keys=[assigned_to]
    )

    manager = db.relationship(
        'User',
        foreign_keys=[assigned_by]
    )
