-- Sample Data for Medical Appointment System
-- Note: Admin user should be created using scripts/createAdmin.js

USE medical_appointments;

-- Insert Departments
INSERT INTO departments (name, description) VALUES
('Cardiology', 'Heart and cardiovascular system specialists'),
('Neurology', 'Brain and nervous system specialists'),
('Orthopedics', 'Bones, joints, and musculoskeletal system specialists');

-- Insert Doctors for Cardiology
INSERT INTO doctors (department_id, name, specialization, profile_photo, years_of_experience, email, phone) VALUES
(1, 'Dr. Sarah Johnson', 'Cardiac Surgeon', 'https://i.pravatar.cc/150?img=1', 15, 'sarah.johnson@hospital.com', '+1-555-0101'),
(1, 'Dr. Michael Chen', 'Cardiologist', 'https://i.pravatar.cc/150?img=2', 12, 'michael.chen@hospital.com', '+1-555-0102'),
(1, 'Dr. Emily Rodriguez', 'Interventional Cardiologist', 'https://i.pravatar.cc/150?img=3', 10, 'emily.rodriguez@hospital.com', '+1-555-0103'),
(1, 'Dr. James Wilson', 'Heart Failure Specialist', 'https://i.pravatar.cc/150?img=4', 18, 'james.wilson@hospital.com', '+1-555-0104'),
(1, 'Dr. Lisa Anderson', 'Electrophysiologist', 'https://i.pravatar.cc/150?img=5', 8, 'lisa.anderson@hospital.com', '+1-555-0105');

-- Insert Doctors for Neurology
INSERT INTO doctors (department_id, name, specialization, profile_photo, years_of_experience, email, phone) VALUES
(2, 'Dr. Robert Taylor', 'Neurosurgeon', 'https://i.pravatar.cc/150?img=6', 20, 'robert.taylor@hospital.com', '+1-555-0201'),
(2, 'Dr. Maria Garcia', 'Neurologist', 'https://i.pravatar.cc/150?img=7', 14, 'maria.garcia@hospital.com', '+1-555-0202'),
(2, 'Dr. David Brown', 'Epilepsy Specialist', 'https://i.pravatar.cc/150?img=8', 11, 'david.brown@hospital.com', '+1-555-0203'),
(2, 'Dr. Jennifer Lee', 'Movement Disorders Specialist', 'https://i.pravatar.cc/150?img=9', 9, 'jennifer.lee@hospital.com', '+1-555-0204'),
(2, 'Dr. Christopher Martinez', 'Stroke Specialist', 'https://i.pravatar.cc/150?img=10', 13, 'christopher.martinez@hospital.com', '+1-555-0205');

-- Insert Doctors for Orthopedics
INSERT INTO doctors (department_id, name, specialization, profile_photo, years_of_experience, email, phone) VALUES
(3, 'Dr. Amanda White', 'Orthopedic Surgeon', 'https://i.pravatar.cc/150?img=11', 16, 'amanda.white@hospital.com', '+1-555-0301'),
(3, 'Dr. Kevin Thompson', 'Sports Medicine Specialist', 'https://i.pravatar.cc/150?img=12', 10, 'kevin.thompson@hospital.com', '+1-555-0302'),
(3, 'Dr. Nicole Harris', 'Spine Specialist', 'https://i.pravatar.cc/150?img=13', 12, 'nicole.harris@hospital.com', '+1-555-0303'),
(3, 'Dr. Daniel Clark', 'Joint Replacement Specialist', 'https://i.pravatar.cc/150?img=14', 15, 'daniel.clark@hospital.com', '+1-555-0304'),
(3, 'Dr. Rachel Green', 'Pediatric Orthopedist', 'https://i.pravatar.cc/150?img=15', 7, 'rachel.green@hospital.com', '+1-555-0305');

-- Insert Doctor Schedules (Monday to Friday, 9 AM - 5 PM with lunch break)
-- For each doctor, create schedules for Monday (1) to Friday (5)
-- Morning: 09:00-12:00, Afternoon: 14:00-17:00

