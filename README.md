# HireMind – AI Resume & Mock Interview Agent

![HireMind Banner](assets/hiremind-banner.svg)

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Gemini AI](https://img.shields.io/badge/Gemini-AI-8E44AD?style=for-the-badge)](https://ai.google.dev/)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-4A90E2?style=for-the-badge)](https://www.trychroma.com/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)

## Project Description

HireMind is an AI-powered web application that helps students prepare for technical interviews. Users can upload their resume, receive AI-generated interview questions based on their resume, answer the questions, and get AI evaluation, scores, and personalized feedback.

---

## Features

- 📄 Resume upload support
- 🤖 AI resume analysis
- 💬 AI mock interview question generation
- 📝 AI answer evaluation
- 📊 Interview score calculation
- 💡 Personalized feedback
- 📈 Dashboard experience
- 📱 Responsive UI

---

## Tech Stack

| Layer | Technologies |
|------|--------------|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| AI | Google Gemini API |
| Database | ChromaDB, SQLite |

---

## System Architecture

```mermaid
flowchart LR
    A[User] --> B[React + Vite Frontend]
    B --> C[FastAPI Backend]
    C --> D[Gemini API]
    C --> E[ChromaDB]
    C --> F[SQLite]
    D --> G[AI Resume & Interview Insights]
    E --> G
    F --> G
```

---

## Folder Structure

```text
HireMind-Agent/
│
├── src/                  # React frontend source files
├── backend/             # FastAPI backend code
├── data/                # Local or sample data
├── README.md            # Project documentation
├── package.json         # Frontend dependencies and scripts
├── .env.example        # Environment sample file
└── vite.config.ts      # Vite configuration
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/Elamathi16/HireMind-Agent.git
cd HireMind-Agent
```

### Install Frontend

```bash
npm install
npm run dev
```

### Install Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

---

## Environment Variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
VITE_API_URL=http://localhost:8000
```

---

## Local Development

### Frontend

- http://localhost:3000

### Backend

- http://localhost:8000

### FastAPI Swagger API

- http://localhost:8000/docs

---

## Live Deployment

### Application

- https://hiremind-agent-1.onrender.com

> If the backend is hosted separately, replace the URL above with your deployed backend endpoint.

---

## Usage

1. Open the application in your browser.
2. Upload your resume.
3. Generate AI interview questions.
4. Answer the questions.
5. Review your interview score and personalized feedback.

---

## Screenshots

![App Preview](assets/hiremind-banner.svg)

> Replace the placeholder above with screenshots of the app UI as the project evolves.

---

## Future Enhancements

- Add real PDF parsing with advanced resume extraction
- Support multi-language interview practice
- Integrate authentication and user profiles
- Add analytics dashboards for interview trends
- Improve evaluation quality using custom fine-tuned models

---

## Contributing

Contributions are welcome. If you want to improve the project:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

---

## License

This project is licensed under the MIT License.

---

## Author

Created by Elamathi

GitHub: https://github.com/Elamathi16

