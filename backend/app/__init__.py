from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_login import LoginManager
from config import Config

db = SQLAlchemy()
migrate = Migrate()
login_manager = LoginManager()


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, origins=[app.config["FRONTEND_URL"]], supports_credentials=True)
    login_manager.init_app(app)

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.contacts import contacts_bp
    from app.routes.groups import groups_bp
    from app.routes.meetings import meetings_bp
    from app.routes.referrals import referrals_bp
    from app.routes.dashboard import dashboard_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(contacts_bp, url_prefix="/api/contacts")
    app.register_blueprint(groups_bp, url_prefix="/api/groups")
    app.register_blueprint(meetings_bp, url_prefix="/api/meetings")
    app.register_blueprint(referrals_bp, url_prefix="/api/referrals")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")

    return app
