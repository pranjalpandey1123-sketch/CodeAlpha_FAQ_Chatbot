import re
from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

# Load FAQ database
with open("faqs.json", "r", encoding="utf-8") as file:
    faq_data = json.load(file)

faqs = faq_data["faqs"]


@app.route("/")
def home():
    return "AI FAQ Chatbot Backend is Running!"


@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json()

    if not data or "message" not in data:
        return jsonify({"error": "Message is required"}), 400

    user_message = data["message"].lower().strip()

    if not user_message:
        return jsonify({"error": "Please enter a message"}), 400

    # Smart FAQ Matching
    stop_words = {
        "what", "is", "the", "a", "an", "of",
        "to", "for", "in", "on", "about",
        "tell", "me", "explain", "define"
    }

    aliases = {
        "ai": "artificial intelligence",
        "ml": "machine learning",
        "nlp": "natural language processing"
    }

    def expand_terms(text):
        for short, full in aliases.items():
            text = re.sub(
                r"\b" + short + r"\b",
                full,
                text
            )
        return text

    user_text = expand_terms(user_message)

    user_words = set(user_text.split()) - stop_words

    best_faq = None
    best_score = 0

    for faq in faqs:
        question = expand_terms(faq["question"].lower())
        faq_words = set(question.replace("?", "").split()) - stop_words

        if not user_words:
            continue

        common_words = user_words.intersection(faq_words)
        score = len(common_words) / len(user_words)

        if score > best_score:
            best_score = score
            best_faq = faq

    if best_faq and best_score >= 0.5:
        return jsonify({
            "reply": best_faq["answer"]
        })
    return jsonify({
        "reply": "Sorry, I couldn't understand your question. Please ask something related to Artificial Intelligence."
    })
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
