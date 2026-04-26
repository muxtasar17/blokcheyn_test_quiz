# Blockchain Quiz Platform

Responsive WEB quiz platform built with:
- Frontend: React + TailwindCSS
- Backend: Node.js + Express
- Database: MongoDB
- API: REST

It supports 10/25/all test modes, random questions/options, progress saving, dark mode, admin panel, and `.docx` import.

## Project Structure

```text
backend/
  server.js
  routes/
  models/
  controllers/
  middleware/
  services/
  scripts/

frontend/
  src/
    pages/
    components/
    services/
    context/
    utils/
    App.jsx
```

## Features

- Home page with:
  - `10 ta test`
  - `25 ta test`
  - `Barcha testlar`
  - `Natijalar`
- Mobile-first responsive UI
- Quiz page:
  - Random question order
  - Random option order
  - Auto next question
  - Progress bar (`x/total`)
  - Timer
  - No repeated questions in one quiz
- Result page:
  - Correct/wrong/percentage
  - Mistake breakdown by question
  - Restart button
- LocalStorage:
  - Quiz progress persists if page reloads
  - Last result cache
- Admin panel:
  - Add question
  - Delete question
  - Import from `.docx`
- Backend API with centralized error handling

## MongoDB Schemas

### `questions`
```js
{
  _id,
  question: String,
  options: [String], // exactly 4 items
  correctIndex: Number // 0..3
}
```

### `results`
```js
{
  userId: String,
  total: Number,
  correct: Number,
  wrong: Number,
  percentage: Number,
  mode: String,
  mistakes: [
    {
      questionId,
      question,
      options,
      selectedIndex,
      correctIndex
    }
  ],
  createdAt
}
```

## API Endpoints

- `GET /api/questions`
- `GET /api/quiz?limit=25` (`limit=10`, `limit=25`, `limit=all`)
- `POST /api/result`
- `GET /api/results?userId=<id>`
- `POST /api/import-docx` (multipart/form-data, field: `file`)
- `POST /api/questions` (admin)
- `DELETE /api/questions/:id` (admin)

## DOCX Import Format

Parser expects:

```text
Savol matni
a) Variant A
b) Variant B
c) Variant C
d) Variant D
```

Optional `answerKey` can be sent in import request as JSON string:
- Array: `["a","c","b","d"]`
- Object: `{"1":"a","2":"c","3":"b"}`

If answer key is not provided, default correct option is `a` (index `0`).

## Local Setup

## 1) Clone and configure env

Copy env files:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

## 2) Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

## 3) Seed sample questions (5-10 test data included: 10 items)

```bash
cd backend
npm run seed
```

## 4) Start backend

```bash
cd backend
npm run dev
```

## 5) Start frontend

```bash
cd frontend
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:5000`

## Production Build

### Frontend
```bash
cd frontend
npm run build
```

### Backend
```bash
cd backend
npm start
```

Set `NODE_ENV=production` and ensure frontend `dist` is available at `frontend/dist`.

## Notes

- Import your provided file `Blockchain_testlar_talabalar.docx` via **Admin panel**.
- For private/admin protection in real production, add authentication/authorization (JWT + role checks).
