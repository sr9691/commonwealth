from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models import Group

groups_bp = Blueprint("groups", __name__)


@groups_bp.route("/", methods=["GET"])
@login_required
def list_groups():
    groups = Group.query.filter_by(user_id=current_user.id).order_by(Group.name).all()
    return jsonify({"groups": [g.to_dict() for g in groups]})


@groups_bp.route("/", methods=["POST"])
@login_required
def create_group():
    data = request.get_json()

    group = Group(
        user_id=current_user.id,
        name=data["name"],
        description=data.get("description"),
        meeting_cadence=data.get("meeting_cadence"),
        meeting_day=data.get("meeting_day"),
        meeting_time=data.get("meeting_time"),
        location=data.get("location"),
    )

    db.session.add(group)
    db.session.commit()
    return jsonify(group.to_dict()), 201


@groups_bp.route("/<int:group_id>", methods=["GET"])
@login_required
def get_group(group_id):
    group = Group.query.filter_by(id=group_id, user_id=current_user.id).first_or_404()
    result = group.to_dict()
    result["members"] = [c.to_dict() for c in group.contacts.all()]
    return jsonify(result)


@groups_bp.route("/<int:group_id>", methods=["PUT"])
@login_required
def update_group(group_id):
    group = Group.query.filter_by(id=group_id, user_id=current_user.id).first_or_404()
    data = request.get_json()

    for field in ["name", "description", "meeting_cadence", "meeting_day", "meeting_time", "location"]:
        if field in data:
            setattr(group, field, data[field])

    db.session.commit()
    return jsonify(group.to_dict())


@groups_bp.route("/<int:group_id>", methods=["DELETE"])
@login_required
def delete_group(group_id):
    group = Group.query.filter_by(id=group_id, user_id=current_user.id).first_or_404()
    db.session.delete(group)
    db.session.commit()
    return jsonify({"message": "Group deleted"})
