from flask import Flask, render_template, request, jsonify
import joblib
import pandas as pd

app = Flask(__name__)

model = joblib.load("model.pkl")
vectorizer = joblib.load("vectorizer.pkl")


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    text = request.form.get("email", "").strip()

    if not text:
        return jsonify({"error": "Email text is empty"}), 400

    vec = vectorizer.transform([text])
    category = model.predict(vec)[0]

    return jsonify({
        "text": text,
        "category": category
    })


@app.route("/upload", methods=["POST"])
def upload():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    emails = []

    try:
        if file.filename.lower().endswith(".csv"):
            df = pd.read_csv(file)

            if "text" not in df.columns:
                return jsonify({"error": "CSV file must contain a 'text' column"}), 400

            emails = df["text"].dropna().astype(str).tolist()

        elif file.filename.lower().endswith(".txt"):
            content = file.read().decode("utf-8", errors="ignore")
            emails = [line.strip() for line in content.splitlines() if line.strip()]

        else:
            return jsonify({"error": "Only CSV and TXT files are supported"}), 400

        results = []

        for email in emails:
            vec = vectorizer.transform([email])
            category = model.predict(vec)[0]
            results.append({
                "text": email,
                "category": category
            })

        return jsonify(results)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)