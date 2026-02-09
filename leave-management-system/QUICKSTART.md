# Quick Start Guide

Get the Leave Management System running in 5 minutes!

---

## Prerequisites
- Node.js installed
- MySQL installed and running

---

## Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
# Login to MySQL
mysql -u root -p




# Insert sample data
source database/seed.sql

# Exit
exit
```

### 3. Configure Environment
```bash
# Copy template
cp backend/.env.example backend/.env

# Edit with your MySQL password
nano backend/.env  # or use any text editor
```

**Update this line:**
```
DB_PASSWORD=your_mysql_password_here
```

### 4. Start Server
```bash
npm start
```

### 5. Open Browser
Navigate to: **http://localhost:3000**

---

## Test Credentials

**Admin:**
- Username: `admin`
- Password: `admin123`

**Employee:**
- ID: `EMP001`
- Password: `pass123`

---

## What's Included

### Backend (Node.js + Express)
- RESTful API
- Session authentication
- MySQL integration
- Bcrypt password hashing

### Frontend (Vanilla JS)
- Clean, modern UI
- Responsive design
- Real-time updates
- No framework dependencies

### Database (MySQL)
- Normalized schema
- Foreign key constraints
- Audit logging
- Transaction support

---

## Project Structure

```
leave-management-system/
├── backend/              # Node.js backend
│   ├── config/          # Database config
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth middleware
│   ├── routes/          # API routes
│   └── server.js        # Entry point
├── frontend/            # HTML/CSS/JS
│   ├── index.html       # Login page
│   ├── dashboard.html   # Dashboard
│   ├── script.js        # Frontend logic
│   └── styles.css       # Styling
├── database/            # SQL files
│   ├── schema.sql       # Database schema
│   └── seed.sql         # Sample data
├── docs/                # Documentation
└── package.json         # Dependencies
```

---

## Key Features

### For Employees
✓ Apply for leave  
✓ Track applications  
✓ View leave balance  
✓ See approval status  

### For Admins
✓ Review all requests  
✓ Approve/reject leaves  
✓ View statistics  
✓ Manage employees  

### System Features
✓ Secure authentication  
✓ Session management  
✓ Audit trail  
✓ Transaction safety  

---

## Common Commands

```bash
# Start server
npm start

# Development mode (auto-reload)
npm run dev

# Reset database
npm run db:reset

# Generate password hashes
node backend/utils/generateHashes.js
```

---

## Troubleshooting

**Can't connect to database?**
- Check MySQL is running
- Verify password in `.env` file

**Port 3000 in use?**
- Change PORT in `.env` file
- Or: `lsof -ti:3000 | xargs kill`

**Login not working?**
- Check database has users
- Verify bcrypt is installed

---

## Next Steps

1. ✓ Read full [README.md](README.md)
2. ✓ Review [Database Documentation](docs/DATABASE.md)
3. ✓ Check [Installation Guide](docs/INSTALLATION.md)
4. ✓ Change default passwords
5. ✓ Customize for your company

---

## Need Help?

Check the documentation:
- `README.md` - Main documentation
- `docs/INSTALLATION.md` - Detailed setup guide
- `docs/DATABASE.md` - Database structure
- Code comments - All files are well-commented

---

**You're all set!** 🚀

The system is ready to use. Login and explore the features!

---

**Last Updated:** February 2026
