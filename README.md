# ✍️ Handwritten Character Recognition Using CNN

## CodeAlpha Machine Learning Internship Project

### 👨‍💻 Developed By
Ganesh Yadav

---

## 📌 Project Overview

This project recognizes handwritten digits from 0 to 9 using a Convolutional Neural Network (CNN).

The model is trained using the MNIST handwritten digit dataset and evaluated on unseen test images.

---

## 🎯 Objective

The main objective of this project is to build a Deep Learning model capable of identifying handwritten digits accurately from image data.

---

## 🛠️ Technologies Used

- Python
- TensorFlow
- Keras
- NumPy
- Matplotlib
- Scikit-learn
- Google Colab

---

## 📊 Dataset

The project uses the **MNIST handwritten digit dataset**.

The dataset contains:

- 60,000 training images
- 10,000 testing images
- Image size: 28 × 28 pixels
- 10 classes: digits 0–9
- Grayscale images

---

## 🧠 Model Architecture

The Convolutional Neural Network consists of:

1. Convolutional Layer – 32 filters
2. Max Pooling Layer
3. Convolutional Layer – 64 filters
4. Max Pooling Layer
5. Flatten Layer
6. Dense Layer – 128 neurons
7. Output Layer – 10 neurons with Softmax activation

---

## ⚙️ Project Workflow

1. Load the MNIST dataset
2. Visualize handwritten digit images
3. Normalize pixel values
4. Reshape images for CNN input
5. Build the CNN model
6. Compile the model
7. Train the model
8. Evaluate model performance
9. Predict handwritten digits
10. Save the trained model

---

## 📈 Model Performance

| Metric | Result |
|---|---:|
| Test Accuracy | **99.16%** |
| Test Loss | **0.0298** |
| Training Epochs | **5** |

---

## 💾 Saved Model

The trained CNN model is saved as:

`handwritten_character_model.keras`

---

## 👨‍💻 Author

**Ganesh Yadav**

CodeAlpha Machine Learning Internship Project
