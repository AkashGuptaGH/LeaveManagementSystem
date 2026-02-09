# Leave Management System - Full Stack Application

A professional leave management system built with Node.js, Express, MySQL, and vanilla JavaScript. This system features a clean UI, robust backend, and comprehensive database design with focus on data integrity and security.

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Login Credentials](#login-credentials)
- [Security Features](#security-features)
- [Future Enhancements](#future-enhancements)

---

## Features

### Employee Features
- Secure login with session management
- Apply for different types of leave (casual, sick, vacation, emergency, maternity, paternity)
- View leave application history
- Track leave balance in real-time
- See approval/rejection status with reasons
- Dashboard with statistics

### Admin Features
- View all employee leave requests
- Approve or reject leave applications
- Provide detailed rejection reasons
- System-wide statistics dashboard
- Employee management overview
- Audit trail for all actions

### System Features
- Session-based authentication
- Password hashing with bcrypt
- Database transactions for data consistency
- Leave balance tracking and history
- Comprehensive audit logging
- RESTful API architecture
- Responsive UI design

---

## Technology Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Authentication:** bcrypt + express-session
- **ORM:** mysql2 (promise-based)

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables
- **Vanilla JavaScript** - No frameworks
- **Font Awesome** - Icons
- **Google Fonts** - Typography (Inter)

---

## Project Structure

```
leave-management-system/
│
├── backend/
│   ├── config/
│   │   └── database.js              # Database connection configuration
│   ├── controllers/
│   │   ├── authController.js        # Authentication logic
│   │   └── leaveController.js       # Leave management logic
│   ├── middleware/
│   │   └── auth.js                  # Authentication middleware
│   ├── routes/
│   │   └── api.js                   # API route definitions
│   ├── utils/
│   │   └── generateHashes.js        # Password hash generator
│   ├── .env.example                 # Environment variables template
│   └── server.js                    # Main server file
│
├── frontend/
│   ├── index.html                   # Login page
│   ├── dashboard.html               # Dashboard page
│   ├── styles.css                   # All styles
│   └── script.js                    # Frontend JavaScript
│
├── database/
│   ├── schema.sql                   # Database schema
│   └── seed.sql                     # Sample data
│
├── docs/
│   └── (documentation files)
│
├── .gitignore
├── package.json
└── README.md                        # This file
```

---

## Database Schema

### Tables Overview

#### 1. users
Stores user account information including employees and admins.

| Column | Type | Description |
|--------|------|-------------|
| user_id | VARCHAR(10) PK | Employee ID or admin username |
| password | VARCHAR(255) | Bcrypt hashed password |
| name | VARCHAR(100) | Full name |
| email | VARCHAR(100) | Email address (unique) |
| department | VARCHAR(50) | Department name |
| role | ENUM | 'employee' or 'admin' |
| annual_leave_balance | INT | Remaining leave days (default: 20) |
| created_at | TIMESTAMP | Account creation time |
| updated_at | TIMESTAMP | Last update time |

#### 2. leave_applications
Stores all leave applications with status tracking.

| Column | Type | Description |
|--------|------|-------------|
| leave_id | INT PK AUTO_INCREMENT | Unique leave ID |
| user_id | VARCHAR(10) FK | Reference to users table |
| leave_type | ENUM | Type of leave |
| start_date | DATE | Leave start date |
| end_date | DATE | Leave end date |
| total_days | INT | Number of leave days |
| reason | TEXT | Reason for leave |
| status | ENUM | 'pending', 'approved', 'rejected' |
| rejection_reason | TEXT | Admin's rejection reason |
| applied_date | DATE | Application submission date |
| reviewed_by | VARCHAR(10) FK | Admin who reviewed |
| reviewed_date | DATE | Review date |
| created_at | TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | Last update time |

#### 3. leave_balance_history
Tracks leave balance changes over time.

| Column | Type | Description |
|--------|------|-------------|
| history_id | INT PK AUTO_INCREMENT | Unique history ID |
| user_id | VARCHAR(10) FK | Reference to users |
| leave_id | INT FK | Reference to leave application |
| days_deducted | INT | Number of days deducted |
| balance_before | INT | Balance before deduction |
| balance_after | INT | Balance after deduction |
| transaction_date | TIMESTAMP | Transaction timestamp |

#### 4. audit_log
Comprehensive audit trail for all system activities.

| Column | Type | Description |
|--------|------|-------------|
| log_id | INT PK AUTO_INCREMENT | Unique log ID |
| user_id | VARCHAR(10) FK | User who performed action |
| action | VARCHAR(100) | Action type |
| details | TEXT | Additional details |
| ip_address | VARCHAR(45) | User's IP address |
| created_at | TIMESTAMP | Log timestamp |

### Indexes
- `idx_leave_user` - Fast lookup of user leaves
- `idx_leave_status` - Fast filtering by status
- `idx_leave_dates` - Fast date range queries
- `idx_audit_user` - Fast audit log by user
- `idx_audit_date` - Fast audit log by date

### Foreign Key Relationships
- `leave_applications.user_id` → `users.user_id` (CASCADE DELETE)
- `leave_applications.reviewed_by` → `users.user_id` (SET NULL)
- `leave_balance_history.user_id` → `users.user_id` (CASCADE DELETE)
- `leave_balance_history.leave_id` → `leave_applications.leave_id` (CASCADE DELETE)
- `audit_log.user_id` → `users.user_id` (CASCADE DELETE)

---

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Step 1: Clone or Download
```bash
cd leave-management-system
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Database
```bash
# Login to MySQL
mysql -u root -p

# Create database and tables
source database/schema.sql

# Insert sample data
source database/seed.sql

# Exit MySQL
exit
```

### Step 4: Configure Environment
```bash
# Copy environment template
cp backend/.env.example backend/.env

# Edit .env file with your settings
nano backend/.env
```

### Step 5: Start Server
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

---

## Configuration

### Environment Variables (.env)

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=leave_management
JWT_SECRET=your_secret_key_here
SESSION_SECRET=your_session_secret_here
NODE_ENV=development
```

### Important Notes
- Change `DB_PASSWORD` to your MySQL root password
- Generate strong random strings for `JWT_SECRET` and `SESSION_SECRET`
- Set `NODE_ENV=production` for production deployment
- Never commit `.env` file to version control

---

## Usage

### Accessing the Application

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Open browser:**
   Navigate to `http://localhost:3000`

3. **Login:**
   Use credentials from the table below

### Employee Workflow

1. Login with employee credentials
2. View dashboard showing:
   - Total leave applications
   - Pending, approved, rejected counts
   - Used and remaining leave balance
3. Click "Apply for Leave"
4. Fill in the form:
   - Select leave type
   - Choose start and end dates
   - Provide detailed reason
5. Submit application
6. View status updates in dashboard

### Admin Workflow

1. Login with admin credentials
2. View admin dashboard showing:
   - Total leaves across all employees
   - Pending review count
   - Total approved leaves
   - Total employee count
3. Review leave requests in table
4. For pending requests:
   - Click "Approve" to approve
   - Click "Reject" and enter reason to reject
5. View updated statistics

---

## API Documentation

### Authentication Endpoints

#### POST /api/login
Login to the system.

**Request:**
```json
{
  "username": "EMP001",
  "password": "pass123"
}
```

**Response:**
```json
{
  "success": true,
  "redirect": "/dashboard.html?id=EMP001",
  "user": {
    "id": "EMP001",
    "name": "John Smith",
    "email": "john@company.com",
    "department": "Sales",
    "role": "employee"
  }
}
```

#### POST /api/logout
Logout and destroy session.

**Response:**
```json
{
  "success": true
}
```

#### GET /api/check-session
Verify current session status.

**Response:**
```json
{
  "authenticated": true,
  "user": {
    "id": "EMP001",
    "name": "John Smith",
    "role": "employee"
  }
}
```

### Leave Management Endpoints

#### GET /api/leaves
Get current user's leave applications. (Requires authentication)

**Response:**
```json
{
  "success": true,
  "leaves": [
    {
      "leave_id": 1,
      "user_id": "EMP001",
      "leave_type": "casual",
      "start_date": "2026-02-10",
      "end_date": "2026-02-12",
      "total_days": 3,
      "reason": "Family wedding",
      "status": "approved",
      "applied_date": "2026-02-05"
    }
  ]
}
```

#### GET /api/leaves/all
Get all leave applications (admin only).

**Response:**
```json
{
  "success": true,
  "leaves": [
    {
      "leave_id": 1,
      "user_id": "EMP001",
      "name": "John Smith",
      "department": "Sales",
      "leave_type": "casual",
      "start_date": "2026-02-10",
      "end_date": "2026-02-12",
      "total_days": 3,
      "reason": "Family wedding",
      "status": "approved"
    }
  ]
}
```

#### POST /api/leaves/apply
Submit a new leave application. (Requires authentication)

**Request:**
```json
{
  "leaveType": "casual",
  "startDate": "2026-02-15",
  "endDate": "2026-02-16",
  "reason": "Personal work",
  "totalDays": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Leave application submitted successfully",
  "leaveId": 5
}
```

#### POST /api/leaves/approve
Approve a leave application. (Admin only)

**Request:**
```json
{
  "leaveId": 5
}
```

**Response:**
```json
{
  "success": true,
  "message": "Leave approved successfully"
}
```

#### POST /api/leaves/reject
Reject a leave application. (Admin only)

**Request:**
```json
{
  "leaveId": 5,
  "rejectionReason": "Insufficient staffing during this period"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Leave rejected successfully"
}
```

#### GET /api/stats
Get employee leave statistics. (Requires authentication)

**Response:**
```json
{
  "success": true,
  "stats": {
    "total": 5,
    "pending": 1,
    "approved": 3,
    "rejected": 1,
    "usedDays": 9,
    "balanceDays": 11
  }
}
```

#### GET /api/stats/admin
Get system-wide statistics. (Admin only)

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalLeaves": 15,
    "pendingLeaves": 4,
    "approvedLeaves": 8,
    "totalEmployees": 3
  }
}
```

---

## Login Credentials

### Admin Account
| Username | Password | Name | Role |
|----------|----------|------|------|
| admin | admin123 | System Administrator | Administrator |

### Employee Accounts
| Employee ID | Password | Name | Department |
|-------------|----------|------|------------|
| EMP001 | pass123 | John Smith | Sales |
| EMP002 | pass456 | Sarah Johnson | IT |
| EMP003 | pass789 | Mike Davis | Marketing |

**Note:** Change these passwords in production!

---

## Security Features

### Password Security
- All passwords are hashed using bcrypt with salt rounds of 10
- Passwords are never stored in plain text
- Password comparison happens server-side only

### Session Management
- Secure session-based authentication
- HttpOnly cookies to prevent XSS attacks
- Session expiry after 24 hours
- Secure flag enabled in production

### Database Security
- Prepared statements prevent SQL injection
- Foreign key constraints maintain referential integrity
- Transactions ensure data consistency
- Cascade deletes prevent orphan records

### API Security
- Authentication middleware on protected routes
- Role-based access control (RBAC)
- Input validation on all endpoints
- Error messages don't leak sensitive information

### Audit Trail
- All login/logout events logged
- All leave applications logged
- All admin actions logged
- IP addresses recorded for tracking

---

## Future Enhancements

### Planned Features
- Email notifications for leave status updates
- Calendar view for leave schedules
- Multi-level approval workflow
- Document upload support (medical certificates)
- Export reports to PDF/Excel
- Holiday calendar integration
- Leave carry-forward functionality
- Employee self-service profile updates
- Mobile application
- Advanced reporting and analytics
- Integration with HR systems
- Leave delegation for managers
- Automated leave accrual
- Department-wise leave policies

### Technical Improvements
- JWT authentication for API
- Redis for session storage
- Database connection pooling optimization
- API rate limiting
- Request logging middleware
- Unit and integration tests
- CI/CD pipeline
- Docker containerization
- Kubernetes deployment
- Database replication
- Load balancing
- CDN for static assets

---

## Troubleshooting

### Common Issues

**Issue:** Cannot connect to database
**Solution:** 
- Check MySQL is running: `systemctl status mysql`
- Verify credentials in `.env` file
- Ensure database exists: `SHOW DATABASES;`

**Issue:** Port 3000 already in use
**Solution:**
- Change PORT in `.env` file
- Or kill process: `lsof -ti:3000 | xargs kill`

**Issue:** Session not persisting
**Solution:**
- Check SESSION_SECRET is set in `.env`
- Clear browser cookies
- Restart server

**Issue:** Passwords not working
**Solution:**
- Ensure bcrypt is installed
- Check password hashes in database
- Use the generateHashes utility to create new hashes

---

## Development

### Running in Development Mode
```bash
npm run dev
```

### Generating Password Hashes
```bash
node backend/utils/generateHashes.js
```

### Database Reset
```bash
npm run db:reset
```

### Checking Logs
Application logs are written to console. For production, consider:
- Winston for structured logging
- Log rotation with PM2
- Centralized logging with ELK stack

---

## Deployment

### Production Checklist
- [ ] Change all default passwords
- [ ] Set strong SESSION_SECRET and JWT_SECRET
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up database backups
- [ ] Enable database SSL
- [ ] Set up monitoring
- [ ] Configure error tracking
- [ ] Optimize database indexes
- [ ] Set up load balancing
- [ ] Configure reverse proxy (Nginx)

### Recommended Hosting
- **Backend:** AWS EC2, DigitalOcean, Heroku
- **Database:** AWS RDS, Google Cloud SQL
- **Frontend:** AWS S3 + CloudFront, Netlify, Vercel

---

## License

This project is created for educational purposes. Feel free to use and modify as needed.

---

## Support

For issues or questions:
1. Check troubleshooting section
2. Review API documentation
3. Check database schema
4. Verify environment configuration

---

## Credits

Developed with focus on:
- Clean, maintainable code
- Database-first design
- Security best practices
- User-friendly interface
- Comprehensive documentation

---

**Version:** 1.0.0  
**Last Updated:** February 2026  
**Status:** Production Ready
