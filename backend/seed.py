"""Seed the database with sample data for development."""
from datetime import datetime, timedelta, timezone
from app import create_app, db
from app.models import User, Contact, Group, Meeting, Referral

app = create_app()


def seed():
    with app.app_context():
        db.create_all()

        # Check if already seeded
        if User.query.first():
            print("Database already seeded. Skipping.")
            return

        # Create demo user
        user = User(
            email="demo@example.com",
            name="Demo User",
            google_id="demo-google-id",
        )
        db.session.add(user)
        db.session.flush()

        # Create groups
        groups = [
            Group(user_id=user.id, name="BNI Power Players", description="Weekly BNI chapter meeting",
                  meeting_cadence="weekly", meeting_day="Tuesday", meeting_time="7:00 AM",
                  location="Marriott Downtown"),
            Group(user_id=user.id, name="Indy Tech Founders", description="Monthly tech networking group",
                  meeting_cadence="monthly", meeting_day="Thursday", meeting_time="5:30 PM",
                  location="The Speak Easy"),
            Group(user_id=user.id, name="Chamber of Commerce", description="Quarterly chamber events",
                  meeting_cadence="monthly", meeting_day="Wednesday", meeting_time="12:00 PM",
                  location="Convention Center"),
        ]
        db.session.add_all(groups)
        db.session.flush()

        # Create contacts
        contacts_data = [
            {"first_name": "Sarah", "last_name": "Johnson", "email": "sarah@techcorp.com",
             "company": "TechCorp", "role": "VP of Sales", "industry": "Technology", "groups": [groups[0], groups[1]]},
            {"first_name": "Mike", "last_name": "Chen", "email": "mike@designstudio.com",
             "company": "Design Studio", "role": "Creative Director", "industry": "Design", "groups": [groups[0]]},
            {"first_name": "Lisa", "last_name": "Patel", "email": "lisa@legalgroup.com",
             "company": "Patel Legal Group", "role": "Managing Partner", "industry": "Legal", "groups": [groups[0], groups[2]]},
            {"first_name": "James", "last_name": "Wilson", "email": "james@wilsonfinancial.com",
             "company": "Wilson Financial", "role": "Financial Advisor", "industry": "Finance", "groups": [groups[0]]},
            {"first_name": "Amanda", "last_name": "Brooks", "email": "amanda@cloudnine.io",
             "company": "CloudNine", "role": "CTO", "industry": "Technology", "groups": [groups[1]]},
            {"first_name": "David", "last_name": "Kim", "email": "david@kiminsurance.com",
             "company": "Kim Insurance", "role": "Agency Owner", "industry": "Insurance", "groups": [groups[0], groups[2]]},
            {"first_name": "Rachel", "last_name": "Torres", "email": "rachel@greenmarketing.com",
             "company": "Green Marketing", "role": "CEO", "industry": "Marketing", "groups": [groups[1]]},
            {"first_name": "Tom", "last_name": "O'Brien", "email": "tom@obrienconstruction.com",
             "company": "O'Brien Construction", "role": "Owner", "industry": "Construction", "groups": [groups[2]]},
        ]

        contacts = []
        for cd in contacts_data:
            grps = cd.pop("groups")
            contact = Contact(user_id=user.id, **cd)
            contact.groups = grps
            contacts.append(contact)
            db.session.add(contact)
        db.session.flush()

        # Create meetings
        now = datetime.now(timezone.utc)
        meetings = [
            Meeting(user_id=user.id, contact_id=contacts[0].id, meeting_type="one_on_one",
                    date=now - timedelta(days=7), duration_minutes=30,
                    location="Starbucks on Main", notes="Discussed her new product launch. She needs help with marketing.",
                    action_items="Send intro to Rachel at Green Marketing", status="completed"),
            Meeting(user_id=user.id, contact_id=contacts[2].id, meeting_type="one_on_one",
                    date=now - timedelta(days=3), duration_minutes=45,
                    location="Her office", notes="Talked about estate planning services. Good fit for my clients.",
                    action_items="Send her 3 referrals this month", status="completed"),
            Meeting(user_id=user.id, contact_id=contacts[4].id, meeting_type="one_on_one",
                    date=now + timedelta(days=2), duration_minutes=30,
                    location="Zoom", notes="", status="scheduled"),
            Meeting(user_id=user.id, contact_id=contacts[1].id, meeting_type="follow_up",
                    date=now + timedelta(days=5), duration_minutes=30,
                    location="Coffee House", status="scheduled"),
            Meeting(user_id=user.id, contact_id=contacts[5].id, meeting_type="one_on_one",
                    date=now + timedelta(days=8), duration_minutes=60,
                    location="Lunch at Brickhouse", status="scheduled"),
        ]
        db.session.add_all(meetings)

        # Create referrals
        referrals = [
            Referral(user_id=user.id, referrer_id=contacts[0].id, referee_name="John Martinez",
                     referee_email="john@martinez.com", referee_company="Martinez Consulting",
                     direction="received", status="meeting_set", estimated_value=5000,
                     notes="Looking for IT consulting services"),
            Referral(user_id=user.id, referrer_id=contacts[3].id, referee_name="Emily Zhang",
                     referee_email="emily@zhangarch.com", referee_company="Zhang Architecture",
                     direction="received", status="proposal", estimated_value=12000,
                     notes="Needs full website redesign"),
            Referral(user_id=user.id, referrer_id=contacts[2].id, referee_name="Bob Franklin",
                     referee_company="Franklin Auto Group",
                     direction="given", status="intro_made",
                     notes="Sent Lisa's info for estate planning"),
            Referral(user_id=user.id, referrer_id=contacts[5].id, referee_name="Karen White",
                     referee_email="karen@whiterealty.com", referee_company="White Realty",
                     direction="received", status="closed_won", estimated_value=8000, actual_value=7500,
                     notes="Closed! Great referral from David"),
            Referral(user_id=user.id, referrer_id=contacts[6].id, referee_name="Steve Park",
                     referee_company="Park Dental",
                     direction="given", status="meeting_set",
                     notes="Intro'd Rachel for marketing work"),
        ]
        db.session.add_all(referrals)

        db.session.commit()
        print("Database seeded successfully!")
        print(f"  - 1 user (demo@example.com)")
        print(f"  - {len(groups)} groups")
        print(f"  - {len(contacts)} contacts")
        print(f"  - {len(meetings)} meetings")
        print(f"  - {len(referrals)} referrals")


if __name__ == "__main__":
    seed()
