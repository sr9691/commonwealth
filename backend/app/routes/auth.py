from flask import Blueprint, redirect, request, jsonify, current_app, session
from flask_login import login_user, logout_user, login_required, current_user
from google_auth_oauthlib.flow import Flow
from app import db
from app.models import User

auth_bp = Blueprint("auth", __name__)

SCOPES = [
    "openid",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
    "https://www.googleapis.com/auth/calendar.readonly",
    "https://www.googleapis.com/auth/contacts.readonly",
    "https://www.googleapis.com/auth/gmail.readonly",
]


def get_flow():
    return Flow.from_client_config(
        {
            "web": {
                "client_id": current_app.config["GOOGLE_CLIENT_ID"],
                "client_secret": current_app.config["GOOGLE_CLIENT_SECRET"],
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
        },
        scopes=SCOPES,
        redirect_uri=current_app.config["GOOGLE_REDIRECT_URI"],
    )


@auth_bp.route("/login")
def login():
    flow = get_flow()
    authorization_url, state = flow.authorization_url(
        access_type="offline", include_granted_scopes="true", prompt="consent"
    )
    session["state"] = state
    return jsonify({"auth_url": authorization_url})


@auth_bp.route("/callback")
def callback():
    flow = get_flow()
    flow.fetch_token(authorization_response=request.url)
    credentials = flow.credentials

    # Get user info from Google
    from googleapiclient.discovery import build

    service = build("oauth2", "v2", credentials=credentials)
    user_info = service.userinfo().get().execute()

    # Find or create user
    user = User.query.filter_by(google_id=user_info["id"]).first()
    if not user:
        user = User(
            email=user_info["email"],
            name=user_info.get("name"),
            google_id=user_info["id"],
        )
        db.session.add(user)

    user.google_access_token = credentials.token
    user.google_refresh_token = credentials.refresh_token
    db.session.commit()

    login_user(user)
    return redirect(current_app.config["FRONTEND_URL"])


@auth_bp.route("/me")
@login_required
def me():
    return jsonify(current_user.to_dict())


@auth_bp.route("/logout", methods=["POST"])
@login_required
def logout():
    logout_user()
    return jsonify({"message": "Logged out"})
