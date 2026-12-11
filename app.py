from flask import Flask, render_template, jsonify, request, session
import random

app = Flask(__name__)

# Secret key for maintaining game sessions
app.secret_key = "magic_mind_secret_key"


# Home Page
@app.route("/")
def home():
    return render_template("index.html")


# Start Game
@app.route("/start")
def start_game():

    ranks = [
        "A", "2", "3", "4", "5", "6", "7",
        "8", "9", "10", "J", "Q", "K"
    ]

    suits = ["♥", "♦", "♣", "♠"]

    cards = []

    # Create 52 playing cards
    for suit in suits:
        for rank in ranks:
            cards.append({
                "rank": rank,
                "suit": suit
            })

    # Shuffle the cards
    random.shuffle(cards)

    # Save shuffled cards
    session["cards"] = cards

    return jsonify({
        "cards": cards,
        "message": "Game started successfully!"
    })


# Reveal Selected Card
@app.route("/reveal", methods=["POST"])
def reveal_card():

    data = request.get_json(silent=True) or {}

    card_number = data.get("number")

    # Validate card number
    if (
        not isinstance(card_number, int)
        or isinstance(card_number, bool)
        or not 1 <= card_number <= 52
    ):
        return jsonify({
            "error": "Invalid card number"
        }), 400

    # Get saved shuffled cards
    cards = session.get("cards")

    if not cards or len(cards) != 52:
        return jsonify({
            "error": "Please start a new game first."
        }), 400

    # Find selected card
    selected_card = cards[card_number - 1]

    return jsonify({
        "success": True,
        "card": selected_card,
        "message": "Magic successful!"
    })


# Run Application
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
