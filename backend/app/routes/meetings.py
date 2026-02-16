from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models import Meeting

meetings_bp = Blueprint("meetings", __name__)


@meetings_bp.route("/", methods=["GET"])
@login_required
def list_meetings():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 25, type=int)
    status = request.args.get("status")
    contact_id = request.args.get("contact_id", type=int)

    query = Meeting.query.filter_by(user_id=current_user.id)

    if status:
        query = query.filter_by(status=status)
    if contact_id:
        query = query.filter_by(contact_id=contact_id)

    pagination = query.order_by(Meeting.date.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return jsonify(
        {
            "meetings": [m.to_dict() for m in pagination.items],
            "total": pagination.total,
            "pages": pagination.pages,
            "current_page": page,
        }
    )


@meetings_bp.route("/", methods=["POST"])
@login_required
def create_meeting():
    data = request.get_json()

    meeting = Meeting(
        user_id=current_user.id,
        contact_id=data["contact_id"],
        meeting_type=data.get("meeting_type", "one_on_one"),
        date=datetime.fromisoformat(data["date"]),
        duration_minutes=data.get("duration_minutes"),
        location=data.get("location"),
        notes=data.get("notes"),
        action_items=data.get("action_items"),
        status=data.get("status", "scheduled"),
    )

    db.session.add(meeting)
    db.session.commit()
    return jsonify(meeting.to_dict()), 201


@meetings_bp.route("/<int:meeting_id>", methods=["GET"])
@login_required
def get_meeting(meeting_id):
    meeting = Meeting.query.filter_by(id=meeting_id, user_id=current_user.id).first_or_404()
    return jsonify(meeting.to_dict())


@meetings_bp.route("/<int:meeting_id>", methods=["PUT"])
@login_required
def update_meeting(meeting_id):
    meeting = Meeting.query.filter_by(id=meeting_id, user_id=current_user.id).first_or_404()
    data = request.get_json()

    for field in ["meeting_type", "duration_minutes", "location", "notes", "action_items", "status"]:
        if field in data:
            setattr(meeting, field, data[field])

    if "date" in data:
        meeting.date = datetime.fromisoformat(data["date"])

    db.session.commit()
    return jsonify(meeting.to_dict())


@meetings_bp.route("/<int:meeting_id>", methods=["DELETE"])
@login_required
def delete_meeting(meeting_id):
    meeting = Meeting.query.filter_by(id=meeting_id, user_id=current_user.id).first_or_404()
    db.session.delete(meeting)
    db.session.commit()
    return jsonify({"message": "Meeting deleted"})
