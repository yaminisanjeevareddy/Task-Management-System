
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from sqlalchemy import or_

from database.models import db, Task, User


def register_task_routes(app):

    def is_manager():
        return get_jwt().get("role") == "PROJECT_MANAGER"

    # GET TEAM MEMBERS
    @app.route("/members", methods=["GET"])
    @jwt_required()
    def get_members():

        if not is_manager():
            return jsonify({"error": "Manager access required"}), 403

        members = User.query.filter_by(role="MEMBER").all()

        return jsonify([
            {
                "user_id": m.user_id,
                "name": m.name,
                "email": m.email
            }
            for m in members
        ]), 200

    # GET TASKS
    @app.route("/tasks", methods=["GET"])
    @jwt_required()
    def get_tasks():

        user_id = int(get_jwt_identity())

        if is_manager():
            query = Task.query.filter_by(assigned_by=user_id)
        else:
            query = Task.query.filter_by(assigned_to=user_id)

        search = request.args.get("search", "").strip()

        if search:
            query = query.join(
                User, Task.assigned_to == User.user_id
            ).filter(
                or_(
                    Task.title.ilike(f"%{search}%"),
                    User.name.ilike(f"%{search}%")
                )
            )

        tasks = query.order_by(Task.created_at.desc()).all()

        return jsonify([
            {
                "task_id": t.task_id,
                "title": t.title,
                "description": t.description,
                "category": t.category,
                "status": t.status,
                "priority": t.priority,
                "progress": t.progress,
                "due_date": str(t.due_date) if t.due_date else None,
                "assigned_to": t.assigned_to,
                "assigned_by": t.assigned_by,
                "member_name": t.assignee.name,
                "member_email": t.assignee.email
            }
            for t in tasks
        ]), 200

    # CREATE TASK
    @app.route("/tasks", methods=["POST"])
    @jwt_required()
    def create_task():

        if not is_manager():
            return jsonify({"error": "Manager access required"}), 403

        data = request.get_json() or {}

        if not data.get("title") or not data.get("assigned_to"):
            return jsonify({
                "error": "Title and team member are required"
            }), 400

        member = db.session.get(User, data["assigned_to"])

        if not member or member.role != "MEMBER":
            return jsonify({"error": "Invalid team member"}), 400

        task = Task(
            title=data["title"],
            description=data.get("description", ""),
            category=data.get("category", "Other"),
            priority=data.get("priority", "MEDIUM"),
            status="PENDING",
            progress=0,
            due_date=data.get("due_date") or None,
            assigned_to=member.user_id,
            assigned_by=int(get_jwt_identity())
        )

        db.session.add(task)
        db.session.commit()

        return jsonify({"message": "Task created"}), 201

    # UPDATE TASK
    @app.route("/tasks/<int:task_id>", methods=["PUT"])
    @jwt_required()
    def update_task(task_id):

        task = db.session.get(Task, task_id)

        if not task:
            return jsonify({"error": "Task not found"}), 404

        user_id = int(get_jwt_identity())
        data = request.get_json() or {}

        if is_manager():
            if task.assigned_by != user_id:
                return jsonify({"error": "Not your task"}), 403

            task.title = data.get("title", task.title)
            task.description = data.get("description", task.description)
            task.category = data.get("category", task.category)
            task.priority = data.get("priority", task.priority)
            task.due_date = data.get("due_date") or None

        else:
            if task.assigned_to != user_id:
                return jsonify({"error": "Not your task"}), 403

            if "status" in data:
                allowed = [
                    "PENDING", "IN_PROGRESS", "TESTING", "COMPLETED"
                ]
                if data["status"] not in allowed:
                    return jsonify({"error": "Invalid status"}), 400
                task.status = data["status"]

            if "progress" in data:
                try:
                    progress = int(data["progress"])
                except (ValueError, TypeError):
                    return jsonify({"error": "Invalid progress"}), 400

                if not 0 <= progress <= 100:
                    return jsonify({"error": "Progress must be 0-100"}), 400

                task.progress = progress

        db.session.commit()

        return jsonify({"message": "Task updated"}), 200

    # DELETE TASK
    @app.route("/tasks/<int:task_id>", methods=["DELETE"])
    @jwt_required()
    def delete_task(task_id):

        if not is_manager():
            return jsonify({"error": "Manager access required"}), 403

        task = db.session.get(Task, task_id)

        if not task:
            return jsonify({"error": "Task not found"}), 404

        if task.assigned_by != int(get_jwt_identity()):
            return jsonify({"error": "Not your task"}), 403

        db.session.delete(task)
        db.session.commit()

        return jsonify({"message": "Task deleted"}), 200
