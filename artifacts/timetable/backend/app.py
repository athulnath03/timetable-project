
import os
import sys
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, '..', 'dist', 'public')

sys.path.insert(0, BASE_DIR)
from scheduler import generate_timetable

app = Flask(__name__)
CORS(app)


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})


@app.route('/api/generate', methods=['POST'])
def generate():
    try:
        data = request.get_json(force=True)
    except Exception as e:
        return jsonify({"error": f"Invalid JSON: {str(e)}"}), 400

    if not data:
        return jsonify({"error": "Request body is empty"}), 400

    try:
        timetable = generate_timetable(data)
        return jsonify(timetable)
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_dir = os.path.normpath(STATIC_DIR)
    if path:
        candidate = os.path.normpath(os.path.join(static_dir, path))
        if candidate.startswith(static_dir) and os.path.isfile(candidate):
            return send_from_directory(static_dir, path)
    return send_from_directory(static_dir, 'index.html')

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
