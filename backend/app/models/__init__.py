from datetime import datetime, timezone
from flask_login import UserMixin
from app import db, login_manager


# Association table for contacts <-> groups (many-to-many)
contact_groups = db.Table(
    "contact_groups",
    db.Column("contact_id", db.Integer, db.ForeignKey("contacts.id"), primary_key=True),
    db.Column("group_id", db.Integer, db.ForeignKey("groups.id"), primary_key=True),
)


class User(UserMixin, db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    name = db.Column(db.String(255))
    google_id = db.Column(db.String(255), unique=True)
    google_access_token = db.Column(db.Text)
    google_refresh_token = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    contacts = db.relationship("Contact", backref="owner", lazy="dynamic")
    groups = db.relationship("Group", backref="owner", lazy="dynamic")
    meetings = db.relationship("Meeting", backref="owner", lazy="dynamic")
    referrals = db.relationship("Referral", backref="owner", lazy="dynamic")

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "name": self.name,
        }


@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


class Contact(db.Model):
    __tablename__ = "contacts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100))
    email = db.Column(db.String(255))
    phone = db.Column(db.String(50))
    company = db.Column(db.String(255))
    role = db.Column(db.String(255))
    industry = db.Column(db.String(255))
    notes = db.Column(db.Text)
    google_contact_id = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    groups = db.relationship(
        "Group", secondary=contact_groups, backref=db.backref("contacts", lazy="dynamic")
    )
    meetings = db.relationship("Meeting", backref="contact", lazy="dynamic")

    def to_dict(self):
        return {
            "id": self.id,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "email": self.email,
            "phone": self.phone,
            "company": self.company,
            "role": self.role,
            "industry": self.industry,
            "notes": self.notes,
            "groups": [g.to_dict_brief() for g in self.groups],
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Group(db.Model):
    __tablename__ = "groups"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    meeting_cadence = db.Column(db.String(100))  # e.g., "weekly", "biweekly", "monthly"
    meeting_day = db.Column(db.String(20))  # e.g., "Tuesday"
    meeting_time = db.Column(db.String(20))  # e.g., "7:00 AM"
    location = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "meeting_cadence": self.meeting_cadence,
            "meeting_day": self.meeting_day,
            "meeting_time": self.meeting_time,
            "location": self.location,
            "member_count": self.contacts.count(),
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def to_dict_brief(self):
        return {"id": self.id, "name": self.name}


class Meeting(db.Model):
    __tablename__ = "meetings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    contact_id = db.Column(db.Integer, db.ForeignKey("contacts.id"), nullable=False)
    meeting_type = db.Column(db.String(50), default="one_on_one")  # one_on_one, group, follow_up
    date = db.Column(db.DateTime, nullable=False)
    duration_minutes = db.Column(db.Integer)
    location = db.Column(db.String(255))
    notes = db.Column(db.Text)
    action_items = db.Column(db.Text)  # JSON string of action items
    gcal_event_id = db.Column(db.String(255))
    status = db.Column(db.String(50), default="scheduled")  # scheduled, completed, cancelled
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "contact_id": self.contact_id,
            "contact_name": f"{self.contact.first_name} {self.contact.last_name or ''}".strip(),
            "meeting_type": self.meeting_type,
            "date": self.date.isoformat() if self.date else None,
            "duration_minutes": self.duration_minutes,
            "location": self.location,
            "notes": self.notes,
            "action_items": self.action_items,
            "status": self.status,
            "gcal_event_id": self.gcal_event_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Referral(db.Model):
    __tablename__ = "referrals"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    referrer_id = db.Column(db.Integer, db.ForeignKey("contacts.id"), nullable=False)
    referee_name = db.Column(db.String(255), nullable=False)
    referee_email = db.Column(db.String(255))
    referee_company = db.Column(db.String(255))
    direction = db.Column(db.String(20), nullable=False)  # "given" or "received"
    status = db.Column(db.String(50), default="intro_made")
    # Status flow: intro_made -> meeting_set -> proposal -> closed_won / closed_lost
    notes = db.Column(db.Text)
    estimated_value = db.Column(db.Float)
    actual_value = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    referrer = db.relationship("Contact", backref="referrals_made")

    def to_dict(self):
        return {
            "id": self.id,
            "referrer_id": self.referrer_id,
            "referrer_name": f"{self.referrer.first_name} {self.referrer.last_name or ''}".strip(),
            "referee_name": self.referee_name,
            "referee_email": self.referee_email,
            "referee_company": self.referee_company,
            "direction": self.direction,
            "status": self.status,
            "notes": self.notes,
            "estimated_value": self.estimated_value,
            "actual_value": self.actual_value,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
