# Fertilizer Recommendation System

A full-stack web application for providing fertilizer recommendations to farmers based on crop type, soil parameters, and growth stage.

## Features

### User Features
- ✅ User Registration & Login
- ✅ Input crop type, soil parameters (pH, N, P, K), location, area, and growth stage
- ✅ Receive fertilizer recommendations (type, quantity, timing)
- ✅ View nutrient deficits (N, P, K)
- ✅ Save recommendations
- ✅ Download recommendation summary as text file
- ✅ View recommendation history
- ✅ Provide feedback on recommendations

### Admin Features
- ✅ Add/Edit crop profiles with nutrient requirements
- ✅ Manage knowledge base
- ✅ Review user feedback

## Tech Stack

- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL 8.0
- **Containerization**: Docker

## Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop/)
- **Git** (optional) - [Download](https://git-scm.com/)

## Installation & Setup

### Step 1: Clone or Download the Project

```bash
# If using Git
git clone <repository-url>
cd <project-folder>

# Or download and extract the ZIP file
```

### Step 2: Start Docker Desktop

**Windows:**
- Open Docker Desktop from Start Menu
- Wait for Docker to start (icon in system tray will turn green)

**macOS:**
- Open Docker Desktop from Applications
- Wait for Docker to start (icon in menu bar will show "Docker Desktop is running")

**Linux:**
```bash
sudo systemctl start docker
```

### Step 3: Start MySQL Database

**Windows (PowerShell or CMD):**
```powershell
docker run --name fertilizer-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=fertilizer_db -p 3306:3306 -d mysql:8.0
```

**macOS/Linux (Terminal):**
```bash
docker run --name fertilizer-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=fertilizer_db -p 3306:3306 -d mysql:8.0
```

Wait 30 seconds for MySQL to initialize, then import the database schema:

**Windows (PowerShell):**
```powershell
Get-Content backend\schema.sql | docker exec -i fertilizer-mysql mysql -uroot -proot
```

**Windows (CMD):**
```cmd
type backend\schema.sql | docker exec -i fertilizer-mysql mysql -uroot -proot
```

**macOS/Linux:**
```bash
docker exec -i fertilizer-mysql mysql -uroot -proot < backend/schema.sql
```

### Step 4: Install Backend Dependencies

**Windows:**
```powershell
cd backend
npm install
```

**macOS/Linux:**
```bash
cd backend
npm install
```

### Step 5: Start Backend Server

**Windows:**
```powershell
npm start
```

**macOS/Linux:**
```bash
npm start
```

You should see: `Server running on http://localhost:3000`

### Step 6: Open Frontend

**Option A: Direct File Access**
- Navigate to the `frontend` folder
- Double-click `index.html` to open in your browser

**Option B: Using Local Server (Recommended)**

**Windows (PowerShell):**
```powershell
cd ..\frontend
python -m http.server 8080
```

**macOS/Linux:**
```bash
cd ../frontend
python3 -m http.server 8080
```

Then open your browser and go to: `http://localhost:8080`

## Default Login Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`

## Usage Guide

### For Farmers/Users:

1. **Register**: Create a new account with your username, password, location, and farm area
2. **Login**: Use your credentials to access the system
3. **Get Recommendation**:
   - Select your crop from the dropdown
   - Enter soil parameters (pH, N, P, K values)
   - Select growth stage
   - Click "Get Recommendation"
4. **View Results**: See fertilizer type, quantity, timing, and nutrient deficits
5. **Save**: Save the recommendation to your history
6. **Download**: Download a text summary of the recommendation
7. **Feedback**: Provide feedback on the recommendation
8. **History**: View all your past recommendations

### For Administrators:

1. **Login**: Use admin credentials
2. **Manage Crops**: Add or update crop profiles with nutrient requirements
3. **Review Feedback**: View and analyze user feedback

## API Endpoints

| Endpoint | Method | Description | Role |
|----------|--------|-------------|------|
| `/api/auth/register` | POST | Register new user | All |
| `/api/auth/login` | POST | User login | All |
| `/api/crops` | GET | Get all crops | User |
| `/api/recommendations/request` | POST | Get fertilizer recommendation | User |
| `/api/recommendations/:id` | GET | Get recommendation by ID | User |
| `/api/recommendations/save` | POST | Save recommendation | User |
| `/api/recommendations/user/:userId` | GET | Get user's recommendation history | User |
| `/api/admin/crops` | POST | Add/Update crop profile | Admin |
| `/api/feedback` | POST | Submit feedback | User |
| `/api/admin/feedback` | GET | Get all feedback | Admin |

## Database Schema

### Tables:
- **users**: User accounts (id, username, password, role, location, area)
- **crops**: Crop profiles (id, name, n_requirement, p_requirement, k_requirement)
- **recommendations**: Fertilizer recommendations (id, user_id, crop_name, soil parameters, fertilizer details)
- **feedback**: User feedback (id, user_id, recommendation_id, feedback)

## Troubleshooting

### MySQL Connection Error

**Problem**: Backend shows "Failed to fetch crops" or connection errors

**Solution**:
1. Check if Docker is running: `docker ps`
2. Check if MySQL container is running: `docker ps | grep fertilizer-mysql`
3. Restart MySQL container:
   ```bash
   docker restart fertilizer-mysql
   ```
4. Check MySQL logs:
   ```bash
   docker logs fertilizer-mysql
   ```

### Port Already in Use

**Problem**: Port 3000 or 3306 already in use

**Solution**:

**For Port 3000 (Backend):**
- Windows: `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`
- macOS/Linux: `lsof -ti:3000 | xargs kill -9`

**For Port 3306 (MySQL):**
- Stop other MySQL services or change port in `backend/db.js`

### Docker Not Starting

**Problem**: Docker commands fail

**Solution**:
1. Make sure Docker Desktop is running
2. Restart Docker Desktop
3. Check Docker status: `docker info`

### Frontend Can't Connect to Backend

**Problem**: "Unexpected token '<'" error in browser console

**Solution**:
1. Make sure backend server is running on port 3000
2. Check browser console for CORS errors
3. Verify API_URL in `frontend/app.js` is `http://localhost:3000/api`

## Stopping the Application

### Stop Backend Server
Press `Ctrl + C` in the terminal where the server is running

### Stop MySQL Container
```bash
docker stop fertilizer-mysql
```

### Remove MySQL Container (if needed)
```bash
docker stop fertilizer-mysql
docker rm fertilizer-mysql
```

## Restarting the Application

### If MySQL container exists:
```bash
docker start fertilizer-mysql
cd backend
npm start
```

### If MySQL container was removed:
Follow steps 3-5 from Installation & Setup

## Project Structure

```
.
├── backend/
│   ├── node_modules/
│   ├── db.js              # Database connection
│   ├── server.js          # Express server & API routes
│   ├── schema.sql         # Database schema
│   ├── package.json       # Backend dependencies
│   └── README.md          # Backend documentation
├── frontend/
│   ├── index.html         # Main HTML file
│   ├── app.js             # Frontend JavaScript
│   ├── style.css          # Styling
│   └── README.md          # Frontend documentation
├── README.md              # This file
└── START_HERE.md          # Quick start guide
```

## Configuration

### Database Configuration

Edit `backend/db.js` to change database settings:

```javascript
const pool = mysql.createPool({
    host: 'localhost',      // Database host
    user: 'root',           // Database user
    password: 'root',       // Database password
    database: 'fertilizer_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
```

### Server Port

Edit `backend/server.js` to change server port:

```javascript
const PORT = 3000; // Change this value
```

## Sample Crops Included

- Wheat (N: 120, P: 60, K: 40)
- Rice (N: 100, P: 50, K: 50)
- Corn (N: 150, P: 70, K: 60)
- Tomato (N: 100, P: 80, K: 100)
- Potato (N: 110, P: 50, K: 80)
- Cotton (N: 140, P: 60, K: 50)

## Support

For issues or questions:
1. Check the Troubleshooting section
2. Review browser console for errors (F12)
3. Check backend terminal for error messages
4. Verify Docker and MySQL are running

## License

This project is for educational purposes.

## Color Palette

- Primary: Dark Blue (#2c3e50, #34495e)
- Secondary: Steel Blue (#7e8ba3, #95a5a6)
- Success: Green (#27ae60, #2ecc71)
- Accent: Teal (#16a085, #1abc9c)
- Background: Blue Gradient (#1e3c72 → #2a5298 → #7e8ba3)
