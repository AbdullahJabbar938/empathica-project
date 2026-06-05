# Empathica Project README

## Project Name
**Empathica – A Student Mental Wellness Platform Powered by AI**

## Project Overview
Empathica is a Ai driven web based mental wellness platform developed for students. The system allows users to register and login securely, write daily reflections, receive sentiment or emotion analysis, and view emotional trends over time through dashboard features. The main aim of this project is helping students understand their feelings in a more easy way by using journaling and Ai based analysis.

## Main Features
- User registration and login
- Daily reflection / journaling
- Ai based sentiment and emotion detection
- Dashboard with emotional trend visualisation
- Privacy aware data handling
- Resources and user settings support

## Project Structure
The submitted project folder contains these main parts:
- `client/` – Frontend application
- `api/` – Backend / API and database logic
- `ai-service/` – AI service / emotion analysis related files
- `data/` – Project data files
- `deploy/` – Deployment related files
- `scripts/` – Helper scripts
- `tests/` – Testing related files
- `env.example` – Example environment file
- `package.json` – Root package configuration
- `start-empathica.bat` – Windows start script
- `setup-empathica.sh` – Shell setup script

## System Requirements
Recommended software:
- Node.js 18.x or higher
- npm 9.x or higher
- MongoDB 6.x or higher
- Python 3.10 or 3.11
- Postman (optional for API testing)
- Visual Studio Code (optional)
- Modern browser such as Chrome, Edge, Firefox, or Safari

## Ports Used
Typical ports used in the project:
- Frontend: `3000`
- Backend API: `5000`
- AI Service: `8000`
- MongoDB: `27017`

## Important Note About Environment Files
Before running the project, create the required `.env` files by copying from `env.example` and updating values as needed.  
Do not use the original private `.env` values from development if they contain secrects or real passwords.

## General Setup Steps
1. Install Node.js, MongoDB, and Python.
2. Start MongoDB service.
3. Open the project folder in terminal.
4. Configure environment variables.
5. Install dependencies for each required part.
6. Run backend, frontend, and AI service.
7. Open the frontend in browser.

## How to Run MongoDB
Start local MongoDB service first.

On Windows PowerShell (Admin), for example:
```powershell
Start-Service MongoDB
```

You can confirm it is running by opening MongoDB Compass or checking port `27017`.

## How to Run Frontend
1. Open terminal in the `client` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend:
   ```bash
   npm start
   ```
4. Open:
   `http://localhost:3000`

## How to Run Backend
1. Open terminal in the `api` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Make sure backend `.env` is configured.
4. Start the backend:
   ```bash
   npm run dev
   ```
   or
   ```bash
   npm start
   ```
5. Backend should run on:
   `http://localhost:5000`

## How to Run AI Service
1. Open terminal in the `ai-service` folder.
2. Create and activate Python virtual environment if needed.
3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the AI service according to the project setup.

   Common examples:
   ```bash
   python app.py
   ```
   or
   ```bash
   uvicorn app:app --reload --port 8000
   ```
5. AI service should run on:
   `http://localhost:8000`

## Alternative Start Scripts
The root folder includes helper scripts:
- `start-empathica.bat`
- `setup-empathica.sh`

These can be used to simplify startup depending on your enviroment.

## API Testing
Postman can be used to test the backend API.

Example working endpoints used during testing:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/reflections`

Example login endpoint:
`http://localhost:5000/api/auth/login`

Example reflection endpoint:
`http://localhost:5000/api/reflections`

## Example Test Account
A test account used during API testing:

- **Email:** `newuser@bolton.edu.pk`
- **Password:** `#EndToEnd.123`

## Example Reflection Test Data
```json
{
  "text": "Today I felt a little overwhelmed with my studies, but after taking some rest I feel better."
}
```

## Database
MongoDB is used as the database.

Example database used:
- `empathica`

Example collections observed during testing:
- `users`
- `reflections`
- `resources`
- `usersettings`

## Where to Place This File in the Zip
This README file should be placed in the main root folder of the final zip folder, not hidden inside `client` or `api`. It is better if examiner opens the zip and can directly see README file first. You can keep both versions there:
- `README_Empathica_Project.txt`
- `README_Empathica_Project.md`

A simple zip structure can be like this:

```text
Empathica_Portfolio/
├── README_Empathica_Project.txt
├── README_Empathica_Project.md
├── Source_Code/
├── Final_Report.pdf
├── Final_Report.docx
├── Presentation.pptx
├── Proposal/
├── RE1/
├── Screenshots/
└── Other supporting materials/
```

## Notes for Running
- Make sure MongoDB is running before starting backend.
- Make sure backend is running before frontend calls are tested.
- If protected API routes are used, login first and use the returned Bearer token.
- If a route returns `Route not found`, check the exact API path.
- If MongoDB Compass shows `ECONNREFUSED` on `127.0.0.1:27017`, start the MongoDB service first.

## Submitted Materials
This project submission may include:
- Source code
- Final report / dissertation
- Presentation slides
- Project proposal
- RE1 / supporting coursework documents
- Screenshots and technical proof
- Testing evidence

## Troubleshooting
1. **MongoDB connection error**  
   Start MongoDB service and reconnect.

2. **404 Route not found**  
   Check the correct backend endpoint path.

3. **401 Unauthorized**  
   Login first and add Bearer token in Postman.

4. **Frontend not loading data**  
   Confirm backend and AI service are running.

5. **Python package errors**  
   Reinstall `requirements.txt` in the AI service environment.

## Author
**Abdullah**  
BEng (Hons) Software Engineering  
Undergraduate Project
