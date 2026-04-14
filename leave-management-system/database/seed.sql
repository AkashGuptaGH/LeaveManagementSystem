USE leave_management;

-- Reset and re-seed
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE users;
TRUNCATE TABLE departments;
TRUNCATE TABLE roles;
TRUNCATE TABLE leave_types;
TRUNCATE TABLE teams;
TRUNCATE TABLE leave_applications;
TRUNCATE TABLE leave_balance_history;
TRUNCATE TABLE audit_log;
TRUNCATE TABLE notifications;
TRUNCATE TABLE documents;
TRUNCATE TABLE comments;
TRUNCATE TABLE emergency_contacts;
TRUNCATE TABLE attendance_logs;
TRUNCATE TABLE performance_evaluations;
TRUNCATE TABLE holidays;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Departments
INSERT INTO departments (dept_name) VALUES ('Administration'), ('IT'), ('Sales'), ('HR'), ('Finance');

-- 2. Roles
INSERT INTO roles (role_name) VALUES ('admin'), ('employee'), ('manager');

-- 3. Leave Types
INSERT INTO leave_types (type_name, description, max_days_per_year) VALUES 
('Casual', 'Personal errands and small emergencies', 12),
('Sick', 'Medical emergencies/illness', 10),
('Vacation', 'Annual planned holidays', 20),
('Emergency', 'Unforeseen critical situations', 5);

-- 4. Teams
INSERT INTO teams (team_name, dept_id) VALUES 
('Core Admin', 1),
('Frontend Dev', 2),
('Backend Dev', 2),
('Regional Sales', 3);

-- 5. Users
INSERT INTO users (user_id, password, name, email, dept_id, role_id, team_id, annual_leave_balance) VALUES
('admin', '$2b$10$rBV2kSLIxLe3fPPcVqU2uOX7rJKj8z5h3qJ8jXkJ7K9L8nM9oP0qS', 'System Administrator', 'admin@company.com', 1, 1, 1, 0),
('EMP001', '$2b$10$8Z9KjL1mN2oP3qR4sT5uV6wX7yA8bC9dE0fG1hI2jK3lM4nO5pQ6r', 'John Smith', 'john@company.com', 2, 2, 2, 17),
('EMP002', '$2b$10$7Y8ZjK0lM1nO2pQ3rS4tU5vW6xA7bC8dE9fG0hI1jK2lM3nO4pQ5r', 'Sarah Johnson', 'sarah@company.com', 2, 3, 3, 20),
('EMP003', '$2b$10$6X7YiJ9kL0mN1oP2qR3sT4uV5wX6yA7bC8dE9fG0hI1jK2lM3nO4p', 'Mike Davis', 'mike@company.com', 3, 2, 4, 15);

-- Update Managers
UPDATE teams SET manager_id = 'admin' WHERE team_id = 1;
UPDATE teams SET manager_id = 'EMP002' WHERE team_id IN (2, 3);
UPDATE teams SET manager_id = 'EMP003' WHERE team_id = 4;

-- 6. Leave Applications
INSERT INTO leave_applications (user_id, leave_type_id, start_date, end_date, total_days, reason, status, applied_date, reviewed_by, reviewed_date) VALUES
('EMP001', 1, '2026-02-10', '2026-02-12', 3, 'Family wedding ceremony', 'approved', '2026-02-05', 'admin', '2026-02-06'),
('EMP001', 2, '2026-01-20', '2026-01-22', 3, 'Flu and high fever', 'rejected', '2026-01-19', 'admin', '2026-01-20'),
('EMP001', 3, '2026-03-15', '2026-03-22', 8, 'Planned family vacation', 'pending', '2026-02-08', NULL, NULL),
('EMP002', 1, '2026-02-15', '2026-02-16', 2, 'Personal errands', 'pending', '2026-02-08', NULL, NULL);

-- 7. Leave Balance History
INSERT INTO leave_balance_history (user_id, leave_id, days_deducted, balance_before, balance_after) VALUES
('EMP001', 1, 3, 20, 17);

-- 8. Audit Log
INSERT INTO audit_log (user_id, action, details, ip_address) VALUES
('admin', 'LOGIN', 'Admin logged in successfully', '127.0.0.1'),
('EMP001', 'LOGIN', 'Employee logged in successfully', '127.0.0.1');

-- 9. Notifications
INSERT INTO notifications (user_id, message) VALUES 
('EMP001', 'Your leave request for 2026-02-10 has been approved.'),
('EMP001', 'Your leave request for 2026-01-20 has been rejected.');

-- 10. Documents
INSERT INTO documents (leave_id, file_name, file_path) VALUES 
(2, 'medical_report.pdf', '/uploads/medical_report.pdf');

-- 11. Comments
INSERT INTO comments (leave_id, user_id, comment_text) VALUES 
(2, 'admin', 'Please provide a clearer medical certificate.'),
(3, 'EMP001', 'Handover discussed with Sarah.');

-- 12. Emergency Contacts
INSERT INTO emergency_contacts (user_id, contact_name, relationship, phone_number) VALUES 
('EMP001', 'Mary Smith', 'Spouse', '+1-555-0101'),
('EMP002', 'Robert Johnson', 'Brother', '+1-555-0102');

-- 13. Attendance Logs
INSERT INTO attendance_logs (user_id, log_date, check_in, check_out, status) VALUES 
('EMP001', '2026-03-18', '09:00:00', '18:00:00', 'present'),
('EMP002', '2026-03-18', '09:15:00', '18:10:00', 'present');

-- 14. Performance Evaluations
INSERT INTO performance_evaluations (user_id, reviewer_id, eval_date, rating, feedback) VALUES 
('EMP001', 'admin', '2026-01-15', 4, 'Great work on the frontend project.'),
('EMP002', 'admin', '2026-01-15', 5, 'Excellent leadership in Sarahs team.');

-- 15. Holidays
INSERT INTO holidays (holiday_date, holiday_name, description) VALUES 
('2026-01-01', 'New Years Day', 'Global celebration'),
('2026-12-25', 'Christmas', 'Annual holiday');
