from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models import Referral

referrals_bp = Blueprint("referrals", __name__)

VALID_STATUSES = ["intro_made", "meeting_set", "proposal", "closed_won", "closed_lost"]


@referrals_bp.route("/", methods=["GET"])
@login_required
def list_referrals():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 25, type=int)
    direction = request.args.get("direction")  # "given" or "received"
    status = request.args.get("status")

    query = Referral.query.filter_by(user_id=current_user.id)

    if direction:
        query = query.filter_by(direction=direction)
    if status:
        query = query.filter_by(status=status)

    pagination = query.order_by(Referral.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return jsonify(
        {
            "referrals": [r.to_dict() for r in pagination.items],
            "total": pagination.total,
            "pages": pagination.pages,
            "current_page": page,
        }
    )


@referrals_bp.route("/", methods=["POST"])
@login_required
def create_referral():
    data = request.get_json()

    referral = Referral(
        user_id=current_user.id,
        referrer_id=data["referrer_id"],
        referee_name=data["referee_name"],
        referee_email=data.get("referee_email"),
        referee_company=data.get("referee_company"),
        direction=data["direction"],
        status=data.get("status", "intro_made"),
        notes=data.get("notes"),
        estimated_value=data.get("estimated_value"),
    )

    db.session.add(referral)
    db.session.commit()
    return jsonify(referral.to_dict()), 201


@referrals_bp.route("/<int:referral_id>", methods=["GET"])
@login_required
def get_referral(referral_id):
    referral = Referral.query.filter_by(id=referral_id, user_id=current_user.id).first_or_404()
    return jsonify(referral.to_dict())


@referrals_bp.route("/<int:referral_id>", methods=["PUT"])
@login_required
def update_referral(referral_id):
    referral = Referral.query.filter_by(id=referral_id, user_id=current_user.id).first_or_404()
    data = request.get_json()

    for field in ["referee_name", "referee_email", "referee_company", "direction", "notes",
                   "estimated_value", "actual_value"]:
        if field in data:
            setattr(referral, field, data[field])

    if "status" in data and data["status"] in VALID_STATUSES:
        referral.status = data["status"]

    db.session.commit()
    return jsonify(referral.to_dict())


@referrals_bp.route("/<int:referral_id>", methods=["DELETE"])
@login_required
def delete_referral(referral_id):
    referral = Referral.query.filter_by(id=referral_id, user_id=current_user.id).first_or_404()
    db.session.delete(referral)
    db.session.commit()
    return jsonify({"message": "Referral deleted"})
