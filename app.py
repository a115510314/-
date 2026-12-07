"""智慧防回籠覺鬧鐘 V3.0 - Flask web shell.

Alarm schedules and wake logs are stored in the visitor's browser only.
The server intentionally does not collect personal alarm data.
"""
from flask import Flask, jsonify, render_template, send_from_directory
from pathlib import Path
import os

app = Flask(__name__)
app.config["JSON_AS_ASCII"] = False

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/health")
def health():
    return jsonify(status="ok", app="smart-wake-alarm", version="3.0.0")

@app.get("/api/info")
def info():
    return jsonify(
        title="智慧防回籠覺鬧鐘系統",
        version="3.0.0",
        access="public",
        loginRequired=False,
        storage="browser-local",
        alarmBackgroundGuarantee=False,
    )

@app.get("/sw.js")
def service_worker():
    response = send_from_directory("static", "sw.js", mimetype="application/javascript")
    response.headers["Service-Worker-Allowed"] = "/"
    response.headers["Cache-Control"] = "no-cache"
    return response

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")), debug=False)
