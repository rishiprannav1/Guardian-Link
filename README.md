🚗 Guardian Link: Intelligent Accident Detection & Alert System

Reducing the "Golden Hour" gap through IoT and Machine Learning.

📖 Project Overview

Guardian Link is a mobile application designed to automatically detect vehicular accidents using smartphone internal sensors (accelerometer, gyroscope) and machine learning algorithms. Upon detecting a collision, the system initiates an emergency protocol to notify pre-saved contacts and emergency services with the victim's precise GPS location.

According to the WHO, the time between the accident and medical arrival is critical. This app aims to automate the "call for help" when the victim is physically unable to do so.

✨ Key Features

💥 Real-time Crash Detection: Uses specific G-force thresholds and tumbling patterns to detect impacts.

🧠 False Positive Prevention: Implements a Machine Learning classification model (TensorFlow Lite) to distinguish between a car crash and a phone drop.

⏳ Emergency Countdown: A 15-second audible countdown allows the driver to cancel the alert in case of a minor bump or false alarm.

📍 Precise Geolocation: Fetches exact latitude/longitude via GPS to share with emergency responders.

🏥 Nearby Services: Integration with Google Maps API to display the nearest hospitals and police stations.

📱 SMS & Call Automation: Automatically sends SMS with a Google Maps link and initiates an automated voice call to emergency contacts (via Twilio/native APIs).

📂 Medical Profile: Stores blood type, allergies, and insurance info locally for first responders.

🛠️ Tech Stack

Mobile Application

Framework: React Native / Flutter (Select one)

State Management: Redux / Provider

Maps: Google Maps SDK

Backend & Services

Database: Google Firebase (Firestore for user data)

Authentication: Firebase Auth

APIs:

Twilio (for SMS/Voice Alerts)

Google Places API (for nearby hospitals)

Machine Learning (Data Science)

Training: Python, Scikit-learn, Pandas

Model: Random Forest / SVM (converted to TFLite for mobile)

Dataset: [Ciglo Dataset / Kaggle Car Crash Dataset]

⚙️ System Architecture

Data Acquisition: The app listens to the accelerometer and gyroscope stream in the background.

Preprocessing: A sliding window algorithm filters noise from the sensor data.

Inference: The data is passed to the local ML model.

Trigger: If probability > 85%, the "Pre-Alert" state triggers.

User Interruption: A countdown UI appears. If not cancelled:

Action: The app fetches GPS => Formats Message => Calls APIs => Alerts Contacts.

🚀 Installation & Setup

Follow these steps to run the project locally.

Prerequisites

Node.js & npm / Flutter SDK

Android Studio / Xcode

A Firebase Project

Twilio Account (for SMS features)
