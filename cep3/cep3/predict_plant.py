import argparse
import numpy as np
from PIL import Image
import cv2
import sys

# ---------- CONFIG ----------
MODEL_PATH = "model.h5"   # place your pretrained Keras model here
CLASS_MAP_PATH = "classes.txt"  # one label per line, index order must match model output
IMG_SIZE = (224, 224)     # change if your model expects different size
# ----------------------------

def load_model(path):
    try:
        # Import TensorFlow only when loading the model so importing this
        # module doesn't require TensorFlow to be present.
        import tensorflow as tf
        model = tf.keras.models.load_model(path)
    except Exception as e:
        print("Error loading model:", e)
        sys.exit(1)
    return model

def load_classes(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            classes = [line.strip() for line in f if line.strip()]
    except Exception as e:
        print("Error loading classes file:", e)
        classes = None
    return classes

def preprocess_pil(img: Image.Image, size):
    img = img.convert("RGB").resize(size, Image.BILINEAR)
    arr = np.array(img) / 255.0
    arr = np.expand_dims(arr, 0).astype(np.float32)
    return arr

def predict_image(model, classes, pil_image):
    x = preprocess_pil(pil_image, IMG_SIZE)
    preds = model.predict(x)[0]
    if preds.max() > 1.0 or preds.min() < 0:
        # TensorFlow may not be available in all environments; import
        # locally only when needed.
        import tensorflow as tf
        probs = tf.nn.softmax(preds).numpy()
    else:
        probs = preds
    idx = int(np.argmax(probs))
    conf = float(probs[idx])
    label = classes[idx] if classes else str(idx)
    return label, conf, probs

def capture_from_webcam(index=0):
    cap = cv2.VideoCapture(index)
    if not cap.isOpened():
        print("Cannot open webcam")
        sys.exit(1)
    print("Press SPACE to capture, ESC to exit")
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        cv2.imshow("Webcam - press SPACE to capture", frame)
        k = cv2.waitKey(1)
        if k % 256 == 27:  # ESC
            break
        elif k % 256 == 32:  # SPACE
            img = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            cap.release()
            cv2.destroyAllWindows()
            return Image.fromarray(img)
    cap.release()
    cv2.destroyAllWindows()
    sys.exit(0)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--img", type=str, help="Path to image file")
    parser.add_argument("--webcam", type=int, help="Use webcam index (e.g. 0)")
    args = parser.parse_args()

    model = load_model(MODEL_PATH)
    classes = load_classes(CLASS_MAP_PATH)

    if args.webcam is not None:
        pil_img = capture_from_webcam(args.webcam)
    elif args.img:
        pil_img = Image.open(args.img)
    else:
        print("Provide --img path/to/file.jpg or --webcam 0")
        sys.exit(1)

    label, conf, probs = predict_image(model, classes, pil_img)
    print(f"Prediction: {label}  — confidence: {conf*100:.2f}%")

    topk = np.argsort(probs)[-3:][::-1]
    if classes:
        print("Top-3:")
        for i in topk:
            print(f"  {classes[i]} : {probs[i]*100:.2f}%")
    else:
        print("Top-3 indices:", topk)

if __name__ == "__main__":
    main()
