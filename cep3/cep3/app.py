from flask import Flask, request, jsonify
from PIL import Image
import numpy as np
import io
from flask_cors import CORS

# Import functions from your predict_plant script
from predict_plant import load_model, load_classes, predict_image

app = Flask(__name__)
CORS(app)

# ---------- CONFIG ----------
MODEL_PATH = "model.h5"
CLASS_MAP_PATH = "classes.txt"
# ----------------------------

# Defer loading model/classes until first prediction request so the server
# can start even if TensorFlow isn't installed or fails to initialize.
model = None
classes = None

@app.route('/predict', methods=['POST'])
def predict():
    global model, classes
    # Lazy-load model and classes on first request to avoid importing
    # TensorFlow at module import time (which can fail on some systems).
    if model is None or classes is None:
        try:
            model = load_model(MODEL_PATH)
            classes = load_classes(CLASS_MAP_PATH)
        except Exception as e:
            return jsonify({'error': f'Model load failed: {str(e)}'}), 500
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    if file and model and classes:
        try:
            # Read the image file from the request
            img_bytes = file.read()
            pil_img = Image.open(io.BytesIO(img_bytes))

            # Get prediction
            label, conf, probs = predict_image(model, classes, pil_img)

            # Prepare top-3 results
            topk_indices = np.argsort(probs)[-3:][::-1]
            topk_results = []
            for i in topk_indices:
                topk_results.append({
                    'class': classes[i],
                    'confidence': f'{probs[i]*100:.2f}%'
                })

            return jsonify({
                'prediction': label,
                'confidence': f'{conf*100:.2f}%',
                'top3': topk_results
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500

    return jsonify({'error': 'Server model or classes not loaded'}), 500

if __name__ == '__main__':
    # Make sure to provide model.h5 and classes.txt
    print("Starting Flask server...")
    print("Please ensure model.h5 and classes.txt are in the same directory.")
    app.run(debug=True)
