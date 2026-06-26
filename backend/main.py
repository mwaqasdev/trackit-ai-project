from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
import time
import os
from datetime import datetime
from werkzeug.utils import secure_filename
import re


app = Flask(__name__)
CORS(app)

# Use a new DB file to avoid schema migration issues
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///app_v3.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
db = SQLAlchemy(app)



class Item(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    report_type = db.Column(db.String(10), nullable=False) # 'lost' or 'found'
    description = db.Column(db.String(500), nullable=False)
    location = db.Column(db.String(200), nullable=True)
    image_filename = db.Column(db.String(200), nullable=True)
    ai_tags = db.Column(db.String(500), nullable=True) # New column
    status = db.Column(db.String(20), default='active') # 'active' or 'resolved'
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

# Initialize database
with app.app_context():
    db.create_all()



def calculate_similarity(text1: str, text2: str) -> float:
    """A very basic similarity score based on common words."""
    words1 = set(text1.lower().split())
    words2 = set(text2.lower().split())
    if not words1 or not words2:
        return 0.0
    common = words1.intersection(words2)
    return len(common) / max(len(words1), len(words2))

def match_item(description: str, ai_tags: str, item_type: str):
    """Match active items of opposite type using simple keyword overlap.
    Returns up to 3 best matches, but only if they share at least two keywords
    (or a similarity >= 0.5)."""
    opposite_type = 'found' if item_type == 'lost' else 'lost'
    potential_matches = Item.query.filter_by(report_type=opposite_type, status='active').all()

    # Tokenize query description (ignore ai_tags now)
    query_words = set([w for w in re.findall(r'\b\w+\b', description.lower()) if w not in {
        "i","lost","found","my","a","an","the","in","near","at","where","is","have","you","seen",
        "looking","for","can","help","me","find","some","and","or"
    }])

    results = []
    for item in potential_matches:
        item_words = set([w for w in re.findall(r'\b\w+\b', item.description.lower())])
        common = query_words.intersection(item_words)
        score = len(common) / max(len(query_words), 1)
        if len(common) >= 2 or score >= 0.5:
            results.append({
                "item": {
                    "id": item.id,
                    "description": item.description,
                    "location": item.location or "Unknown location",
                    "image_filename": item.image_filename,
                    "ai_tags": item.ai_tags
                },
                "similarity_score": round(score, 2)
            })
    results.sort(key=lambda x: x["similarity_score"], reverse=True)
    return results[:3]

@app.route("/", methods=["GET"])
def root():
    return jsonify({
        "message": "Welcome to the AI Lost & Found API! The server is running.",
        "status": "active"
    })

@app.route("/items", methods=["GET"])
def get_items():
    items = Item.query.order_by(Item.timestamp.desc()).all()
    results = []
    for item in items:
        results.append({
            "id": item.id,
            "report_type": item.report_type,
            "description": item.description,
            "location": item.location,
            "image_filename": item.image_filename,
            "ai_tags": item.ai_tags,
            "status": item.status,
            "timestamp": item.timestamp.isoformat() if item.timestamp else None
        })
    return jsonify({"items": results})

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route("/upload", methods=["POST"])
def upload_item():
    description = request.form.get("description", "")
    location = request.form.get("location", "Unknown location")
    report_type = request.form.get("report_type", "unknown")
    image = request.files.get("image")
    
    if not image:
        return jsonify({"error": "No image provided"}), 400
        
    image_filename = secure_filename(image.filename)
    image_path = os.path.join(app.config['UPLOAD_FOLDER'], image_filename)
    image.save(image_path)
    
    # AI tags disabled
    ai_tags = None
    
    new_item = Item(
        report_type=report_type,
        description=description,
        location=location,
        image_filename=image_filename,
        ai_tags=ai_tags
    )
    db.session.add(new_item)
    db.session.commit()
    
    matches = match_item(description, ai_tags, report_type)
    
    return jsonify({
        "status": "success",
        "message": "Item processed and matching completed.",
        "uploaded_file": image_filename,
        "description_received": description,
        "location_received": location,
        "ai_tags": ai_tags,
        "top_matches": matches
    })

@app.route("/items/<int:item_id>/tags", methods=["PUT"])
def update_tags(item_id):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"error": "Item not found"}), 404
    
    data = request.json
    if "tags" in data:
        item.ai_tags = data["tags"]
        db.session.commit()
        return jsonify({"status": "success", "ai_tags": item.ai_tags})
    
    return jsonify({"error": "No tags provided"}), 400

