# InkVision AI · Handwritten Digit Recognition

**Ganesh Yadav — CodeAlpha Machine Learning Internship**

A browser application for drawing or uploading a single handwritten digit and running the original MNIST convolutional neural network. The original notebook and trained Keras model are preserved unchanged.

## Features

- Interactive mouse, pen or touch drawing canvas; clear and draw again
- PNG/JPEG/WebP uploads, automatic polarity detection and aspect-ratio-preserving 28 × 28 preprocessing
- Digit prediction, preview of the actual normalized model input and scores for all ten classes
- Responsive workspace, input validation and model card

## Run locally

Use Python 3.11 or 3.12. From the repository root:
```bash
python -m venv .venv
```
Activate: Windows PowerShell `.venv\Scripts\Activate.ps1`; Windows CMD `.venv\Scripts\activate.bat`; macOS/Linux `source .venv/bin/activate`.

```bash
python -m pip install -r requirements-app.txt
python app.py
```
Open **http://127.0.0.1:8002**. The model runs locally, on CPU if no supported GPU is present. No API key needed.

## Model card

| Detail | Original project |
|---|---|
| Dataset | MNIST: 60,000 train / 10,000 test images |
| Architecture | Conv2D ×2, MaxPooling ×2, Flatten, Dense(128), Dense(10) with softmax |
| Input | (28,28,1), values 0–1 |
| Historical accuracy | 99.16% |
| Historical loss | 0.0298 |

The original notebook also used its test set for validation. The reported MNIST result is not an independently measured accuracy for freehand web drawings. The original classifier recognizes **only digits 0–9**, not letters, words, multiple digits or arbitrary images. Scores are not guarantees.

## Project files

- `app.py`: Flask app, original Keras inference, image preprocessing.
- `templates/`, `static/`: drawing workspace, upload, score chart, responsive UI.
- `handwritten_character_model.keras`: unchanged trained model.
- `Handwritten_Character_Recognition.ipynb`: original training/evaluation notebook.
- `requirements-app.txt`: dependencies pinned to TensorFlow 2.20.
- `tests/test_app.py`: original-model inference smoke test, polarity and blank-image tests.

Run tests:
```bash
python -m unittest discover -s tests -v
```

Future work: collect real-world handwritten digits, test preprocessing on a held-out set, and train a separate alphabet model (e.g. EMNIST). No alphabet support is claimed for the current model.

Original project: Ganesh Yadav | CodeAlpha Machine Learning Internship.
