# app.py
# Description: A simple Flask server to receive and store log data from a Unity WebGL game.
from flask import Flask, request, jsonify, send_from_directory, Response, render_template, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import mimetypes
import json
import os
import click
import uuid
import io
import csv
from datetime import datetime, timezone


# --- Basic Flask App Setup ---

# Determine the absolute path for the database file
basedir = os.path.abspath(os.path.dirname(__file__))
DATA_FOLDER = os.path.join(os.path.dirname(__file__), 'data')

os.makedirs(DATA_FOLDER, exist_ok=True)

db_path = os.path.join(DATA_FOLDER, 'game_logs.db')

mimetypes.add_type('application/wasm', '.wasm')
mimetypes.add_type('application/octet-stream', '.unityweb')

UNITY_BUILD_FOLDER = os.path.join(basedir, 'builds')
GAME_SUBFOLDER = 'game_files'  # index.html lives at builds/{version}/game_files/
#  !!! When Editing this, also update the same variable in landing.js file


VALID_VERSIONS = {1, 2,3,4}  # 1:Control, 2:Commitment.3: Social Norms, 4: mix of 2 and 3
#NOTE: if changing this also change the array in shared.js

app = Flask(__name__)
# Enable Cross-Origin Resource Sharing (CORS) for all routes.
# This is essential for a WebGL build running in a browser to communicate with the server.
CORS(app)

# --- Database Configuration ---

# Configure the SQLAlchemy database URI to use SQLite.
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
# Disable modification tracking to save resources, as we don't need it.
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

SECRET_KEY = os.environ.get('SECRET_KEY', 'change-this-in-production')

# Initialize the SQLAlchemy extension
db = SQLAlchemy(app)


# --- Database Model Definition ---

