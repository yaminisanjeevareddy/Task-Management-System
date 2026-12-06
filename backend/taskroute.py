import os
from datetime import datetime
from flask import request, jsonify
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func, or_
from sqlalchemy.engine import URL

db = SQLAlchemy()


def configure_db(app):
    db_url = URL.create(
        drivername="postgresql+psycopg",
        username=os.getenv("User_name"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", 5432)),
        database=os.getenv("DB_NAME"),
    )
    app.config["SQLALCHEMY_DATABASE_URI"] = db_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    db.init_app(app)


class Task(db.Model):
    __tablename__ = "tasks"

    task_id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, default="")
    status = db.Column(db.String(50), default="Todo")
    priority = db.Column(db.String(50), default="Normal")
    due_date = db.Column(db.Date, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.now)

    def to_dict(self):
        return {
            "task_id": self.task_id,
            "title": self.title,
            "description": self.description,
            "status": self.status,
            "priority": self.priority,
            "due_date": str(self.due_date) if self.due_date else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


def register_task_routes(app):
    # 1. GET ALL TASKS (WITH SEARCH, FILTERS & SORTING)
    @app.route("/tasks", methods=["GET"])
    def get_tasks():
        status = request.args.get("status", "").strip()
        priority = request.args.get("priority", "").strip()
        search = request.args.get("search", "").strip()
        due_date = request.args.get("due_date", "").strip()
        sort_by = request.args.get("sort_by", "created_at").strip()
        order = request.args.get("order", "desc").strip().lower()

        try:
            query = db.select(Task)

            # Filter by status (ignore if frontend sends "all")
            if status and status.lower() != "all":
                query = query.where(func.lower(Task.status) == status.lower())

            # Filter by priority (ignore if frontend sends "all")
            if priority and priority.lower() != "all":
                query = query.where(func.lower(Task.priority) == priority.lower())

            # Filter by exact due_date (YYYY-MM-DD)
            if due_date:
                query = query.where(Task.due_date == due_date)

            # Case-insensitive search across title and description
            if search:
                search_pattern = f"%{search}%"
                query = query.where(
                    or_(
                        Task.title.ilike(search_pattern),
                        Task.description.ilike(search_pattern),
                    )
                )

            # Dynamic sorting
            sort_columns = {
                "created_at": Task.created_at,
                "due_date": Task.due_date,
                "title": Task.title,
                "priority": Task.priority,
                "status": Task.status,
            }
            sort_col = sort_columns.get(sort_by, Task.created_at)
            query = query.order_by(
                sort_col.asc() if order == "asc" else sort_col.desc()
            )

            tasks = db.session.execute(query).scalars().all()
            return jsonify([t.to_dict() for t in tasks]), 200

        except Exception as e:
            print("GET /tasks error:", e)
            return jsonify({"error": str(e)}), 500

    # 2. CREATE A NEW TASK
    @app.route("/tasks", methods=["POST"])
    def create_task():
        data = request.get_json()
        title = data.get("title")
        if not title:
            return jsonify({"error": "Title is required"}), 400

        due_date = data.get("due_date") or None

        try:
            new_task = Task(
                title=title,
                description=data.get("description", ""),
                status=data.get("status", "Todo"),
                priority=data.get("priority", "Normal"),
                due_date=due_date,
                created_at=datetime.now(),
            )
            db.session.add(new_task)
            db.session.commit()

            return jsonify({"message": "Task created", "task_id": new_task.task_id}), 201

        except Exception as e:
            db.session.rollback()
            print("POST /tasks error:", e)
            return jsonify({"error": str(e)}), 500

    # 3. UPDATE TASK
    @app.route("/tasks/<int:task_id>", methods=["PUT"])
    def update_task(task_id):
        data = request.get_json()
        due_date = data.get("due_date") or None

        try:
            task = db.session.get(Task, task_id)
            if not task:
                return jsonify({"error": "Task not found"}), 404

            task.title = data.get("title")
            task.description = data.get("description", "")
            task.status = data.get("status", "Todo")
            task.priority = data.get("priority", "Normal")
            task.due_date = due_date

            db.session.commit()
            return jsonify({"message": "Task updated"}), 200

        except Exception as e:
            db.session.rollback()
            print("PUT /tasks error:", e)
            return jsonify({"error": str(e)}), 500

    # 4. DELETE TASK
    @app.route("/tasks/<int:task_id>", methods=["DELETE"])
    def delete_task(task_id):
        try:
            task = db.session.get(Task, task_id)
            if not task:
                return jsonify({"error": "Task not found"}), 404

            db.session.delete(task)
            db.session.commit()
            return jsonify({"message": "Task deleted"}), 200

        except Exception as e:
            db.session.rollback()
            print("DELETE /tasks error:", e)
            return jsonify({"error": str(e)}), 500
