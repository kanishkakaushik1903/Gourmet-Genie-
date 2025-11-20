# 🧞‍♂️ Gourmet Genie
### *The AI-Powered Smart Food Ecosystem*

**Gourmet Genie** is a next-generation food platform that combines e-commerce with advanced Artificial Intelligence. Unlike traditional delivery apps that only fulfill orders, Gourmet Genie acts as a personal nutritionist and chef, helping users decide *what* to eat based on their health goals, allergies, and current mood.

---

## 🚀 Features

### 1. 🥗 AI Powered Meal Planner (The Nutritionist)
* **Personalized Diet Plans:** Generates strict 2, 3, or 4-meal daily plans.
* **Biometric Calculation:** Calculates BMR and macro-nutrient splits based on Age, Height, Weight, and Activity Level.
* **Allergy Safety:** Uses **K-Nearest Neighbors (KNN)** to automatically filter out allergens (Nuts, Dairy, etc.) and find nutritionally similar substitutes.

### 2. 🧠 Intelligent AI Concierge (The Head Chef)
* **Mood-Based Recommendations:** A fine-tuned **Transformer Chatbot** detects user sentiment (Stress, Joy, Fatigue) to suggest comfort foods.
* **Semantic Dish Search:** Uses **FAISS** (Vector Database) and **Sentence Transformers** to allow natural language search (e.g., *"I want something spicy and creamy"* vs just searching "Curry").

### 3. 🛍️ Full-Stack Delivery System (The Manager)
* **E-Commerce Store:** Complete ordering system with Cart management.
* **Secure Payments:** Integrated **Stripe** gateway for real-time transactions.
* **Admin Dashboard:** Dedicated panel for restaurant owners to manage inventory and order status.

---
<img width="1894" height="864" alt="Screenshot 2025-11-20 174454" src="https://github.com/user-attachments/assets/ba311f45-50af-4044-bae9-4d481738cefe" />
<img width="1871" height="856" alt="Screenshot 2025-11-20 174506" src="https://github.com/user-attachments/assets/02470121-21cd-429a-8b89-7677f3909c0c" />


## 🛠️ Tech Stack

| Component | Technologies |
|-----------|--------------|
| **Frontend** | React.js, Vite, Context API, CSS3 |
| **Backend (Web)** | Node.js, Express.js, JWT Auth, Stripe API |
| **Database** | MongoDB (Atlas/Local) |
| **AI Service 1** | Python Flask, Scikit-Learn, Pandas, NumPy |
| **AI Service 2** | Python FastAPI, PyTorch, Transformers (Hugging Face), FAISS |

---

## 📂 Project Structure

```text
Gourmet-Genie/
├── ai-powered-meal-planning-system/  # Flask App (Nutrition Logic)
│   ├── generate_meal.py              # Core ML Logic (KNN)
│   └── meal_planner.py               # API Endpoints
├── backend/                          # FastAPI App (NLP & Chatbot)
│   ├── app.py                        # AI Server
│   ├── fine_tuned_moodswings_chatbot/# (Model weights - see installation)
│   └── dish_recommendation_model/    # (FAISS Index - see installation)
└── fooddelivery/                     # MERN Stack
    ├── admin/                        # React Admin Panel
    ├── backend/                      # Node.js Express API
    └── frontend/                     # React User App

