# Notesy - A Toolkit for Smart Learning

Notesy is an AI-powered web application designed to help students study smarter. It provides automatic text summarization, flashcard generation, quizzes, and activity planning — all in one place.

---

## Features

- Text Summarization — Extractive summarization using NLP/RNN models
- Flashcard Generation — Auto-generate flashcards from your notes
- Quiz Generator — Test your knowledge with AI-generated quizzes
- Activity Planner — Plan and track your study sessions
- To-Do List — Keep track of tasks
- User Authentication — Secure login and signup

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Flask (Python) |
| ML Models | PyTorch, NLTK |
| Auth | JWT |

---

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/Ayusha0011/Notesy.git
cd Notesy
```

### 2. Backend Setup
```bash
cd backend/Flask
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Configure environment variables
```bash
cp .env.example .env
# Fill in your values in .env
```

### 4. Run the backend
```bash
python app.py
```

### 5. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## Project Structure
```
Notesy/
├── Admin/          # Admin panel
├── backend/
│   └── Flask/      # Flask API, routes, models
├── frontend/       # React frontend
├── model/          # ML model files
├── notebooks/      # Training notebooks
└── requirements.txt
```