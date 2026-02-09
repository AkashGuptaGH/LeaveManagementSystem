USE leave_management;

INSERT INTO users (user_id, password, name, email, department, role, annual_leave_balance) VALUES
('admin', '$2b$10$rBV2kSLIxLe3fPPcVqU2uOX7rJKj8z5h3qJ8jXkJ7K9L8nM9oP0qS', 'System Administrator', 'admin@company.com', 'Administration', 'admin', 0),
('EMP001', '$2b$10$8Z9KjL1mN2oP3qR4sT5uV6wX7yA8bC9dE0fG1hI2jK3lM4nO5pQ6r', 'John Smith', 'john@company.com', 'Sales', 'employee', 17),
('EMP002', '$2b$10$7Y8ZjK0lM1nO2pQ3rS4tU5vW6xA7bC8dE9fG0hI1jK2lM3nO4pQ5r', 'Sarah Johnson', 'sarah@company.com', 'IT', 'employee', 20),
('EMP003', '$2b$10$6X7YiJ9kL0mN1oP2qR3sT4uV5wX6yA7bC8dE9fG0hI1jK2lM3nO4p', 'Mike Davis', 'mike@company.com', 'Marketing', 'employee', 20);

INSERT INTO leave_applications (user_id, leave_type, start_date, end_date, total_days, reason, status, applied_date, reviewed_by, reviewed_date) VALUES
('EMP001', 'casual', '2026-02-10', '2026-02-12', 3, 'Family wedding ceremony', 'approved', '2026-02-05', 'admin', '2026-02-06'),
('EMP001', 'sick', '2026-01-20', '2026-01-22', 3, 'Flu and high fever', 'rejected', '2026-01-19', 'admin', '2026-01-20'),
('EMP001', 'vacation', '2026-03-15', '2026-03-22', 8, 'Planned family vacation to Goa', 'pending', '2026-02-08', NULL, NULL),
('EMP002', 'casual', '2026-02-15', '2026-02-16', 2, 'Personal errands', 'pending', '2026-02-08', NULL, NULL);

UPDATE leave_applications 
SET rejection_reason = 'Insufficient medical documentation' 
WHERE user_id = 'EMP001' AND status = 'rejected';

INSERT INTO leave_balance_history (user_id, leave_id, days_deducted, balance_before, balance_after) VALUES
('EMP001', 1, 3, 20, 17);

INSERT INTO audit_log (user_id, action, details, ip_address) VALUES
('admin', 'LOGIN', 'Admin logged in successfully', '127.0.0.1'),
('EMP001', 'LOGIN', 'Employee logged in successfully', '127.0.0.1'),
('EMP001', 'LEAVE_APPLY', 'Applied for casual leave (3 days)', '127.0.0.1'),
('admin', 'LEAVE_APPROVE', 'Approved leave application L001 for EMP001', '127.0.0.1'),
('admin', 'LEAVE_REJECT', 'Rejected leave application L002 for EMP001', '127.0.0.1');