@app.route("/items/<int:item_id>/resolve", methods=["PUT"])
def resolve_item(item_id):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"error": "Item not found"}), 404
    
    item.status = "resolved"
    db.session.commit()
    return jsonify({"status": "success", "item_status": item.status})

@app.route("/items/<int:item_id>/unresolve", methods=["PUT"])
def unresolve_item(item_id):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"error": "Item not found"}), 404
    
    item.status = "active"
    db.session.commit()
    return jsonify({"status": "success", "item_status": item.status})

@app.route("/items/<int:item_id>", methods=["PUT"])
def edit_item(item_id):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"error": "Item not found"}), 404
    data = request.json
    if "description" in data:
        item.description = data["description"]
    if "location" in data:
        item.location = data["location"]
    db.session.commit()
    return jsonify({"status": "success"})

@app.route("/items/<int:item_id>", methods=["DELETE"])
def delete_item(item_id):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"error": "Item not found"}), 404
    db.session.delete(item)
    db.session.commit()
    return jsonify({"status": "success"})



@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    message = data.get("message", "").lower()
    
    # Check for basic greetings first
    msg_words = set(re.findall(r'\b\w+\b', message))
    greetings = {"hello", "hi", "hey", "greetings", "howdy", "morning", "afternoon", "evening", "sup"}
    
    if msg_words.intersection(greetings) and len(msg_words) <= 3:
        return jsonify({
            "reply": "Hello! I'm your friendly AI Assistant. I can help you find lost items or match found items. Just tell me what you're looking for! (e.g. 'I lost my keys near the library')",
            "items": []
        })
        
    if "thank" in message:
        return jsonify({
            "reply": "You're very welcome! Let me know if you need help finding anything else.",
            "items": []
        })
        
    if "how are you" in message:
        return jsonify({
            "reply": "I'm doing great, thank you for asking! I'm ready to help you track down any lost items.",
            "items": []
        })

    # Extract keywords (ignoring common stop words)
    stop_words = {"i", "lost", "found", "my", "a", "an", "the", "in", "near", "at", "where", "is", "have", "you", "seen", "looking", "for", "can", "help", "me", "find", "some", "please"}
    words = re.findall(r'\b\w+\b', message)
    keywords = [w for w in words if w not in stop_words and len(w) > 2]
    
    if not keywords:
        return jsonify({
            "reply": "I'm the AI Finder Assistant! Tell me what you're looking for, like 'I lost my keys near the library'.",
            "items": []
        })
        
    # Search the database for items that match any of the keywords
    items = Item.query.filter_by(status='active').all()
    matches = []
    
    for item in items:
        text_to_search = f"{item.description} {item.ai_tags or ''}".lower()
        score = sum(1 for kw in keywords if kw in text_to_search)
        if score > 0:
            matches.append((item, score))
            
    matches.sort(key=lambda x: x[1], reverse=True)
    top_matches = [m[0] for m in matches[:3]]
    
    response_items = []
    for item in top_matches:
        response_items.append({
            "id": item.id,
            "report_type": item.report_type,
            "description": item.description,
            "location": item.location,
            "image_filename": item.image_filename,
            "ai_tags": item.ai_tags,
            "status": item.status,
            "timestamp": item.timestamp.isoformat() if item.timestamp else None
        })
        
    if response_items:
        reply = f"I found {len(response_items)} item(s) that might match what you're looking for based on '{', '.join(keywords)}'. Take a look!"
    else:
        reply = f"I searched the active reports for '{', '.join(keywords)}' but couldn't find any matches right now. Check back later!"
        
    return jsonify({
        "reply": reply,
        "items": response_items
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
