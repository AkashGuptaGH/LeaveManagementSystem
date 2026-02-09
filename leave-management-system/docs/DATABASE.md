# Database Documentation

## Overview
The Leave Management System uses MySQL as its relational database. The schema is designed with data integrity, performance, and scalability in mind.

---

## Design Principles

1. **Normalization:** Tables are normalized to 3NF to eliminate redundancy
2. **Referential Integrity:** Foreign keys enforce relationships
3. **Data Consistency:** Transactions ensure atomic operations
4. **Performance:** Strategic indexes for common queries
5. **Audit Trail:** Complete logging of all actions
6. **Scalability:** Design supports future growth

---

## Entity Relationship Diagram

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ user_id (PK)    │───┐
│ password        │   │
│ name            │   │
│ email           │   │
│ department      │   │
│ role            │   │
│ leave_balance   │   │
│ created_at      │   │
│ updated_at      │   │
└─────────────────┘   │
                      │
                      ├──────────────────────────────┐
                      │                              │
                      │                              │
         ┌────────────▼──────────────┐  ┌────────────▼─────────────┐
         │  leave_applications       │  │  leave_balance_history   │
         ├───────────────────────────┤  ├──────────────────────────┤
         │ leave_id (PK)             │  │ history_id (PK)          │
         │ user_id (FK)              │◄─┤ user_id (FK)             │
         │ leave_type                │  │ leave_id (FK)            │
         │ start_date                │  │ days_deducted            │
         │ end_date                  │  │ balance_before           │
         │ total_days                │  │ balance_after            │
         │ reason                    │  │ transaction_date         │
         │ status                    │  └──────────────────────────┘
         │ rejection_reason          │
         │ applied_date              │
         │ reviewed_by (FK)          │
         │ reviewed_date             │
         │ created_at                │
         │ updated_at                │
         └───────────────────────────┘
                      │
                      │
         ┌────────────▼──────────────┐
         │      audit_log            │
         ├───────────────────────────┤
         │ log_id (PK)               │
         │ user_id (FK)              │
         │ action                    │
         │ details                   │
         │ ip_address                │
         │ created_at                │
         └───────────────────────────┘
```

---

## Table Specifications

### 1. users

**Purpose:** Central repository for all system users (employees and admins)

**Columns:**
- `user_id` VARCHAR(10) PRIMARY KEY
  - Format: 'EMP001', 'EMP002', or 'admin'
  - Unique identifier for each user
  
- `password` VARCHAR(255) NOT NULL
  - Bcrypt hashed password
  - Never stored in plain text
  
- `name` VARCHAR(100) NOT NULL
  - Full name of the user
  
- `email` VARCHAR(100) UNIQUE NOT NULL
  - Email address (must be unique)
  - Used for notifications
  
- `department` VARCHAR(50) NOT NULL
  - User's department
  - Examples: Sales, IT, Marketing
  
- `role` ENUM('employee', 'admin') DEFAULT 'employee'
  - User role for access control
  - 'admin' has additional privileges
  
- `annual_leave_balance` INT DEFAULT 20
  - Remaining leave days
  - Decremented on leave approval
  - Default: 20 days per year
  
- `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  - Account creation timestamp
  
- `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  - Last modification timestamp

**Indexes:**
- PRIMARY KEY on `user_id`
- UNIQUE KEY on `email`

**Sample Data:**
```sql
INSERT INTO users VALUES
('admin', '$2b$10$...', 'System Administrator', 'admin@company.com', 'Administration', 'admin', 0),
('EMP001', '$2b$10$...', 'John Smith', 'john@company.com', 'Sales', 'employee', 17);
```

---

### 2. leave_applications

**Purpose:** Stores all leave requests with complete application details

**Columns:**
- `leave_id` INT PRIMARY KEY AUTO_INCREMENT
  - Unique identifier for each leave application
  
- `user_id` VARCHAR(10) FOREIGN KEY NOT NULL
  - References users.user_id
  - Employee who applied
  
- `leave_type` ENUM NOT NULL
  - Options: 'casual', 'sick', 'vacation', 'emergency', 'maternity', 'paternity'
  
- `start_date` DATE NOT NULL
  - Leave start date
  
- `end_date` DATE NOT NULL
  - Leave end date (inclusive)
  
- `total_days` INT NOT NULL
  - Number of leave days
  - Calculated as: (end_date - start_date) + 1
  
- `reason` TEXT NOT NULL
  - Detailed reason for leave
  
- `status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending'
  - Current status of application
  
