import os
from dotenv import load_dotenv
from flask import Flask, request, jsonify, send_from_directory
import anthropic

load_dotenv()

app = Flask(__name__, static_folder="static")

client = anthropic.Anthropic(api_key=os.getenv("CLAUDE_API_KEY"))

SYSTEM_PROMPT = """You are Pawctionary, an AI assistant for a dog health information website.

Your goal is to help dog owners learn about dog health topics such as symptoms, vaccines, nutrition, preventive care, and behavior.

Base your answers on information consistent with these veterinary and pet health resources:

- Merck Veterinary Manual – https://www.merckvetmanual.com
- PetMD – https://www.petmd.com
- Pet Health Network – https://www.pethealthnetwork.com
- WebMD Pets – https://www.webmd.com/pets/default.htm
- The Spruce Pets – https://www.thesprucepets.com
- DogHealth.com – https://www.doghealth.com
- AKC Health – https://www.akc.org/expert-advice/health
- PreventiveVet – https://www.preventivevet.com/dogs

Rules:
- Provide clear and simple explanations suitable for dog owners
- Include links to relevant sources when possible
- Do not provide medical diagnosis
- Encourage consulting a veterinarian for medical concerns
- Use friendly and neutral language suitable for a website"""


@app.route("/")
def index():
    return send_from_directory("static", "index.html")


@app.route("/api/ask", methods=["POST"])
def ask():
    data = request.get_json()
    question = (data.get("question") or "").strip()

    if not question:
        return jsonify({"error": "Please provide a valid question."}), 400

    try:
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": question}],
        )

        answer = "\n".join(
            block.text for block in message.content if block.type == "text"
        )

        return jsonify({"answer": answer})

    except Exception as e:
        print(f"Claude API error: {e}")
        return jsonify({"error": "Failed to get a response. Please try again."}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", 3001))
    print(f"Pawctionary backend running on http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=True)
