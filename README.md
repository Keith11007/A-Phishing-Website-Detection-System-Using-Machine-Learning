# Phishing Website Detection System Using Machine Learning

A machine-learning-based phishing website detection system that analyzes URLs and classifies them as legitimate or potentially malicious. The system combines a Flask REST API with a Chrome browser extension for real-time phishing detection.

## Overview

Phishing websites are designed to deceive users into providing sensitive information such as passwords, banking credentials, and personal data.

This project uses machine learning to identify suspicious URL patterns. URLs are converted into numerical features using **TF-IDF character n-grams (3–5)** and classified using a **Random Forest** model.

The system includes:

- Machine learning-based URL classification
- Flask REST API
- Chrome Manifest V3 extension
- Real-time URL detection
- Phishing warning interface
- Allowlist and blacklist management
- Detection history

## Machine Learning

The model was trained using a dataset containing approximately **1.4 million labelled URLs**, classified as either legitimate (`good`) or phishing (`bad`).

### Feature Extraction

TF-IDF character n-grams are used to capture patterns within URLs, including:

- URL structure
- Character sequences
- Special characters
- Domain patterns
- Subdomains
- Suspicious strings
- TLD patterns

### Classification

A Random Forest classifier with approximately **200 estimators** is used for classification.

The model achieved a reported accuracy of approximately **96%**.

### Model and Notebook

The trained model and machine-learning notebook are hosted on Kaggle because the model files are too large to store directly on GitHub.

**Kaggle Collection:**  
https://www.kaggle.com/work/collections/18931817

**Kaggle Profile:**  
https://www.kaggle.com/keith1107/

Download the required model files from the Kaggle collection and place them in the `backend` directory before running the application.

## System Architecture

```text
Chrome Extension
       |
       v
   Flask API
       |
       v
TF-IDF Vectorizer
       |
       v
 Random Forest
       |
       v
Prediction
   /       \
Good       Bad
 |          |
Allow     Warning
```

## Project Structure

```text
A-Phishing-Website-Detection-System-Using-Machine-Learning/
│
├── backend/
│   ├── app.py
│   ├── allowlist.json
│   ├── blacklist.json
│   ├── history.json
│   ├── requirements.txt
│   └── tokenizer.pkl
│
├── frontend/
│   ├── icons/
│   ├── styles/
│   ├── background.js
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   ├── warning.html
│   └── warning.js
│
└── README.md
```

## Technologies

- Python
- Flask
- Scikit-learn
- Random Forest
- TF-IDF
- Pandas
- NumPy
- HTML
- CSS
- JavaScript
- Chrome Manifest V3

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Keith11007/A-Phishing-Website-Detection-System-Using-Machine-Learning.git
cd A-Phishing-Website-Detection-System-Using-Machine-Learning
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
```

Windows:

```powershell
venv\Scripts\activate
```

Linux/macOS:

```bash
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Download the model

Download the trained model and required files from the Kaggle collection:

https://www.kaggle.com/work/collections/18931817

Place the required files inside:

```text
backend/
```

### 5. Run the backend

```bash
python app.py
```

The API will run at:

```text
http://localhost:5000
```

### 6. Install the Chrome Extension

1. Open Chrome.
2. Go to `chrome://extensions/`.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Select the project's `frontend` directory.

## How It Works

1. A user visits a website.
2. The Chrome extension obtains the URL.
3. The URL is sent to the Flask API.
4. The URL is transformed using the TF-IDF vectorizer.
5. The Random Forest model generates a prediction.
6. The extension receives the result.
7. Legitimate URLs are allowed to continue.
8. Suspicious URLs trigger a warning.
9. Detection results can be stored in the history.

## Limitations

The current system primarily relies on URL-based features. Sophisticated phishing websites may therefore evade detection.

For a production system, the model could be enhanced with:

- Domain reputation
- DNS information
- WHOIS/domain age
- SSL certificate analysis
- Threat intelligence feeds
- Website content analysis
- Continuous model retraining

## Future Improvements

- Improve model evaluation using precision, recall and F1-score.
- Add real-time threat intelligence.
- Implement automated model retraining.
- Add domain and certificate analysis.
- Improve browser protection and user interface.
- Deploy the backend as a cloud service.

## Author

**Chilton Keith**

Cybersecurity & Computer Networks

[Kaggle Profile](https://www.kaggle.com/keith1107/)

[GitHub Repository](https://github.com/Keith11007/A-Phishing-Website-Detection-System-Using-Machine-Learning)