- `rejection_reason` TEXT
  - Admin's reason if rejected
  - NULL if not rejected
  
- `applied_date` DATE NOT NULL
  - Date when application was submitted
  
- `reviewed_by` VARCHAR(10) FOREIGN KEY
  - References users.user_id
  - Admin who reviewed
  - NULL if pending
  
- `reviewed_date` DATE
  - Date when reviewed
  - NULL if pending

**Indexes:**
- PRIMARY KEY on `leave_id`
- INDEX on `user_id` (for fast user lookups)
- INDEX on `status` (for filtering pending/approved)
- INDEX on `start_date, end_date` (for date range queries)

**Foreign Keys:**
- `user_id` → `users.user_id` ON DELETE CASCADE
- `reviewed_by` → `users.user_id` ON DELETE SET NULL

**Business Rules:**
- end_date >= start_date
- total_days must match date calculation
- Can only be reviewed by admin role
- Once approved, cannot be changed
- Rejection must include rejection_reason

---

### 3. leave_balance_history

**Purpose:** Maintains historical record of leave balance changes

**Columns:**
- `history_id` INT PRIMARY KEY AUTO_INCREMENT
  
- `user_id` VARCHAR(10) FOREIGN KEY NOT NULL
  - Employee whose balance changed
  
- `leave_id` INT FOREIGN KEY NOT NULL
  - Related leave application
  
- `days_deducted` INT NOT NULL
  - Number of days deducted from balance
  
- `balance_before` INT NOT NULL
  - Balance before this transaction
  
- `balance_after` INT NOT NULL
  - Balance after this transaction
  - Should equal: balance_before - days_deducted
  
- `transaction_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  - When balance was updated

**Indexes:**
- PRIMARY KEY on `history_id`

**Foreign Keys:**
- `user_id` → `users.user_id` ON DELETE CASCADE
- `leave_id` → `leave_applications.leave_id` ON DELETE CASCADE

**Business Rules:**
- Created only when leave is approved
- balance_after = balance_before - days_deducted
- Immutable once created
- Used for audit and reporting

---

### 4. audit_log

**Purpose:** Complete audit trail of all system activities

**Columns:**
- `log_id` INT PRIMARY KEY AUTO_INCREMENT
  
- `user_id` VARCHAR(10) FOREIGN KEY NOT NULL
  - User who performed the action
  
- `action` VARCHAR(100) NOT NULL
  - Action type
  - Examples: 'LOGIN', 'LOGOUT', 'LEAVE_APPLY', 'LEAVE_APPROVE', 'LEAVE_REJECT'
  
- `details` TEXT
  - Additional context about the action
  
- `ip_address` VARCHAR(45)
  - User's IP address (supports IPv6)
  
- `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  - When action occurred

**Indexes:**
- PRIMARY KEY on `log_id`
- INDEX on `user_id` (for user activity reports)
- INDEX on `created_at` (for time-based queries)

**Foreign Keys:**
- `user_id` → `users.user_id` ON DELETE CASCADE

**Common Actions:**
- LOGIN: User logged in
- LOGOUT: User logged out
- LEAVE_APPLY: Leave application submitted
- LEAVE_APPROVE: Admin approved leave
- LEAVE_REJECT: Admin rejected leave

---

## Common Queries

### Get Employee Leave Summary
```sql
SELECT 
    u.user_id,
    u.name,
    u.department,
    u.annual_leave_balance,
    COUNT(la.leave_id) as total_applications,
    SUM(CASE WHEN la.status = 'pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN la.status = 'approved' THEN 1 ELSE 0 END) as approved,
    SUM(CASE WHEN la.status = 'rejected' THEN 1 ELSE 0 END) as rejected
FROM users u
LEFT JOIN leave_applications la ON u.user_id = la.user_id
WHERE u.role = 'employee'
GROUP BY u.user_id;
```

