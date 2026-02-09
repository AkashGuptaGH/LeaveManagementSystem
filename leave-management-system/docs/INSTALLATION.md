# Installation Guide

Complete step-by-step guide to set up the Leave Management System.

---

## Prerequisites

### Required Software
- **Node.js** v14 or higher ([Download](https://nodejs.org/))
- **MySQL** v5.7 or higher ([Download](https://dev.mysql.com/downloads/))
- **npm** (comes with Node.js)
- **Git** (optional, for cloning)

### System Requirements
- **OS:** Windows, macOS, or Linux
- **RAM:** Minimum 2GB
- **Disk Space:** Minimum 500MB

---

## Step 1: Download Project

### Option A: Using Git
```bash
git clone <repository-url>
cd leave-management-system
```

### Option B: Download ZIP
1. Download the project ZIP file
2. Extract to desired location
3. Open terminal in project directory

---

## Step 2: Install Node.js Dependencies

```bash
# Navigate to project root
cd leave-management-system

# Install all dependencies
npm install
```

This will install:
- express (Web framework)
- mysql2 (MySQL driver)
- bcrypt (Password hashing)
- express-session (Session management)
- cors (Cross-origin requests)
- dotenv (Environment variables)
- nodemon (Development auto-reload)

**Expected output:**
```
added 50 packages in 10s
```

---

## Step 3: Setup MySQL Database

### 3.1 Start MySQL Service

**Windows:**
```bash
net start MySQL
```

**macOS:**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
sudo systemctl enable mysql
```

### 3.2 Login to MySQL
```bash
mysql -u root -p
```
Enter your MySQL root password when prompted.

### 3.3 Create Database and Tables
```sql
-- From MySQL prompt
source database/schema.sql
```

**Expected output:**
```
Query OK, 1 row affected
Query OK, 0 rows affected
Query OK, 0 rows affected
...
```

### 3.4 Insert Sample Data
```sql
source database/seed.sql
```

**Expected output:**
```
Query OK, 4 rows affected
Query OK, 4 rows affected
...
```

### 3.5 Verify Installation
```sql
USE leave_management;
SHOW TABLES;
```

**Expected output:**
```
+----------------------------+
| Tables_in_leave_management |
+----------------------------+
| audit_log                  |
| leave_applications         |
| leave_balance_history      |
| users                      |
+----------------------------+
```

Check user data:
```sql
SELECT user_id, name, department, role FROM users;
```

**Expected output:**
```
+---------+------------------------+----------------+----------+
| user_id | name                   | department     | role     |
+---------+------------------------+----------------+----------+
| admin   | System Administrator   | Administration | admin    |
| EMP001  | John Smith             | Sales          | employee |
| EMP002  | Sarah Johnson          | IT             | employee |
| EMP003  | Mike Davis             | Marketing      | employee |
+---------+------------------------+----------------+----------+
```

Exit MySQL:
```sql
exit
```

---

## Step 4: Configure Environment

### 4.1 Create .env File
```bash
cp backend/.env.example backend/.env
```

### 4.2 Edit Configuration

**Windows (using notepad):**
```bash
notepad backend\.env
```

**macOS/Linux (using nano):**
```bash
nano backend/.env
```

**Or use any text editor you prefer**

### 4.3 Update Values
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=leave_management
JWT_SECRET=change_this_to_random_string
SESSION_SECRET=change_this_to_another_random_string
NODE_ENV=development
```

**Important:**
- Replace `your_mysql_password_here` with your actual MySQL root password
- Generate random strings for JWT_SECRET and SESSION_SECRET
- Save the file (Ctrl+S or Cmd+S)

### 4.4 Generate Secure Secrets (Optional)

**Using Node.js:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use this output for JWT_SECRET and SESSION_SECRET.

---

## Step 5: Start the Server

### Production Mode
```bash
npm start
```

**Expected output:**
```
Server running on http://localhost:3000
Environment: development
```

### Development Mode (with auto-reload)
```bash
npm run dev
```

**Expected output:**
```
[nodemon] starting `node backend/server.js`
Server running on http://localhost:3000
Environment: development
```

---

## Step 6: Access the Application

### 6.1 Open Browser
Navigate to: **http://localhost:3000**

### 6.2 Test Login

**Admin Login:**
- Username: `admin`
- Password: `admin123`

**Employee Login:**
- Employee ID: `EMP001`
- Password: `pass123`

### 6.3 Verify Functionality

**As Employee:**
1. ✓ Dashboard loads with statistics
2. ✓ Can view leave applications
3. ✓ Can apply for new leave
4. ✓ Can see leave balance

**As Admin:**
1. ✓ Admin dashboard loads
2. ✓ Can see all employee leaves
3. ✓ Can approve/reject leaves
4. ✓ System statistics visible

---

## Troubleshooting

### Problem: npm install fails

**Solution 1:** Clear npm cache
```bash
npm cache clean --force
npm install
```

**Solution 2:** Delete node_modules
```bash
rm -rf node_modules
npm install
```

**Solution 3:** Check Node.js version
```bash
node --version
# Should be v14 or higher
```

---

### Problem: Cannot connect to MySQL

**Error:** `ER_ACCESS_DENIED_ERROR` or `ECONNREFUSED`

**Solution 1:** Check MySQL is running
```bash
# Windows
net start MySQL

# macOS
brew services list

# Linux
sudo systemctl status mysql
```

**Solution 2:** Verify credentials
```bash
mysql -u root -p
# Try logging in manually
```

**Solution 3:** Check .env file
```bash
cat backend/.env
# Verify DB_PASSWORD matches your MySQL password
```

**Solution 4:** Grant privileges
```sql
# From MySQL prompt
GRANT ALL PRIVILEGES ON leave_management.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

---

### Problem: Port 3000 already in use

**Error:** `EADDRINUSE: address already in use :::3000`

**Solution 1:** Use different port
```env
# In .env file
PORT=3001
```

**Solution 2:** Kill existing process

**Windows:**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

**macOS/Linux:**
```bash
lsof -ti:3000 | xargs kill
```

---

### Problem: Database tables not created

**Solution 1:** Manual creation
```bash
mysql -u root -p leave_management < database/schema.sql
```

**Solution 2:** Check MySQL version
```sql
SELECT VERSION();
# Should be 5.7 or higher
```

**Solution 3:** Check file path
```bash
# Make sure you're in project root
pwd
ls database/
# Should see schema.sql and seed.sql
```

---

### Problem: Login not working

**Error:** "Invalid username or password"

**Solution 1:** Verify user exists
```sql
USE leave_management;
SELECT user_id, name FROM users;
```

**Solution 2:** Reset passwords
```bash
# Generate new hashes
node backend/utils/generateHashes.js

# Update database manually
mysql -u root -p leave_management
UPDATE users SET password = '<new_hash>' WHERE user_id = 'EMP001';
```

**Solution 3:** Check bcrypt installation
```bash
npm list bcrypt
# Should show bcrypt@5.1.1 or similar
```

---

### Problem: Session not persisting

**Error:** "Session expired" on every page

**Solution 1:** Check SESSION_SECRET
```bash
cat backend/.env
# Ensure SESSION_SECRET is set
```

**Solution 2:** Clear browser cookies
- Chrome: Settings → Privacy → Clear browsing data
- Firefox: Options → Privacy → Clear cookies

**Solution 3:** Check server logs
```bash
# Look for session errors in console
```

---

### Problem: Blank page or errors in browser

**Solution 1:** Check browser console
- Press F12
- Go to Console tab
- Look for JavaScript errors

**Solution 2:** Check file paths
```bash
ls frontend/
# Should see: index.html, dashboard.html, script.js, styles.css
```

**Solution 3:** Verify server is running
```bash
curl http://localhost:3000
# Should return HTML content
```

---

## Verification Checklist

After installation, verify:

- [ ] MySQL service is running
- [ ] Database `leave_management` exists
- [ ] All 4 tables created (users, leave_applications, leave_balance_history, audit_log)
- [ ] Sample users exist (admin, EMP001, EMP002, EMP003)
- [ ] Node.js dependencies installed (node_modules folder exists)
- [ ] .env file created and configured
- [ ] Server starts without errors
- [ ] Can access http://localhost:3000
- [ ] Can login as admin
- [ ] Can login as employee
- [ ] Dashboard displays correctly
- [ ] Can apply for leave (as employee)
- [ ] Can approve/reject leave (as admin)

---

## Next Steps

After successful installation:

1. **Change Passwords:**
   - Update all default passwords
   - Use strong, unique passwords

2. **Customize Configuration:**
   - Update company name in frontend
   - Adjust leave balance limits
   - Modify leave types if needed

3. **Add Real Users:**
   - Delete sample employees
   - Add actual company employees
   - Set correct departments

4. **Backup Database:**
   ```bash
   mysqldump -u root -p leave_management > backup.sql
   ```

5. **Review Security:**
   - Enable HTTPS in production
   - Configure firewall rules
   - Set up database backups

---

## Production Deployment

For production deployment, see:
- [Deployment Guide](DEPLOYMENT.md)
- [Security Guide](SECURITY.md)

---

## Getting Help

If you encounter issues not covered here:

1. Check server logs for errors
2. Check MySQL error logs
3. Review the [Troubleshooting](#troubleshooting) section
4. Check the main README.md
5. Review database documentation (docs/DATABASE.md)

---

**Installation complete!** 🎉

You should now have a fully functional Leave Management System running locally.

---

**Last Updated:** February 2026
