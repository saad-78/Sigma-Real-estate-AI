# Real Estate Analysis Chatbot

AI-powered real estate chatbot analyzing Pune property trends using Groq LLM.

## 🚀 Live Demo

- **Frontend**: https://your-app.vercel.app
- **Backend API**: https://real-estate-backend.onrender.com

## 🛠️ Tech Stack

**Frontend:**
- React 18 + Vite
- Recharts
- Bootstrap 5
- Axios

**Backend:**
- Django 5.0 + DRF
- Groq API (Llama 3.3 70B)
- Pandas + OpenPyXL
- PostgreSQL

## ⚡ Features

- Natural language queries
- AI-generated summaries
- Interactive charts (price/demand trends)
- Data table with CSV export
- Area comparison

## 📦 Local Setup

### Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver


### Frontend
cd frontend
npm install
npm run dev


## 🔑 Environment Variables

### Backend (.env)
GROQ_API_KEY=your_key
DEBUG=True


### Frontend (.env)
VITE_API_URL=http://127.0.0.1:8000


## 📄 License

MIT