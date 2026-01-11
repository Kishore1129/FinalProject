# Quick Start Guide - Smart Food Donation System

## Prerequisites Checklist
- [ ] Java 17 or higher installed
- [ ] Maven installed (or use Maven wrapper)
- [ ] MySQL 8.0+ installed and running
- [ ] Node.js 16+ and npm installed
- [ ] MySQL database created

---

## Step 1: Database Setup

### 1.1 Start MySQL Server
Make sure MySQL is running on your system.

### 1.2 Create Database
Open MySQL command line or MySQL Workbench and run:

```sql
CREATE DATABASE smartfood_db1;
```

### 1.3 Verify Database Credentials
Check `smartfood-backend/src/main/resources/application.properties`:
- Database name: `smartfood_db1`
- Username: `root` (or your MySQL username)
- Password: `sql29` (update if different)

**If your MySQL credentials are different, update the file:**
```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

---

## Step 2: Run Backend (Spring Boot)

### Option A: Using Maven Wrapper (Recommended)
```bash
# Navigate to backend directory
cd smartfood-backend

# Windows
mvnw.cmd spring-boot:run

# Linux/Mac
./mvnw spring-boot:run
```

### Option B: Using Maven directly
```bash
cd smartfood-backend
mvn spring-boot:run
```

### Expected Output:
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v3.5.9)

...
Started SmartfoodBackendApplication in X.XXX seconds
```

**Backend will run on:** `http://localhost:8080`

**Keep this terminal window open!**

---

## Step 3: Run Frontend (React)

### 3.1 Install Dependencies (First time only)
Open a **NEW terminal window** and run:

```bash
# Navigate to frontend directory
cd smartfood-frontend

# Install dependencies
npm install
```

This may take a few minutes. Wait for it to complete.

### 3.2 Start Frontend Server
```bash
npm start
```

### Expected Output:
```
Compiled successfully!

You can now view smartfood-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000

Note that the development build is not optimized.
```

**Frontend will automatically open in your browser at:** `http://localhost:3000`

**Keep this terminal window open too!**

---

## Step 4: Access the Application

1. **Open Browser:** Go to `http://localhost:3000`

2. **Login Page:** You'll see the login page with role selection:
   - Select **DONOR**, **RECEIVER**, or **ADMIN**
   - Enter any email and password (authentication is simplified for demo)
   - Click "Login as [role]"

3. **Dashboard:** You'll be redirected to the appropriate dashboard based on your role.

---

## Testing the Application

### As DONOR:
1. Click "Donate Food" tab
2. Fill in food type, quantity, and delivery mode
3. Allow location access when prompted
4. Submit donation
5. Check "My Donations" to see your donation with status

### As RECEIVER:
1. Click "Available" tab to see pending donations
2. Click "Accept Donation" on any donation
3. Allow location access when prompted
4. Go to "My Active" tab to see accepted donation with map
5. Click "Mark as Collected" when done

### As ADMIN:
1. View statistics dashboard
2. Check "Activity" tab for recent donations

---

## Troubleshooting

### Backend Issues:

**Problem:** `Connection refused` or database error
- **Solution:** 
  - Check MySQL is running
  - Verify database exists: `SHOW DATABASES;`
  - Check credentials in `application.properties`

**Problem:** Port 8080 already in use
- **Solution:** 
  - Change port in `application.properties`: `server.port=8081`
  - Update frontend API URL in `src/services/api.js` to match

**Problem:** Maven wrapper not found
- **Solution:** Use `mvn` instead of `mvnw` if Maven is installed globally

### Frontend Issues:

**Problem:** `npm install` fails
- **Solution:**
  - Clear cache: `npm cache clean --force`
  - Delete `node_modules` folder and `package-lock.json`
  - Run `npm install` again

**Problem:** Port 3000 already in use
- **Solution:** 
  - React will ask to use another port (usually 3001)
  - Or kill the process using port 3000

**Problem:** API calls fail (CORS or connection errors)
- **Solution:**
  - Ensure backend is running on port 8080
  - Check browser console for errors
  - Verify `API_BASE_URL` in `src/services/api.js` is `http://localhost:8080/api`

**Problem:** Maps not showing
- **Solution:**
  - Check browser console for Leaflet errors
  - Ensure `leaflet` and `react-leaflet` are installed
  - Clear browser cache

### Database Reset:

If you need to reset the database:

```sql
DROP DATABASE smartfood_db1;
CREATE DATABASE smartfood_db1;
```

Then restart the backend. Tables will be auto-created.

---

## Running Both Servers

You need **TWO terminal windows**:

**Terminal 1 (Backend):**
```bash
cd smartfood-backend
mvnw.cmd spring-boot:run  # Windows
# OR
./mvnw spring-boot:run    # Linux/Mac
```

**Terminal 2 (Frontend):**
```bash
cd smartfood-frontend
npm start
```

---

## Stopping the Servers

- **Backend:** Press `Ctrl + C` in the backend terminal
- **Frontend:** Press `Ctrl + C` in the frontend terminal

---

## Quick Commands Reference

### Backend:
```bash
cd smartfood-backend
mvnw.cmd spring-boot:run        # Run backend
mvnw.cmd clean install          # Clean and build
```

### Frontend:
```bash
cd smartfood-frontend
npm start                        # Run frontend
npm install                     # Install dependencies
npm run build                   # Build for production
```

---

## Default Ports

- **Backend:** `http://localhost:8080`
- **Frontend:** `http://localhost:3000`
- **MySQL:** `localhost:3306`

---

## Need Help?

1. Check the README files in `smartfood-backend/README.md` and `smartfood-frontend/README.md`
2. Check browser console (F12) for frontend errors
3. Check backend terminal for server errors
4. Verify all prerequisites are installed correctly

---

**Happy Testing! 🚀**