# Define the model for a single game session.
# Each row will represent one player's complete survey playthrough.
class GameSession(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    version = db.Column(db.Integer, nullable=True)  # game version (1–4)
    logs = db.Column(db.Text, nullable=False, default='[]')

    def __repr__(self):
        return f'<GameSession {self.id} v{self.version}>'

with app.app_context():
    db.create_all()

# --- Static File Serving ---
@app.route('/')
def serve_index():
    """
        Serves the  HTML landing page with the Pre-Game Survey FLow (OASIS , EU-GDPR, 5C PAV, COS, E-HEals, SMAQ).
    """
    return render_template('landing.html')

# --- Helper ---
def _get_version_dir(version: int) -> str:
    """Returns the absolute path to a version's build folder."""
    return os.path.join(UNITY_BUILD_FOLDER, str(version))

# --- Game Files ---
@app.route('/game')
def serve_game():
    """
    Redirects to the versioned game URL.
    e.g. /game?version=3  →  /v/3/
    Defaults to version 1 if no parameter is provided.
    """
    try:
        version = int(request.args.get('version', 1))
    except (ValueError, TypeError):
        return jsonify({'error': 'Invalid version parameter'}), 400

    if version not in VALID_VERSIONS:
        return jsonify({'error': f'Unknown version. Valid versions: {sorted(VALID_VERSIONS)}'}), 404

    version_dir = _get_version_dir(version)
    if not os.path.isdir(version_dir):
        return jsonify({'error': f'Build files for version {version} not found on server'}), 404

    # Redirect so that relative asset paths in index.html resolve under /v/{version}/
    return redirect(url_for('serve_versioned_index', version=version), code=302)


@app.route('/minigame')
def serve_minigame():
    return render_template('minigame.html')

@app.route('/post-game')
def serve_post_game():
    """
    Serves the Post-Game Survey flow (GEQ -> e-HEALS -> Demographics -> Debrief).
    """
    return render_template('post_game.html')

@app.route('/v/<int:version>/')
def serve_versioned_index(version: int):
    if version not in VALID_VERSIONS:
        return jsonify({'error': 'Unknown version'}), 404

    version_dir = os.path.join(_get_version_dir(version), GAME_SUBFOLDER)
    if not os.path.isdir(version_dir):
        return jsonify({'error': f'Build not found for version {version}'}), 404

    return send_from_directory(version_dir, 'index.html')


@app.route('/v/<int:version>/<path:filename>')
def serve_versioned_build_files(version: int, filename: str):
    if version not in VALID_VERSIONS:
        return jsonify({'error': 'Unknown version'}), 404

    version_dir = os.path.join(_get_version_dir(version), GAME_SUBFOLDER)
    response = send_from_directory(version_dir, filename)

    if filename.endswith('.br'):
        response.headers['Content-Encoding'] = 'br'
    elif filename.endswith('.gz'):
        response.headers['Content-Encoding'] = 'gzip'

    return response

# This should not be needed
# @app.route('/<path:filename>')
# def serve_build_files(filename: str):
#     """
#     Fallback: serves non-versioned files from the root builds folder
#     (kept for backward compatibility or shared assets).
#     """
#     response = send_from_directory(UNITY_BUILD_FOLDER, filename)
#
#     if filename.endswith('.br'):
#         response.headers['Content-Encoding'] = 'br'
#     elif filename.endswith('.gz'):
#         response.headers['Content-Encoding'] = 'gzip'
#
#     return response


# --- API Endpoints (Routes) ---

@app.route('/api/start_session', methods=['POST'])
def start_session():
    try:
        data = request.get_json(silent=True) or {}
        version = data.get('version')

        # Validate version if provided
        if version is not None:
            try:
                version = int(version)
                if version not in VALID_VERSIONS:
                    version = None
            except (ValueError, TypeError):
                version = None

        new_session = GameSession(logs='[]', version=version)
        db.session.add(new_session)
        db.session.commit()

        print(f"Started new session: {new_session.id}, version: {version}")
        return jsonify({'session_id': new_session.id, 'version': version}), 201
    except Exception as e:
        db.session.rollback()
        print(f"Error starting session: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/check_session', methods=['POST'])
def check_session():
    data = request.get_json(silent=True) or {}
    session_id = data.get('session_id')
    session = GameSession.query.get(session_id) if session_id else None
    if not session:
        return jsonify({'error': 'Session not found'}), 404
    return jsonify({'ok': True}), 200

@app.route('/api/log_data', methods=['POST'])
def log_data():
    """
    Receives and appends log data to an existing game session.
    The game client should send the session_id (now a UUID) and the data to log.
    """
    data = request.get_json()
    if not data or 'session_id' not in data or 'log_entry' not in data:
        return jsonify({'error': 'Missing session_id or log_entry in request'}), 400  # 400 Bad Request

    try:
        session_id = data['session_id']  # This will be the UUID string from the client
        version = data.get('version')
        log_entry = data['log_entry']

        # Ensure log_entry is a dict. If not, wrap it so we can attach a timestamp.
        if not isinstance(log_entry, dict):
            log_entry = {'message': str(log_entry)}

        # Add timestamp automatically if missing or empty.
        if not log_entry.get('timestamp'):
            # Use ISO-8601 UTC timestamp
            log_entry['timestamp'] = datetime.now(timezone.utc).isoformat()

        # Find the corresponding session in the database using the UUID.
        session = GameSession.query.get(session_id)
        if not session:
            return jsonify({'error': 'Session not found'}), 404  # 404 Not Found

        # Append the new log entry to the existing logs.
        # 1. Load the current logs (which is a JSON string) into a Python list.
        current_logs = json.loads(session.logs)
        # 3. Append the new entry.
        current_logs.append(log_entry)
        # 3. Convert the list back to a JSON string and save it.
        session.logs = json.dumps(current_logs, indent=2)

        db.session.commit()

        print(f"    [DEBUG]: Logged data for session {session_id}, Version {version} : {log_entry}")
        return jsonify({'message': 'Log received successfully'}), 200
    except Exception as e:
        db.session.rollback()
        print(f"Error logging data: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/download_data', methods=['GET'])
def download_data():
    """
    A secure endpoint to download all game log data as a CSV file.
    Requires a secret key to be passed as a query parameter.
    e.g., /api/download_data?key=your-super-secret-key
    /api/download_data?key=change-this-in-production
    """
    # 1. Security Check: Verify the provided key
    provided_key = request.args.get('key')
    if not provided_key or provided_key != SECRET_KEY:
        return jsonify({'error': 'Forbidden: Invalid or missing secret key'}), 403

    try:
        # 3. Prepare the CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)

        # Write the CSV header
        header = ['session_id', 'version', 'question', 'answer', 'timestamp']
        writer.writerow(header)

        # 3. Fetch and process data
        all_sessions = GameSession.query.all()
        for session in all_sessions:
            try:
                # The 'logs' field is a JSON string, so we must parse it
                logs = json.loads(session.logs)
                if not isinstance(logs, list):
                    continue # Skip if log format is broken

                # Create a CSV row for each individual log entry
                for entry in logs:
                    row = [
                        session.id,
                        session.version,
                        entry.get('question', 'N/A'),
                        entry.get('answer', 'N/A'),
                        entry.get('timestamp', 'N/A')
                    ]
                    writer.writerow(row)
            except (json.JSONDecodeError, TypeError):
                # This handles cases where session.logs might be empty or invalid JSON
                continue

        # 4. Create and return the file response
        output.seek(0) # Rewind the in-memory file
        return Response(
            output,
            mimetype="text/csv",
            headers={"Content-Disposition": "attachment;filename=game_logs.csv"}
        )
    except Exception as e:
        print(f"Error generating CSV: {e}")
        return jsonify({'error': 'An internal server error occurred.'}), 500


# --- Debug ---
@app.route('/debug/builds')
def debug_builds():
    result = {}
    for v in VALID_VERSIONS:
        path = os.path.join(UNITY_BUILD_FOLDER, str(v), GAME_SUBFOLDER)
        result[str(v)] = {
            'expected_path': path,
            'exists': os.path.isdir(path),
            'index_html': os.path.isfile(os.path.join(path, 'index.html'))
        }
    return jsonify(result)

# --- Database Initialization Command ---

@app.cli.command('init-db')
def init_db_command():
    """
    A command-line command (callable with `flask init-db`) that clears existing data
    and creates new tables in the database.
    """
    with app.app_context():
        db.create_all()
    click.echo(f'Initialized the database at {db_path}')
