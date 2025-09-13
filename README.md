# 🐾 PetCare - AI-Powered Pet Care Management App

A comprehensive pet care management application built for hackathons, featuring AI-powered recommendations, health tracking, and community features.

## 🚀 Tech Stack

### Frontend
- **Next.js 14** with TypeScript
- **Tailwind CSS** for styling
- **Shadcn/ui** for UI components
- **React Hook Form** for form management
- **SWR** for data fetching
- **React Router DOM** for navigation

### Backend
- **FastAPI** with Python
- **SQLite** database with SQLAlchemy ORM
- **Pydantic** for data validation
- **OpenAI API** integration
- **Claude API** (Anthropic) integration
- **Google Gemini API** integration

## 📁 Project Structure

```
hackathon/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── app/             # Page components
│   │   │   ├── page.tsx     # Dashboard
│   │   │   ├── pet/[id]/    # Pet profile pages
│   │   │   └── community/   # Community features
│   │   ├── components/      # Reusable components
│   │   │   ├── PetForm.tsx
│   │   │   ├── HealthLog.tsx
│   │   │   └── AIRecommendations.tsx
│   │   └── lib/
│   │       └── api.ts       # API utilities
│   ├── public/              # Static assets
│   ├── package.json
│   └── vite.config.ts
├── backend/                 # FastAPI backend
│   ├── main.py             # FastAPI application
│   ├── models.py           # Database models
│   ├── database.py         # Database configuration
│   ├── ai_service.py       # AI integration service
│   └── requirements.txt    # Python dependencies
├── .env.example            # Environment variables template
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+ and npm/pnpm
- Python 3.8+
- API keys for AI services (OpenAI, Claude, Gemini)

### 1. Clone and Setup Environment

```bash
# Clone the repository
git clone <your-repo-url>
cd hackathon

# Copy environment variables
cp .env.example .env

# Edit .env file with your API keys
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn main:app --reload --port 8000
```

The backend API will be available at `http://localhost:8000`

## 🔧 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# AI API Keys
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_claude_api_key
GOOGLE_API_KEY=your_gemini_api_key

# Database
DATABASE_URL=sqlite:///./pet_care.db

# JWT Secret
JWT_SECRET_KEY=your_secret_key

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

## 📱 Features

### Core Features
- **Pet Management**: Add, edit, and manage multiple pets
- **Health Tracking**: Log food, water, symptoms, and exercise
- **AI Recommendations**: Get personalized care advice from multiple AI providers
- **Community Feed**: Share updates and connect with other pet owners
- **Dashboard**: Overview of all pets and recent activities

### AI Integration
- **OpenAI GPT**: General pet care advice and recommendations
- **Claude (Anthropic)**: Detailed health and behavior analysis
- **Google Gemini**: Multi-modal analysis including image recognition

### Technical Features
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Updates**: Using SWR for efficient data fetching
- **Form Validation**: Comprehensive form handling with React Hook Form
- **Error Handling**: Robust error handling and user feedback
- **Type Safety**: Full TypeScript support across the stack

## 🚀 Development Scripts

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Backend
```bash
uvicorn main:app --reload              # Start development server
uvicorn main:app --host 0.0.0.0 --port 8000  # Start production server
python -m pytest                      # Run tests (if implemented)
```

## 📊 API Endpoints

### Pets
- `GET /pets` - Get all pets
- `POST /pets` - Create new pet
- `GET /pets/{id}` - Get pet by ID
- `PUT /pets/{id}` - Update pet
- `DELETE /pets/{id}` - Delete pet

### Health Logs
- `GET /pets/{id}/health-logs` - Get health logs for pet
- `POST /health-logs` - Create health log
- `PUT /health-logs/{id}` - Update health log
- `DELETE /health-logs/{id}` - Delete health log

### AI Services
- `GET /ai/recommendations/{pet_id}` - Get AI recommendations
- `POST /ai/ask` - Ask specific question about pet

### Community
- `GET /posts` - Get community posts
- `POST /posts` - Create new post
- `POST /posts/{id}/like` - Like/unlike post

## 🔒 Security Features

- **CORS Configuration**: Properly configured for development and production
- **Input Validation**: Pydantic models for request validation
- **Error Handling**: Secure error messages without sensitive data exposure
- **Environment Variables**: Sensitive data stored in environment variables

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Build the frontend: `npm run build`
2. Deploy the `dist` folder to your hosting platform
3. Set environment variables in your hosting platform

### Backend (Railway/Heroku/DigitalOcean)
1. Create a `Dockerfile` for containerization
2. Set up environment variables
3. Deploy using your preferred platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure backend CORS is configured for your frontend URL
2. **API Connection**: Verify backend is running on port 8000
3. **Environment Variables**: Check all required API keys are set
4. **Database Issues**: Delete `pet_care.db` to reset the database

### Getting Help

- Check the console for error messages
- Verify all dependencies are installed
- Ensure API keys are valid and have sufficient credits
- Check network connectivity for API calls

## 🎯 Hackathon Tips

- **Quick Start**: Use the sample data in `database.py` for immediate testing
- **AI Integration**: Start with OpenAI as it's the most straightforward
- **UI Components**: Leverage Shadcn/ui for rapid UI development
- **Data Fetching**: SWR provides excellent caching and real-time updates
- **Mobile First**: The app is designed to work well on mobile devices

---

**Happy Hacking! 🚀**