### Get Pending Leave Requests
```sql
SELECT 
    la.leave_id,
    la.user_id,
    u.name,
    u.department,
    la.leave_type,
    la.start_date,
    la.end_date,
    la.total_days,
    la.reason,
    la.applied_date
FROM leave_applications la
JOIN users u ON la.user_id = u.user_id
WHERE la.status = 'pending'
ORDER BY la.applied_date ASC;
```

### Get Leave Balance History
```sql
SELECT 
    lbh.history_id,
    lbh.user_id,
    u.name,
    la.leave_type,
    la.start_date,
    la.end_date,
    lbh.days_deducted,
    lbh.balance_before,
    lbh.balance_after,
    lbh.transaction_date
FROM leave_balance_history lbh
JOIN users u ON lbh.user_id = u.user_id
JOIN leave_applications la ON lbh.leave_id = la.leave_id
WHERE lbh.user_id = 'EMP001'
ORDER BY lbh.transaction_date DESC;
```

### Get Audit Trail for User
```sql
SELECT 
    log_id,
    action,
    details,
    ip_address,
    created_at
FROM audit_log
WHERE user_id = 'EMP001'
ORDER BY created_at DESC
LIMIT 50;
```

### Department-wise Leave Statistics
```sql
SELECT 
    u.department,
    COUNT(DISTINCT u.user_id) as total_employees,
    COUNT(la.leave_id) as total_applications,
    SUM(CASE WHEN la.status = 'approved' THEN la.total_days ELSE 0 END) as total_days_approved
FROM users u
LEFT JOIN leave_applications la ON u.user_id = la.user_id
WHERE u.role = 'employee'
GROUP BY u.department;
```

---

## Database Maintenance

### Backup Strategy
```bash
# Daily backup
mysqldump -u root -p leave_management > backup_$(date +%Y%m%d).sql

# Restore from backup
mysql -u root -p leave_management < backup_20260209.sql
```

### Optimize Tables
```sql
OPTIMIZE TABLE users;
OPTIMIZE TABLE leave_applications;
OPTIMIZE TABLE leave_balance_history;
OPTIMIZE TABLE audit_log;
```

### Check Table Integrity
```sql
CHECK TABLE users;
CHECK TABLE leave_applications;
```

### Analyze Query Performance
```sql
EXPLAIN SELECT * FROM leave_applications WHERE user_id = 'EMP001';
```

---

## Performance Considerations

### Index Usage
- Indexes on frequently queried columns (user_id, status, dates)
- Composite index on date ranges for calendar queries
- Avoid over-indexing (impacts INSERT/UPDATE performance)

### Query Optimization
- Use EXPLAIN to analyze query plans
- Avoid SELECT * in production queries
- Use LIMIT for large result sets
- Consider pagination for admin views

### Data Archival
- Archive old leave records (older than 2 years)
- Move to separate archive table
- Maintain audit logs for compliance period

---

## Security Best Practices

### Access Control
- Use separate database user for application
- Grant only necessary privileges (SELECT, INSERT, UPDATE)
- Never use root user in production

### Data Protection
- Enable MySQL SSL connections
- Encrypt sensitive data at rest
- Regular security audits

### Backup Security
- Encrypt backup files
- Store backups in secure location
- Test restore procedures regularly

---

## Troubleshooting

### Connection Issues
```sql
SHOW PROCESSLIST;
SHOW STATUS LIKE 'Threads_connected';
```

### Lock Issues
```sql
SHOW ENGINE INNODB STATUS;
SELECT * FROM information_schema.innodb_locks;
```

### Space Issues
```sql
SELECT 
    table_name,
    ROUND(data_length / 1024 / 1024, 2) as data_mb,
    ROUND(index_length / 1024 / 1024, 2) as index_mb
FROM information_schema.tables
WHERE table_schema = 'leave_management';
```

---

**Last Updated:** February 2026
