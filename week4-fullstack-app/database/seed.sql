-- Seed Data for ScholarSync Student Management System
USE scholarsync_sms_db;

INSERT INTO students (
  roll_number, first_name, last_name, email, phone,
  department, year_of_study, gpa, status, enrollment_date, address
) VALUES
  ('CS2024001', 'Aarav', 'Sharma', 'aarav.sharma@scholarsync.edu', '+91 98765 43210', 'Computer Science', 3, 9.15, 'Active', '2024-08-01', 'Bengaluru, Karnataka'),
  ('CS2024002', 'Priya', 'Nair', 'priya.nair@scholarsync.edu', '+91 98231 55412', 'Computer Science', 2, 8.84, 'Active', '2025-08-01', 'Kochi, Kerala'),
  ('DS2023003', 'Rohan', 'Verma', 'rohan.verma@scholarsync.edu', '+91 97654 11223', 'Data Science', 4, 9.42, 'Active', '2023-08-01', 'Pune, Maharashtra'),
  ('EC2024004', 'Ananya', 'Iyer', 'ananya.iyer@scholarsync.edu', '+91 98450 99887', 'Electronics', 3, 8.45, 'Active', '2024-08-01', 'Chennai, Tamil Nadu'),
  ('ME2023005', 'Vikram', 'Reddy', 'vikram.reddy@scholarsync.edu', '+91 99123 44556', 'Mechanical', 4, 7.60, 'On Leave', '2023-08-01', 'Hyderabad, Telangana'),
  ('CS2022006', 'Sneha', 'Patel', 'sneha.patel@scholarsync.edu', '+91 98980 77665', 'Computer Science', 4, 9.65, 'Graduated', '2022-08-01', 'Ahmedabad, Gujarat'),
  ('DS2025007', 'Kabir', 'Mehta', 'kabir.mehta@scholarsync.edu', '+91 98111 22334', 'Data Science', 1, 8.20, 'Active', '2026-08-01', 'New Delhi, Delhi'),
  ('CE2024008', 'Meera', 'Krishnan', 'meera.krishnan@scholarsync.edu', '+91 94470 33445', 'Civil', 2, 7.95, 'Active', '2025-08-01', 'Coimbatore, Tamil Nadu'),
  ('BA2024009', 'Aditya', 'Joshi', 'aditya.joshi@scholarsync.edu', '+91 97300 66778', 'Business Analytics', 3, 6.40, 'Probation', '2024-08-01', 'Jaipur, Rajasthan'),
  ('EC2025010', 'Divya', 'Menon', 'divya.menon@scholarsync.edu', '+91 98470 12345', 'Electronics', 1, 8.75, 'Active', '2026-08-01', 'Thiruvananthapuram, Kerala'),
  ('ME2025011', 'Siddharth', 'Kapoor', 'siddharth.kapoor@scholarsync.edu', '+91 99001 78901', 'Mechanical', 2, 8.10, 'Active', '2025-08-01', 'Chandigarh, Punjab'),
  ('BA2022012', 'Nandini', 'Rao', 'nandini.rao@scholarsync.edu', '+91 98860 54321', 'Business Analytics', 4, 9.05, 'Graduated', '2022-08-01', 'Mysuru, Karnataka')
ON DUPLICATE KEY UPDATE
  first_name = VALUES(first_name),
  last_name = VALUES(last_name),
  department = VALUES(department),
  gpa = VALUES(gpa),
  status = VALUES(status);
