# CommonWealth — Networking Relationship Manager

A full-stack web app to manage your networking group contacts, 1:1 meetings, and referrals. Grow your network, grow together. Built with Flask (Python) + React + PostgreSQL.

## Features

- **Contact Management** — Track contacts across multiple networking groups
- **Group Management** — Organize your BNI, chamber, and other networking groups
- **1:1 Meeting Tracker** — Log meetings with notes, action items, and status tracking
- **Referral Tracking** — Track given/received referrals through a status pipeline
- **Dashboard** — Overview of your networking activity and key metrics
- **Google OAuth** — Sign in with Google (Gmail, Calendar, Contacts integration ready)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Flask, SQLAlchemy, Flask-Migrate |
| Frontend | React 18, React Router, Axios |
| Database | PostgreSQL 16 |
| Auth | Google OAuth 2.0 |
| Deployment | Docker, Docker Compose, Nginx |

## Quick Start with Docker

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose installed
- (Optional) Google Cloud Console project for OAuth

### 1. Clone and configure

```bash
git clone <your-repo-url> networkapp
cd networkapp

# Edit .env with your Google OAuth credentials (optional for initial testing)
cp .env .env.local
```

### 2. Start everything

```bash
# Production-like build
make up

# OR development mode with hot reload
make dev
```

### 3. Seed sample data

```bash
make seed
```

### 4. Open the app

- **Production:** http://localhost
- **Dev mode:** http://localhost:3000

## Available Commands

```
make help          # Show all commands
make up            # Start production build
make dev           # Start dev mode (hot reload)
make down          # Stop services
make seed          # Load sample data
make logs          # Tail all logs
make shell-backend # Shell into backend container
make shell-db      # Open psql console
make clean         # Remove everything (containers, volumes, images)
```

## Google OAuth Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project or select existing
3. Enable these APIs: Gmail API, Google Calendar API, People API
4. Create OAuth 2.0 credentials (Web application)
5. Set authorized redirect URI to `http://localhost/api/auth/callback`
6. Copy Client ID and Secret into your `.env` file

Without Google OAuth configured, you can still explore the app using the seeded demo data.

## Project Structure

```
networkapp/
├── docker-compose.yml          # Production compose
├── docker-compose.dev.yml      # Dev overrides (hot reload)
├── Makefile                    # Dev commands
├── .env                        # Environment variables
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── run.py                  # Flask entry point
│   ├── config.py               # App configuration
│   ├── seed.py                 # Sample data seeder
│   └── app/
│       ├── __init__.py         # App factory
│       ├── models/             # SQLAlchemy models
│       └── routes/             # API blueprints
│           ├── auth.py         # Google OAuth
│           ├── contacts.py     # CRUD
│           ├── groups.py       # CRUD
│           ├── meetings.py     # CRUD
│           ├── referrals.py    # CRUD
│           └── dashboard.py    # Stats & summaries
└── frontend/
    ├── Dockerfile              # Production (nginx)
    ├── Dockerfile.dev          # Dev (React dev server)
    ├── nginx.conf              # Reverse proxy config
    ├── package.json
    └── src/
        ├── App.js              # Main app with routing
        ├── services/api.js     # Axios API client
        ├── components/
        │   └── Sidebar.jsx     # Navigation
        └── pages/
            ├── Dashboard.jsx
            ├── Contacts.jsx
            ├── Groups.jsx
            ├── Meetings.jsx
            └── Referrals.jsx
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/auth/login | Get Google OAuth URL |
| GET | /api/auth/callback | OAuth callback |
| GET | /api/auth/me | Current user |
| GET/POST | /api/contacts/ | List/create contacts |
| GET/PUT/DELETE | /api/contacts/:id | Get/update/delete contact |
| GET/POST | /api/groups/ | List/create groups |
| GET/PUT/DELETE | /api/groups/:id | Get/update/delete group |
| GET/POST | /api/meetings/ | List/create meetings |
| GET/PUT/DELETE | /api/meetings/:id | Get/update/delete meeting |
| GET/POST | /api/referrals/ | List/create referrals |
| GET/PUT/DELETE | /api/referrals/:id | Get/update/delete referral |
| GET | /api/dashboard/ | Dashboard stats |

## Next Steps

- [ ] Google Calendar sync (pull 1:1s automatically)
- [ ] Google Contacts import
- [ ] Gmail integration (draft follow-up emails)
- [ ] Follow-up reminder system
- [ ] Referral value reporting
- [ ] Export to CSV
