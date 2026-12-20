"""InkVision AI: original MNIST CNN inference."""
from functools import lru_cache
from pathlib import Path
from io import BytesIO
import base64
import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError
from flask import Flask, request, jsonify, render_template
ROOT = Path(__file__).resolve().parent
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 16_000_000

@lru_cache(maxsize=1)
def get_model():
    from tensorflow import keras
    model = keras.models.load_model(ROOT / "handwritten_character_model.keras", compile=False)
    if tuple(model.input_shape[1:]) != (28, 28, 1) or model.output_shape[-1] != 10:
        raise RuntimeError("Unexpected model schema")
    return model

def preprocess(source):
    with Image.open(source) as im:
        if im.width * im.height > 16_000_000:
            raise ValueError("Image is too large.")
        if im.format not in ("PNG", "JPEG", "WEBP"):
            raise ValueError("Use PNG, JPEG or WebP.")
        im = ImageOps.exif_transpose(im).convert("RGBA")
        background = Image.new("RGBA", im.size, "white")
        background.alpha_composite(im)
        gray = background.convert("L")
        gray.thumbnail((1024, 1024))
    arr = np.asarray(gray, dtype=np.uint8)
    border = np.concatenate((arr[0], arr[-1], arr[:, 0], arr[:, -1]))
    # MNIST uses light ink on black background. Infer polarity from border pixels.
    if np.median(border) > 127:
        gray = ImageOps.invert(gray)
    a = np.asarray(gray)
    mask = a > 35
    if mask.sum() < max(8, a.size * 0.0005) or mask.mean() > 0.9:
        raise ValueError("Draw or upload a single visible digit on a plain background.")
    yy, xx = np.where(mask)
    crop = gray.crop((int(xx.min()), int(yy.min()), int(xx.max()+1), int(yy.max()+1)))
    crop.thumbnail((20,20), Image.Resampling.LANCZOS)
    if max(crop.size) < 20:
        scale = 20/max(crop.size)
        crop = crop.resize((max(1,round(crop.width*scale)), max(1,round(crop.height*scale))),Image.Resampling.LANCZOS)
    canvas = Image.new("L", (28,28))
    canvas.paste(crop, ((28-crop.width)//2,(28-crop.height)//2))
    pixels = np.asarray(canvas,dtype=np.float32)/255.0
    b=BytesIO();canvas.save(b, format="PNG")
    return pixels.reshape(1,28,28,1), base64.b64encode(b.getvalue()).decode("ascii")

@app.errorhandler(413)
def too_large(_error):
    return jsonify(error="The uploaded request is too large."), 413

@app.get("/")
def index():
    return render_template("index.html", name="InkVision AI", theme="digit", symbol="✎", category="Computer vision / MNIST", heading="Turn handwriting into a digit", description="Draw a single digit or upload an image to see your original convolutional neural network classify it.", architecture="CNN · 10 classes", dataset="MNIST · 28 × 28 grayscale", notice="Recognizes isolated digits 0–9 only, not letters or multi-digit numbers. Confidence is a model score and may be wrong on unusual handwriting.", input_title="Draw or upload", input_subtitle="One digit, large, centered, with a plain background.", result_title="Recognition result", result_subtitle="Prediction and all ten model scores.", empty_text="Draw a digit on the canvas or upload a supported image.", model_summary="Two convolutional blocks followed by dense layers; original MNIST normalization.", metrics=[("99.16%","Reported MNIST accuracy"),("10","Digit classes"),("28 × 28","Input pixels")], model_note="Accuracy is reported by the original notebook on MNIST, which was also used as validation data. Real-world handwriting may differ.")

@app.post("/predict")
def predict():
    image = request.files.get("image")
    if not image:
        return jsonify(error="Select an image or draw a digit first."),400
    try:
        tensor, preview=preprocess(image.stream)
    except (ValueError, UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        return jsonify(error="Invalid or unsuitable image. Draw a single digit or use PNG, JPEG or WebP."),400
    try:
        scores=np.asarray(get_model().predict(tensor,verbose=0))[0]
        digit=int(np.argmax(scores))
        return jsonify(label=digit, scores=[{"label":str(i),"value":float(x)} for i,x in enumerate(scores)], preview=preview)
    except Exception:
        app.logger.exception("Model inference failed")
        return jsonify(error="Model unavailable. Check the original Keras file and dependencies."),503

if __name__ == "__main__":
    app.run(host="127.0.0.1",port=8002,debug=False)
