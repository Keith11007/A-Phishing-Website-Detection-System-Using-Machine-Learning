# 🛡️ Phishing Website Detection System Using Machine Learning

A machine-learning-powered phishing website detection system designed to identify potentially malicious URLs and protect users from phishing attacks through real-time URL analysis and a browser extension.

![Python](https://img.shields.io/badge/Python-3.x-blue?logo=python)
![Flask](https://img.shields.io/badge/Flask-Backend-black?logo=flask)
![Scikit--learn](https://img.shields.io/badge/Scikit--learn-Machine%20Learning-orange?logo=scikit-learn)
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-yellow?logo=googlechrome)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

---

## 📌 Overview

Phishing is one of the most common forms of cybercrime and involves attackers creating deceptive websites or URLs designed to trick users into revealing sensitive information such as usernames, passwords, banking credentials, and personal information.

Traditional phishing protection methods often rely heavily on known malicious URL databases and manually maintained blocklists. While these approaches are useful, they can struggle to detect newly created phishing websites that have not yet been reported.

This project addresses the problem by using **machine learning to classify URLs based on their characteristics**.

The system consists of:

- A machine-learning classification model
- A Python Flask backend
- A URL vectorization pipeline
- A Chrome browser extension
- Allowlist and blacklist management
- URL detection history
- A warning/interstitial interface
- Real-time communication between the browser extension and the detection API

The browser extension sends URLs to the local Flask API, where the machine-learning model evaluates the URL and returns a classification indicating whether it is likely to be legitimate or phishing.

---

# 🎯 Project Objectives

The main objective of this project is to develop an automated system capable of detecting potentially malicious websites using machine learning.

### Specific objectives

1. Develop a machine-learning model capable of classifying URLs as legitimate or phishing.
2. Extract meaningful patterns from URLs without relying exclusively on website content.
3. Build a backend API for real-time URL classification.
4. Develop a browser extension that integrates the detection system directly into the user's browsing experience.
5. Provide users with warnings when potentially malicious URLs are detected.
6. Maintain a history of detected URLs.
7. Allow users to manage trusted URLs through an allowlist.
8. Provide blacklist management for known or manually flagged URLs.
9. Create a modular architecture that can be extended with additional threat intelligence and detection techniques.

---

# 🚨 Problem Statement

Phishing websites continue to pose a significant cybersecurity threat because attackers can rapidly create deceptive domains and URLs that imitate legitimate services.

A major challenge is that newly generated phishing websites may not yet appear in traditional reputation-based databases. This creates a detection gap between the creation of a malicious website and the time it becomes known to security providers.

There is therefore a need for a detection mechanism that can analyze the characteristics of a URL itself and identify suspicious patterns before relying solely on previously reported threats.

This project proposes a machine-learning-based phishing URL detection system that analyzes URL patterns and integrates the resulting classifier into a browser extension for real-time protection.

---

# 💡 Solution

The proposed system uses **machine learning and URL-based text classification** to determine whether a URL is likely to be legitimate or malicious.

The URL is transformed into numerical features using **TF-IDF character n-grams**, allowing the model to learn patterns commonly associated with phishing URLs.

A **Random Forest classifier** is then used to classify the transformed URL.

The general workflow is:

```text
                    User visits website
                           │
                           ▼
                  Chrome Extension
                           │
                           ▼
                    Extract URL
                           │
                           ▼
                 Flask REST API
                           │
                           ▼
                  URL Preprocessing
                           │
                           ▼
               TF-IDF Vectorization
                           │
                           ▼
                Random Forest Model
                           │
                           ▼
                 Prediction / Score
                    ┌──────┴──────┐
                    │             │
                  GOOD           BAD
                    │             │
                    ▼             ▼
              Allow access     Warning /
                              Interstitial
                    │             │
                    └──────┬──────┘
                           ▼
                    Detection History
```

---

# 🧠 Machine Learning Approach

## Dataset

The project uses a large URL dataset containing approximately **1.4 million labelled URLs**.

Each URL is associated with a classification indicating whether it is:

- `good` — legitimate URL
- `bad` — phishing/malicious URL

The large dataset provides the model with a broad range of URL patterns from both legitimate and malicious websites.

---

# 🔎 URL-Based Feature Representation

Rather than depending entirely on the content of a website, the system focuses on patterns contained within the URL itself.

Examples of potentially useful characteristics include:

- URL length
- Number of special characters
- Presence of suspicious symbols
- Domain structure
- Top-level domain (TLD)
- HTTPS usage
- Subdomain patterns
- Redirection-related patterns
- Character sequences
- Suspicious words or tokens
- Domain-related patterns

This approach has the advantage of allowing the system to make a prediction from the URL without necessarily downloading or rendering the website itself.

---

# 🔤 TF-IDF Character N-Grams

The project uses **TF-IDF character n-grams** to represent URLs as numerical vectors.

Character n-grams are particularly useful for URL classification because phishing URLs frequently contain unusual character combinations, domain manipulations, misspellings, and deceptive strings.

The model uses character sequences in the **3–5 character range**.

For example, a URL can be represented using overlapping character sequences such as:

```text
http://example.com
```

Possible character patterns include:

```text
htt
ttp
tp:
p:/
://
/ex
exa
xam
...
```

TF-IDF assigns numerical importance to these patterns based on how frequently they occur across the training data.

This allows the machine-learning model to learn subtle differences between legitimate and malicious URL structures.

---

# 🌲 Random Forest Classifier

The classification stage uses a **Random Forest classifier**.

Random Forest is an ensemble learning algorithm that combines multiple decision trees to produce a final prediction.

In this project, the Random Forest model is configured with approximately **200 estimators**.

The model produces a probability score representing how strongly the URL is associated with the malicious class.

The application then applies a classification threshold:

```text
Probability > 0.5  →  BAD
Probability ≤ 0.5  →  GOOD
```

This makes it possible for the system to return both a classification and an associated prediction score.

---

# 📊 Model Performance

The model achieved a reported classification accuracy of approximately:

## **96% Accuracy**

The result demonstrates that URL-based machine learning can provide an effective mechanism for identifying phishing URLs.

However, accuracy alone is not sufficient when evaluating cybersecurity detection systems. Future evaluation should also consider:

- Precision
- Recall
- F1-score
- False-positive rate
- False-negative rate
- ROC-AUC
- Confusion matrix

This is particularly important because failing to detect a phishing website can have significantly greater consequences than incorrectly flagging a legitimate website.

---

# 🏗️ System Architecture

The project follows a client-server architecture.

```text
┌──────────────────────────────────────────────┐
│              Google Chrome Browser           │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │        ShieldGuard Extension           │  │
│  │                                        │  │
│  │ Popup │ Background │ Warning │ History │  │
│  └───────────────────────┬────────────────┘  │
└──────────────────────────┼───────────────────┘
                           │
                           │ HTTP/JSON
                           ▼
┌──────────────────────────────────────────────┐
│              Flask Backend API               │
│                                              │
│  URL Validation                              │
│  Allowlist Management                        │
│  Blacklist Management                        │
│  History Management                          │
│  Prediction Endpoint                         │
└──────────────────────────┬───────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────┐
│          Machine Learning Pipeline            │
│                                              │
│       TF-IDF Vectorizer                      │
│              │                               │
│              ▼                               │
│       Random Forest Model                    │
│              │                               │
│              ▼                               │
│        GOOD / BAD Prediction                 │
└──────────────────────────────────────────────┘
```

---

# 🧩 Main Components

## 1. Machine Learning Model

The trained classifier is responsible for identifying whether a URL is likely to be legitimate or malicious.

The model is loaded using Python's `pickle` serialization mechanism.

The backend expects the trained model to be stored as:

```text
backend/model.pkl
```

The URL vectorizer is stored as:

```text
backend/tokenizer.pkl
```

---

## 2. Flask Backend

The backend is implemented using **Flask**.

It provides REST API endpoints used by the browser extension.

The backend is responsible for:

- Loading the trained model
- Loading the URL vectorizer
- Receiving URLs
- Transforming URLs into model-compatible features
- Generating predictions
- Managing allowlisted URLs
- Managing blacklisted URLs
- Recording detection history
- Returning JSON responses to the browser extension

The backend is configured to run on:

```text
http://localhost:5000
```

or:

```text
http://127.0.0.1:5000
```

---

# 🔌 API Endpoints

## Health Check

### `GET /`

Used to verify that the backend is running and determine whether the model and vectorizer were successfully loaded.

Example response:

```json
{
  "status": "ok",
  "model_loaded": true,
  "vectorizer_loaded": true
}
```

---

## URL Prediction

### `POST /api/check_url`

The main prediction endpoint.

### Request

```json
{
  "url": "https://example.com"
}
```

### Response

```json
{
  "url": "https://example.com",
  "prediction": 0.03,
  "label": "good",
  "allowlisted": false
}
```

For a potentially malicious URL:

```json
{
  "url": "http://suspicious-example.com",
  "prediction": 0.94,
  "label": "bad",
  "allowlisted": false
}
```

---

# 📋 Allowlist

The system provides an allowlist for trusted URLs.

Allowlisted URLs can bypass the machine-learning prediction process.

### Retrieve allowlist

```http
GET /allowlist
```

### Add URL

```http
POST /allowlist
```

Example:

```json
{
  "url": "https://example.com"
}
```

### Remove URL

```http
POST /allowlist/remove
```

---

# 🚫 Blacklist

The application also provides blacklist management.

### Retrieve blacklist

```http
GET /blacklist
```

### Add URL

```http
POST /blacklist
```

Example:

```json
{
  "url": "http://malicious-example.com"
}
```

### Remove URL

```http
POST /blacklist/remove
```

The blacklist is persisted in:

```text
backend/blacklist.json
```

---

# 🕒 Detection History

The system maintains a history of URL detections.

History entries contain:

- URL
- Prediction score
- Timestamp

Example:

```json
{
  "url": "http://suspicious-example.com",
  "score": 0.91,
  "ts": 1750000000000
}
```

The history can be retrieved using:

```http
GET /history
```

It can also be cleared using:

```http
POST /history
```

with:

```json
{
  "clear": true
}
```

History is stored locally in:

```text
backend/history.json
```

---

# 🌐 Chrome Browser Extension

The frontend is implemented as a **Chrome Manifest V3 extension**.

The extension is called:

> **ShieldGuard — Ad + Blocker**

Its primary purpose is to integrate the machine-learning detection system directly into the browser.

The extension uses a background service worker and communicates with the Flask backend running locally.

The Manifest V3 configuration includes permissions such as:

- `storage`
- `tabs`
- `activeTab`
- `scripting`
- `alarms`

It also allows communication with the local Flask server.

---

# 🖥️ Extension Features

### 🔍 URL Detection

The extension monitors URLs and communicates with the backend to determine whether a website is potentially malicious.

### ⚠️ Warning Interface

Potentially dangerous websites can trigger a warning/interstitial interface before the user proceeds.

### 🟢 Allowlist

Users can manage trusted websites that should not be flagged.

### 🔴 Blacklist

Users can maintain a list of websites they consider malicious or unwanted.

### 🕒 History

Users can review URLs that have previously been detected.

### 🧩 Popup Interface

The extension includes a browser popup for interacting with the system.

---

# 📁 Project Structure

```text
A-Phishing-Website-Detection-System-Using-Machine-Learning/
│
├── backend/
│   ├── app.py
│   ├── allowlist.json
│   ├── blacklist.json
│   ├── history.json
│   ├── requirements.txt
│   ├── tokenizer.pkl
│   └── model.pkl
│
├── frontend/
│   ├── icons/
│   │
│   ├── styles/
│   │
│   ├── allowlist.html
│   ├── allowlist.js
│   ├── background.js
│   ├── blacklist.html
│   ├── blacklist.js
│   ├── history.html
│   ├── history.js
│   ├── interstitial.html
│   ├── interstitial.js
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   ├── warning.html
│   └── warning.js
│
├── .gitignore
└── README.md
```

---

# ⚙️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Machine-learning and backend development |
| Flask | REST API backend |
| Flask-CORS | Cross-origin communication |
| NumPy | Numerical processing |
| Pandas | Data processing |
| Scikit-learn | Machine learning and TF-IDF vectorization |
| Random Forest | URL classification |
| TF-IDF | URL feature representation |
| HTML | Browser extension interfaces |
| CSS | Extension styling |
| JavaScript | Extension functionality |
| Chrome Manifest V3 | Browser extension architecture |
| Pickle | Model and vectorizer serialization |
| JSON | Allowlist, blacklist and history persistence |

The backend dependencies are defined in `backend/requirements.txt`.

---

# 🚀 Installation

## Prerequisites

Before running the project, make sure you have:

- Python 3.x
- Google Chrome
- Git
- pip

---

## 1. Clone the Repository

```bash
git clone https://github.com/Keith11007/A-Phishing-Website-Detection-System-Using-Machine-Learning.git
```

Navigate into the project:

```bash
cd A-Phishing-Website-Detection-System-Using-Machine-Learning
```

---

# 🐍 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

### Windows

```powershell
python -m venv venv
```

Activate it:

```powershell
venv\Scripts\activate
```

### Linux/macOS

```bash
python3 -m venv venv
source venv/bin/activate
```

---

# 📦 3. Install Dependencies

Install the required Python packages:

```bash
pip install -r requirements.txt
```

The current backend requirements include Flask, Flask-CORS, NumPy, Pandas, and Scikit-learn.

---

# 🤖 4. Add the Trained Model

The backend expects two serialized machine-learning components:

```text
model.pkl
tokenizer.pkl
```

Place them inside:

```text
backend/
```

The backend loads them when `app.py` starts.

> **Important:** The current GitHub repository contains `tokenizer.pkl`, while `app.py` expects `model.pkl`. If the model file is intentionally excluded because of its size or Git configuration, download/copy the trained model into the backend directory before running the application.

---

# ▶️ 5. Start the Flask Server

From the `backend` directory:

```bash
python app.py
```

The server will start on:

```text
http://localhost:5000
```

You should see output indicating that the model and vectorizer have been loaded successfully.

Test the server by opening:

```text
http://localhost:5000/
```

A successful response should look similar to:

```json
{
  "status": "ok",
  "model_loaded": true,
  "vectorizer_loaded": true
}
```

---

# 🌐 6. Install the Chrome Extension

Open Google Chrome and navigate to:

```text
chrome://extensions/
```

Enable:

> **Developer mode**

Select:

> **Load unpacked**

Navigate to the project's:

```text
frontend/
```

directory.

Select the folder.

The ShieldGuard extension should now appear in Chrome.

The extension uses Manifest V3 and a background service worker defined in `background.js`.

---

# 🧪 Testing the System

Once both the backend and extension are running:

1. Open Google Chrome.
2. Visit a website.
3. The extension obtains the URL.
4. The URL is sent to the Flask API.
5. The backend checks whether the URL is allowlisted.
6. If it is not allowlisted, the URL is transformed using the stored vectorizer.
7. The Random Forest model generates a prediction.
8. The backend returns the classification.
9. The extension responds according to the result.
10. Suspicious URLs can be recorded in the detection history.

---

# 🔄 Detection Workflow

```text
User enters/visits URL
          │
          ▼
Chrome Extension
          │
          ▼
Check Allowlist
     ┌────┴────┐
     │         │
   Found     Not Found
     │         │
     ▼         ▼
  Trusted   Flask API
              │
              ▼
        TF-IDF Vectorizer
              │
              ▼
       Random Forest
              │
              ▼
       Prediction Score
          ┌───┴───┐
          │       │
       GOOD      BAD
          │       │
          ▼       ▼
       Continue  Warning
          │       │
          └───┬───┘
              ▼
           History
```

---

# 🔐 Security Considerations

This project is intended as a cybersecurity research and educational system.

The detection model should not be treated as an absolute guarantee that a website is safe.

Machine-learning-based URL classification can produce:

### False Positives

A legitimate URL may be incorrectly classified as malicious.

### False Negatives

A phishing URL may be incorrectly classified as legitimate.

This is particularly important because attackers continuously modify URL structures to evade detection systems.

For production deployment, the system should therefore be combined with additional security controls such as:

- Domain reputation services
- DNS reputation
- Certificate validation
- Threat intelligence feeds
- WHOIS/domain-age information
- URL sandboxing
- Website-content analysis
- Safe Browsing APIs
- Continuous model retraining
- Real-time phishing feeds

---

# ⚠️ Limitations

The current implementation has several limitations.

### 1. URL-only analysis

The primary classification is based on the URL rather than complete webpage content.

A sophisticated phishing website with a convincing URL may therefore be difficult to identify.

### 2. Model dependency

The backend requires the trained model and vectorizer to be available locally.

### 3. Local backend

The current configuration communicates with a Flask server running on:

```text
localhost:5000
```

This means the system is primarily designed for local testing and development.

### 4. Static model

The model does not automatically retrain itself when new phishing URLs are discovered.

### 5. Potential adversarial URLs

Attackers may intentionally construct URLs designed to resemble legitimate URLs or evade learned character patterns.

### 6. Limited reputation intelligence

The current implementation does not rely on a live external threat-intelligence service for every URL.

---

# 🔮 Future Improvements

Several improvements could make the system more effective and suitable for production deployment.

## Machine Learning Improvements

- Compare Random Forest with XGBoost and LightGBM.
- Evaluate Logistic Regression, SVM, and neural-network models.
- Experiment with Bi-LSTM and Transformer-based URL classification.
- Use ensemble models.
- Perform hyperparameter optimization.
- Address class imbalance.
- Perform cross-validation.
- Add precision, recall, F1-score, ROC-AUC and confusion-matrix analysis.
- Implement automated model retraining.

---

## Feature Engineering Improvements

Additional features could include:

- Domain age
- WHOIS information
- DNS records
- IP reputation
- Number of redirects
- SSL certificate information
- TLD reputation
- Domain entropy
- Subdomain count
- URL shortening detection
- Number of embedded IP addresses
- Suspicious keyword detection
- Homograph/IDN detection

---

## Threat Intelligence Integration

Future versions could integrate external threat intelligence sources to complement the machine-learning model.

Possible sources include:

- URL reputation databases
- Malware/phishing feeds
- DNS reputation
- IP reputation services
- Domain reputation services

A hybrid architecture could combine:

```text
Machine Learning
       +
Threat Intelligence
       +
URL Heuristics
       +
Domain Reputation
       =
Stronger Detection
```

---

# 🧪 Recommended Evaluation

For a more comprehensive evaluation, future experiments should measure:

| Metric | Purpose |
|---|---|
| Accuracy | Overall classification correctness |
| Precision | How many predicted phishing URLs are actually phishing |
| Recall | How many actual phishing URLs are detected |
| F1-Score | Balance between precision and recall |
| ROC-AUC | Overall discrimination capability |
| False Positive Rate | Legitimate URLs incorrectly blocked |
| False Negative Rate | Phishing URLs incorrectly allowed |

A confusion matrix should also be included:

```text
                     Actual
                 Good       Bad
              ┌─────────┬─────────┐
Predicted Good│   TN    │   FN    │
              ├─────────┼─────────┤
Predicted Bad │   FP    │   TP    │
              └─────────┴─────────┘
```

For a phishing detection system, reducing **false negatives** is particularly important because undetected phishing websites can expose users to credential theft and other attacks.

---

# 📚 Project Use Cases

The system can be used for:

- Cybersecurity research
- Machine-learning experimentation
- Phishing detection research
- Security awareness demonstrations
- Browser security experimentation
- Academic projects
- URL classification research
- Security engineering portfolios

---

# 👨‍💻 Skills Demonstrated

This project demonstrates practical experience in:

### Cybersecurity

- Phishing detection
- Web security
- Threat detection
- Security automation
- Browser security
- Defensive security engineering

### Machine Learning

- Supervised learning
- Classification
- Feature engineering
- TF-IDF
- Character n-grams
- Random Forest
- Model serialization
- Model inference

### Software Development

- Python
- Flask
- REST APIs
- JavaScript
- HTML/CSS
- Chrome Extensions
- JSON data persistence
- Client-server architecture

---

# 📌 Project Status

**Status: Active / Development**

The current version provides the core machine-learning detection pipeline, Flask backend, Chrome extension interface, allowlist/blacklist management, and detection history.

Future versions can expand the system into a more comprehensive phishing prevention platform by incorporating real-time threat intelligence, webpage analysis, automated model updates, and additional detection techniques.

---

# 🤝 Contributing

Contributions and suggestions are welcome.

To contribute:

```bash
git clone https://github.com/Keith11007/A-Phishing-Website-Detection-System-Using-Machine-Learning.git
```

Create a new branch:

```bash
git checkout -b feature/your-feature
```

Make your changes, commit them, and create a pull request.

---

# ⚖️ Ethical Use

This project is intended for:

- Educational purposes
- Cybersecurity research
- Defensive security
- Security awareness
- Authorized testing

Do not use the system to conduct unauthorized testing, access systems without permission, or interfere with websites or services.

---

# 📄 License

This project is currently provided for educational and research purposes.

If a formal open-source license is added to the repository, this section should be updated accordingly.

---

# 👤 Author

**Chilton Keith**

Cybersecurity & Computer Networks

GitHub:  
https://github.com/Keith11007

---

# ⭐ Acknowledgements

This project was developed as a practical application of machine learning and cybersecurity principles to address the problem of phishing website detection.

---

## 🔗 Repository

**Phishing Website Detection System Using Machine Learning**

https://github.com/Keith11007/A-Phishing-Website-Detection-System-Using-Machine-Learning