-- Cardiology Doctors Schedules
INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time) VALUES
-- Dr. Sarah Johnson (id: 1)
(1, 1, '09:00:00', '12:00:00'), (1, 1, '14:00:00', '17:00:00'),
(1, 2, '09:00:00', '12:00:00'), (1, 2, '14:00:00', '17:00:00'),
(1, 3, '09:00:00', '12:00:00'), (1, 3, '14:00:00', '17:00:00'),
(1, 4, '09:00:00', '12:00:00'), (1, 4, '14:00:00', '17:00:00'),
(1, 5, '09:00:00', '12:00:00'), (1, 5, '14:00:00', '17:00:00'),
-- Dr. Michael Chen (id: 2)
(2, 1, '09:00:00', '12:00:00'), (2, 1, '14:00:00', '17:00:00'),
(2, 2, '09:00:00', '12:00:00'), (2, 2, '14:00:00', '17:00:00'),
(2, 3, '09:00:00', '12:00:00'), (2, 3, '14:00:00', '17:00:00'),
(2, 4, '09:00:00', '12:00:00'), (2, 4, '14:00:00', '17:00:00'),
(2, 5, '09:00:00', '12:00:00'), (2, 5, '14:00:00', '17:00:00'),
-- Dr. Emily Rodriguez (id: 3)
(3, 1, '09:00:00', '12:00:00'), (3, 1, '14:00:00', '17:00:00'),
(3, 2, '09:00:00', '12:00:00'), (3, 2, '14:00:00', '17:00:00'),
(3, 3, '09:00:00', '12:00:00'), (3, 3, '14:00:00', '17:00:00'),
(3, 4, '09:00:00', '12:00:00'), (3, 4, '14:00:00', '17:00:00'),
(3, 5, '09:00:00', '12:00:00'), (3, 5, '14:00:00', '17:00:00'),
-- Dr. James Wilson (id: 4)
(4, 1, '09:00:00', '12:00:00'), (4, 1, '14:00:00', '17:00:00'),
(4, 2, '09:00:00', '12:00:00'), (4, 2, '14:00:00', '17:00:00'),
(4, 3, '09:00:00', '12:00:00'), (4, 3, '14:00:00', '17:00:00'),
(4, 4, '09:00:00', '12:00:00'), (4, 4, '14:00:00', '17:00:00'),
(4, 5, '09:00:00', '12:00:00'), (4, 5, '14:00:00', '17:00:00'),
-- Dr. Lisa Anderson (id: 5)
(5, 1, '09:00:00', '12:00:00'), (5, 1, '14:00:00', '17:00:00'),
(5, 2, '09:00:00', '12:00:00'), (5, 2, '14:00:00', '17:00:00'),
(5, 3, '09:00:00', '12:00:00'), (5, 3, '14:00:00', '17:00:00'),
(5, 4, '09:00:00', '12:00:00'), (5, 4, '14:00:00', '17:00:00'),
(5, 5, '09:00:00', '12:00:00'), (5, 5, '14:00:00', '17:00:00');

-- Neurology Doctors Schedules
INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time) VALUES
-- Dr. Robert Taylor (id: 6)
(6, 1, '09:00:00', '12:00:00'), (6, 1, '14:00:00', '17:00:00'),
(6, 2, '09:00:00', '12:00:00'), (6, 2, '14:00:00', '17:00:00'),
(6, 3, '09:00:00', '12:00:00'), (6, 3, '14:00:00', '17:00:00'),
(6, 4, '09:00:00', '12:00:00'), (6, 4, '14:00:00', '17:00:00'),
(6, 5, '09:00:00', '12:00:00'), (6, 5, '14:00:00', '17:00:00'),
-- Dr. Maria Garcia (id: 7)
(7, 1, '09:00:00', '12:00:00'), (7, 1, '14:00:00', '17:00:00'),
(7, 2, '09:00:00', '12:00:00'), (7, 2, '14:00:00', '17:00:00'),
(7, 3, '09:00:00', '12:00:00'), (7, 3, '14:00:00', '17:00:00'),
(7, 4, '09:00:00', '12:00:00'), (7, 4, '14:00:00', '17:00:00'),
(7, 5, '09:00:00', '12:00:00'), (7, 5, '14:00:00', '17:00:00'),
-- Dr. David Brown (id: 8)
(8, 1, '09:00:00', '12:00:00'), (8, 1, '14:00:00', '17:00:00'),
(8, 2, '09:00:00', '12:00:00'), (8, 2, '14:00:00', '17:00:00'),
(8, 3, '09:00:00', '12:00:00'), (8, 3, '14:00:00', '17:00:00'),
(8, 4, '09:00:00', '12:00:00'), (8, 4, '14:00:00', '17:00:00'),
(8, 5, '09:00:00', '12:00:00'), (8, 5, '14:00:00', '17:00:00'),
-- Dr. Jennifer Lee (id: 9)
(9, 1, '09:00:00', '12:00:00'), (9, 1, '14:00:00', '17:00:00'),
(9, 2, '09:00:00', '12:00:00'), (9, 2, '14:00:00', '17:00:00'),
(9, 3, '09:00:00', '12:00:00'), (9, 3, '14:00:00', '17:00:00'),
(9, 4, '09:00:00', '12:00:00'), (9, 4, '14:00:00', '17:00:00'),
(9, 5, '09:00:00', '12:00:00'), (9, 5, '14:00:00', '17:00:00'),
-- Dr. Christopher Martinez (id: 10)
(10, 1, '09:00:00', '12:00:00'), (10, 1, '14:00:00', '17:00:00'),
(10, 2, '09:00:00', '12:00:00'), (10, 2, '14:00:00', '17:00:00'),
(10, 3, '09:00:00', '12:00:00'), (10, 3, '14:00:00', '17:00:00'),
(10, 4, '09:00:00', '12:00:00'), (10, 4, '14:00:00', '17:00:00'),
(10, 5, '09:00:00', '12:00:00'), (10, 5, '14:00:00', '17:00:00');

