from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from app import db
from app.models import Contact, Group

contacts_bp = Blueprint("contacts", __name__)


@contacts_bp.route("/", methods=["GET"])
@login_required
def list_contacts():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 25, type=int)
    search = request.args.get("search", "")
    group_id = request.args.get("group_id", type=int)

    query = Contact.query.filter_by(user_id=current_user.id)

    if search:
        query = query.filter(
            db.or_(
                Contact.first_name.ilike(f"%{search}%"),
                Contact.last_name.ilike(f"%{search}%"),
                Contact.company.ilike(f"%{search}%"),
                Contact.email.ilike(f"%{search}%"),
            )
        )

    if group_id:
        query = query.filter(Contact.groups.any(Group.id == group_id))

    pagination = query.order_by(Contact.first_name).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return jsonify(
        {
            "contacts": [c.to_dict() for c in pagination.items],
            "total": pagination.total,
            "pages": pagination.pages,
            "current_page": page,
        }
    )


@contacts_bp.route("/", methods=["POST"])
@login_required
def create_contact():
    data = request.get_json()

    contact = Contact(
        user_id=current_user.id,
        first_name=data["first_name"],
        last_name=data.get("last_name"),
        email=data.get("email"),
        phone=data.get("phone"),
        company=data.get("company"),
        role=data.get("role"),
        industry=data.get("industry"),
        notes=data.get("notes"),
    )

    # Add to groups if specified
    group_ids = data.get("group_ids", [])
    if group_ids:
        groups = Group.query.filter(
            Group.id.in_(group_ids), Group.user_id == current_user.id
        ).all()
        contact.groups = groups

    db.session.add(contact)
    db.session.commit()

    return jsonify(contact.to_dict()), 201


@contacts_bp.route("/<int:contact_id>", methods=["GET"])
@login_required
def get_contact(contact_id):
    contact = Contact.query.filter_by(id=contact_id, user_id=current_user.id).first_or_404()
    return jsonify(contact.to_dict())


@contacts_bp.route("/<int:contact_id>", methods=["PUT"])
@login_required
def update_contact(contact_id):
    contact = Contact.query.filter_by(id=contact_id, user_id=current_user.id).first_or_404()
    data = request.get_json()

    for field in ["first_name", "last_name", "email", "phone", "company", "role", "industry", "notes"]:
        if field in data:
            setattr(contact, field, data[field])

    if "group_ids" in data:
        groups = Group.query.filter(
            Group.id.in_(data["group_ids"]), Group.user_id == current_user.id
        ).all()
        contact.groups = groups

    db.session.commit()
    return jsonify(contact.to_dict())


@contacts_bp.route("/<int:contact_id>", methods=["DELETE"])
@login_required
def delete_contact(contact_id):
    contact = Contact.query.filter_by(id=contact_id, user_id=current_user.id).first_or_404()
    db.session.delete(contact)
    db.session.commit()
    return jsonify({"message": "Contact deleted"})
