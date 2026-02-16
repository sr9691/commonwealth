from datetime import datetime, timedelta, timezone
from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from sqlalchemy import func
from app import db
from app.models import Contact, Group, Meeting, Referral

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/", methods=["GET"])
@login_required
def get_dashboard():
    now = datetime.now(timezone.utc)
    thirty_days_ago = now - timedelta(days=30)

    # Counts
    total_contacts = Contact.query.filter_by(user_id=current_user.id).count()
    total_groups = Group.query.filter_by(user_id=current_user.id).count()

    # Meetings
    upcoming_meetings = (
        Meeting.query.filter(
            Meeting.user_id == current_user.id,
            Meeting.date >= now,
            Meeting.status == "scheduled",
        )
        .order_by(Meeting.date)
        .limit(5)
        .all()
    )

    meetings_this_month = Meeting.query.filter(
        Meeting.user_id == current_user.id,
        Meeting.date >= thirty_days_ago,
        Meeting.status == "completed",
    ).count()

    # Referrals
    total_referrals_given = Referral.query.filter_by(
        user_id=current_user.id, direction="given"
    ).count()
    total_referrals_received = Referral.query.filter_by(
        user_id=current_user.id, direction="received"
    ).count()

    active_referrals = Referral.query.filter(
        Referral.user_id == current_user.id,
        Referral.status.notin_(["closed_won", "closed_lost"]),
    ).count()

    # Referral value
    closed_value = (
        db.session.query(func.sum(Referral.actual_value))
        .filter(
            Referral.user_id == current_user.id,
            Referral.status == "closed_won",
        )
        .scalar()
        or 0
    )

    # Recent referrals
    recent_referrals = (
        Referral.query.filter_by(user_id=current_user.id)
        .order_by(Referral.created_at.desc())
        .limit(5)
        .all()
    )

    return jsonify(
        {
            "stats": {
                "total_contacts": total_contacts,
                "total_groups": total_groups,
                "meetings_this_month": meetings_this_month,
                "total_referrals_given": total_referrals_given,
                "total_referrals_received": total_referrals_received,
                "active_referrals": active_referrals,
                "closed_referral_value": closed_value,
            },
            "upcoming_meetings": [m.to_dict() for m in upcoming_meetings],
            "recent_referrals": [r.to_dict() for r in recent_referrals],
        }
    )