-- Orthopedics Doctors Schedules
INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time) VALUES
-- Dr. Amanda White (id: 11)
(11, 1, '09:00:00', '12:00:00'), (11, 1, '14:00:00', '17:00:00'),
(11, 2, '09:00:00', '12:00:00'), (11, 2, '14:00:00', '17:00:00'),
(11, 3, '09:00:00', '12:00:00'), (11, 3, '14:00:00', '17:00:00'),
(11, 4, '09:00:00', '12:00:00'), (11, 4, '14:00:00', '17:00:00'),
(11, 5, '09:00:00', '12:00:00'), (11, 5, '14:00:00', '17:00:00'),
-- Dr. Kevin Thompson (id: 12)
(12, 1, '09:00:00', '12:00:00'), (12, 1, '14:00:00', '17:00:00'),
(12, 2, '09:00:00', '12:00:00'), (12, 2, '14:00:00', '17:00:00'),
(12, 3, '09:00:00', '12:00:00'), (12, 3, '14:00:00', '17:00:00'),
(12, 4, '09:00:00', '12:00:00'), (12, 4, '14:00:00', '17:00:00'),
(12, 5, '09:00:00', '12:00:00'), (12, 5, '14:00:00', '17:00:00'),
-- Dr. Nicole Harris (id: 13)
(13, 1, '09:00:00', '12:00:00'), (13, 1, '14:00:00', '17:00:00'),
(13, 2, '09:00:00', '12:00:00'), (13, 2, '14:00:00', '17:00:00'),
(13, 3, '09:00:00', '12:00:00'), (13, 3, '14:00:00', '17:00:00'),
(13, 4, '09:00:00', '12:00:00'), (13, 4, '14:00:00', '17:00:00'),
(13, 5, '09:00:00', '12:00:00'), (13, 5, '14:00:00', '17:00:00'),
-- Dr. Daniel Clark (id: 14)
(14, 1, '09:00:00', '12:00:00'), (14, 1, '14:00:00', '17:00:00'),
(14, 2, '09:00:00', '12:00:00'), (14, 2, '14:00:00', '17:00:00'),
(14, 3, '09:00:00', '12:00:00'), (14, 3, '14:00:00', '17:00:00'),
(14, 4, '09:00:00', '12:00:00'), (14, 4, '14:00:00', '17:00:00'),
(14, 5, '09:00:00', '12:00:00'), (14, 5, '14:00:00', '17:00:00'),
-- Dr. Rachel Green (id: 15)
(15, 1, '09:00:00', '12:00:00'), (15, 1, '14:00:00', '17:00:00'),
(15, 2, '09:00:00', '12:00:00'), (15, 2, '14:00:00', '17:00:00'),
(15, 3, '09:00:00', '12:00:00'), (15, 3, '14:00:00', '17:00:00'),
(15, 4, '09:00:00', '12:00:00'), (15, 4, '14:00:00', '17:00:00'),
(15, 5, '09:00:00', '12:00:00'), (15, 5, '14:00:00', '17:00:00');

