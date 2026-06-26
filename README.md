# AI Finder (TrackIt AI Project)

## Project Overview
AI Finder is an intelligent, modern web application designed to help users report, find, and track lost items using AI-powered matching. The platform features an intuitive Dashboard, interactive Chatbot, Report Sections for lost/found items, and seamless Notifications.

## Features
- **Dashboard Analytics:** Quick overview of found/lost items and match rates.
- **AI Chatbot:** Interactive assistant to help users quickly navigate reports and find matches.
- **Report Management:** Detailed sections for logging lost and found items.
- **My Claims:** Personal area for users to track the status of their claims.
- **Real-time Notifications:** Alerts for potential matches.
- **Responsive UI:** Built with a modern, glassmorphism-inspired dark mode aesthetic.

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS (v4), Lucide React
- **Backend:** Python, Flask (with SQLite for local development)
- **Linting:** ESLint

## Folder Structure
```
trackit-ai-project/
├── backend/            # Python Flask backend
│   ├── instance/       # SQLite databases (git ignored)
│   ├── main.py         # Main backend application
│   └── requirements.txt
├── src/                # React frontend source code
│   ├── components/     # UI Components (Sidebar, Dashboard, etc.)
│   ├── App.jsx         # Main React Component
│   └── main.jsx        # Entry point
├── public/             # Static assets
└── package.json        # Frontend dependencies
```

## Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mwaqasdev/trackit-ai-project.git
   cd trackit-ai-project
   ```

2. **Frontend Setup:**
   ```bash
   npm install
   ```

3. **Backend Setup:**
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   ```

## Usage Instructions

1. **Start the Backend:**
   ```bash
   cd backend
   python main.py
   ```

2. **Start the Frontend Development Server:**
   ```bash
   npm run dev
   ```

3. **Access the application:**
   Open your browser and navigate to `http://localhost:5173`.

## Environment Variables Setup
The project may require certain environment variables for production or extended features. 
Create a `.env` file in the root and/or `backend/` directory. 
*Note: Do not commit your `.env` files to version control.*

```env
# Example Frontend .env
VITE_API_URL=http://localhost:5000

# Example Backend .env
FLASK_APP=main.py
FLASK_ENV=development
SECRET_KEY=your_secret_key_here
```

## Deployment Instructions
- **Frontend:** Can be deployed to Vercel, Netlify, or any static hosting provider. Use `npm run build` to generate the production bundle.
- **Backend:** Can be deployed to Heroku, Render, or an AWS EC2 instance. Ensure the WSGI server is properly configured.

## Author
**mwaqasdev** - [GitHub Profile](https://github.com/mwaqasdev)
