import os
import json
import time
import traceback
from threading import Lock
from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle

# ------------------------- Initial Setup -------------------------
app = Flask(__name__)
CORS(app)
lock = Lock()

# ------------------------- FILE PATHS -------------------------
MODEL_FILE = "model.pkl"
VECTORIZER_FILE = "tokenizer.pkl"
ALLOWLIST_FILE = "allowlist.json"
BLACKLIST_FILE = "blacklist.json"
HISTORY_FILE = "history.json"

# ------------------------- IN-MEMORY DATA Cache-------------------------
allowlist = []
blacklist = []
history = []

# ------------------------- Load JSON Lists and Save JSON Lists -------------------------
def _load_json_list(path):
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                return data
        except Exception:
            app.logger.exception("Failed to load JSON from %s", path)
    return []

def _save_json_list(path, data_list):
    with lock:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(list(data_list), f, indent=2)

# ------------------------- INITIALIZE -------------------------
allowlist = _load_json_list(ALLOWLIST_FILE)
blacklist = _load_json_list(BLACKLIST_FILE)
history = _load_json_list(HISTORY_FILE)

# ------------------------- LOAD MODEL -------------------------
model, vectorizer = None, None
try:
    with open(MODEL_FILE, "rb") as f:
        model = pickle.load(f)
    print("✅ Model loaded successfully!")
except Exception as e:
    print(f"⚠️ Failed to load model: {e}")

try:
    with open(VECTORIZER_FILE, "rb") as f:
        vectorizer = pickle.load(f)
    print("✅ Vectorizer loaded successfully!")
except Exception as e:
    print(f"⚠️ Failed to load vectorizer: {e}")

def preprocess_url(url):
    if vectorizer is None:
        raise RuntimeError("Vectorizer not loaded")
    return vectorizer.transform([url])

# ------------------------- ROUTES -------------------------
# ------------------------- Helps test the server on localhost -------------------------
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "ok",
        "model_loaded": model is not None,
        "vectorizer_loaded": vectorizer is not None
    })

# ------------------------- ALLOWLIST -------------------------
@app.route("/allowlist", methods=["GET", "POST"])
def handle_allowlist():
    global allowlist
    if request.method == "GET":
        return jsonify(allowlist)
    payload = request.get_json(force=True)
    url = payload.get("url")
    if not url:
        return jsonify({"error": "missing url"}), 400
    if url not in allowlist:
        allowlist.append(url)
        _save_json_list(ALLOWLIST_FILE, allowlist)
    return jsonify({"message": f"{url} added"}), 200

@app.route("/allowlist/remove", methods=["POST"])
def remove_allowlist():
    global allowlist
    payload = request.get_json(force=True)
    url = payload.get("url")
    if not url:
        return jsonify({"error": "missing url"}), 400
    if url in allowlist:
        allowlist.remove(url)
        _save_json_list(ALLOWLIST_FILE, allowlist)
        return jsonify({"message": f"{url} removed"}), 200
    return jsonify({"error": f"{url} not found in allowlist"}), 404

# ------------------------- BLACKLIST -------------------------
@app.route("/blacklist", methods=["GET", "POST"])
def handle_blacklist():
    global blacklist
    if request.method == "GET":
        return jsonify(blacklist)
    payload = request.get_json(force=True)
    url = payload.get("url")
    if not url:
        return jsonify({"error": "missing url"}), 400
    if url not in blacklist:
        blacklist.append(url)
        _save_json_list(BLACKLIST_FILE, blacklist)
    return jsonify({"message": f"{url} added"}), 200

@app.route("/blacklist/remove", methods=["POST"])
def remove_blacklist():
    global blacklist
    payload = request.get_json(force=True)
    url = payload.get("url")
    if not url:
        return jsonify({"error": "missing url"}), 400
    if url in blacklist:
        blacklist.remove(url)
        _save_json_list(BLACKLIST_FILE, blacklist)
        return jsonify({"message": f"{url} removed"}), 200
    return jsonify({"error": f"{url} not found in blacklist"}), 404

# ------------------------- HISTORY -------------------------
@app.route("/history", methods=["GET", "POST"])
def history_route():
    global history
    if request.method == "GET":
        return jsonify(history)

    payload = request.get_json(force=True)

    # Clear history
    if payload.get("clear"):
        history.clear()
        _save_json_list(HISTORY_FILE, history)
        return jsonify({"message": "History cleared"}), 200

    # Add a URL to history
    url = payload.get("url")
    score = payload.get("score", 1.0)
    if url:
        entry = {"url": url, "score": float(score), "ts": int(time.time() * 1000)}
        history.append(entry)
        _save_json_list(HISTORY_FILE, history)
        return jsonify({"message": f"{url} logged"}), 200

    return jsonify({"error": "missing url"}), 400

# ------------------------- PREDICTION -------------------------
@app.route("/api/check_url", methods=["POST"])
def api_check_url():
    try:
        payload = request.get_json(force=True)
        url = payload.get("url")
        if not url:
            return jsonify({"error": "missing url"}), 400

        # allowlist check
        if url in allowlist:
            return jsonify({"url": url, "prediction": 0.0, "label": "good", "allowlisted": True})

        x = preprocess_url(url)
        if model is None:
            return jsonify({"error": "no model loaded"}), 500

        pred = model.predict_proba(x)[0][1]  # probability "bad"
        label = "bad" if pred > 0.5 else "good"

        # log if bad
        if label == "bad":
            entry = {"url": url, "score": float(pred), "ts": int(time.time() * 1000)}
            history.append(entry)
            _save_json_list(HISTORY_FILE, history)

        return jsonify({"url": url, "prediction": float(pred), "label": label, "allowlisted": False})

    except Exception:
        app.logger.exception("Error in /api/check_url")
        return jsonify({"error": "internal error", "trace": traceback.format_exc()}), 500

# ------------------------- RUN -------------------------
if __name__ == "__main__":
    for f, data in [(ALLOWLIST_FILE, allowlist), (BLACKLIST_FILE, blacklist), (HISTORY_FILE, history)]:
        if not os.path.exists(f):
            _save_json_list(f, data)
    app.run(host="0.0.0.0", port=5000, debug=True)
