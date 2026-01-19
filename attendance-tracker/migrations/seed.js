require('dotenv').config();
const { query } = require('../config/database');

/**
 * Seed Database with Sample Data
 * 
 * This script populates the database with realistic sample data
 * for testing and demonstration purposes.
 */

const seedData = async () => {
  try {
    console.log('Seeding database with sample data...\n');

    // 1. Seed Students
    console.log('Seeding students...');
    await query(`
      INSERT INTO students (enrollment_number, first_name, last_name, email, phone, program, semester) VALUES
      ('20IT001', 'Raj', 'Patel', 'raj.patel@charusat.edu.in', '9876543210', 'B.Tech IT', 6),
      ('20IT002', 'Priya', 'Shah', 'priya.shah@charusat.edu.in', '9876543211', 'B.Tech IT', 6),
      ('20IT003', 'Arjun', 'Desai', 'arjun.desai@charusat.edu.in', '9876543212', 'B.Tech IT', 6),
      ('20IT004', 'Neha', 'Mehta', 'neha.mehta@charusat.edu.in', '9876543213', 'B.Tech IT', 6),
      ('20IT005', 'Vikas', 'Sharma', 'vikas.sharma@charusat.edu.in', '9876543214', 'B.Tech IT', 6),
      ('20IT006', 'Kavya', 'Joshi', 'kavya.joshi@charusat.edu.in', '9876543215', 'B.Tech IT', 6),
      ('20IT007', 'Rohit', 'Trivedi', 'rohit.trivedi@charusat.edu.in', '9876543216', 'B.Tech IT', 6),
      ('20IT008', 'Ananya', 'Pandya', 'ananya.pandya@charusat.edu.in', '9876543217', 'B.Tech IT', 6),
      ('20IT009', 'Karan', 'Parikh', 'karan.parikh@charusat.edu.in', '9876543218', 'B.Tech IT', 6),
      ('20IT010', 'Riya', 'Modi', 'riya.modi@charusat.edu.in', '9876543219', 'B.Tech IT', 6),
      ('20CE001', 'Amit', 'Patel', 'amit.patel@charusat.edu.in', '9876543220', 'B.Tech CE', 6),
      ('20CE002', 'Diya', 'Shah', 'diya.shah@charusat.edu.in', '9876543221', 'B.Tech CE', 6),
      ('20CE003', 'Harsh', 'Desai', 'harsh.desai@charusat.edu.in', '9876543222', 'B.Tech CE', 6),
      ('20CE004', 'Isha', 'Mehta', 'isha.mehta@charusat.edu.in', '9876543223', 'B.Tech CE', 6),
      ('20CE005', 'Jay', 'Sharma', 'jay.sharma@charusat.edu.in', '9876543224', 'B.Tech CE', 6)
      ON CONFLICT (enrollment_number) DO NOTHING;
    `);
    console.log('✓ Students seeded\n');

    // 2. Seed Faculty
    console.log('Seeding faculty...');
    await query(`
      INSERT INTO faculty (employee_id, first_name, last_name, email, phone, department, designation) VALUES
      ('FAC001', 'Dr. Suresh', 'Kumar', 'suresh.kumar@charusat.ac.in', '9123456789', 'Computer Science', 'Professor'),
      ('FAC002', 'Prof. Meena', 'Patel', 'meena.patel@charusat.ac.in', '9123456790', 'Computer Science', 'Associate Professor'),
      ('FAC003', 'Dr. Ramesh', 'Desai', 'ramesh.desai@charusat.ac.in', '9123456791', 'Computer Science', 'Assistant Professor'),
      ('FAC004', 'Prof. Anjali', 'Shah', 'anjali.shah@charusat.ac.in', '9123456792', 'Civil Engineering', 'Professor'),
      ('FAC005', 'Dr. Vikram', 'Mehta', 'vikram.mehta@charusat.ac.in', '9123456793', 'Civil Engineering', 'Associate Professor')
      ON CONFLICT (employee_id) DO NOTHING;
    `);
    console.log('✓ Faculty seeded\n');

    // 3. Seed Courses
    console.log('Seeding courses...');
    await query(`
      INSERT INTO courses (course_code, course_name, credits, department, semester, academic_year) VALUES
      ('IT301', 'Database Management Systems', 4, 'Computer Science', 6, '2025-26'),
      ('IT302', 'Software Engineering', 4, 'Computer Science', 6, '2025-26'),
      ('IT303', 'Web Technologies', 3, 'Computer Science', 6, '2025-26'),
      ('IT304', 'Computer Networks', 4, 'Computer Science', 6, '2025-26'),
      ('CE301', 'Structural Analysis', 4, 'Civil Engineering', 6, '2025-26'),
      ('CE302', 'Geotechnical Engineering', 3, 'Civil Engineering', 6, '2025-26')
      ON CONFLICT (course_code) DO NOTHING;
    `);
    console.log('✓ Courses seeded\n');

    // 4. Seed Course Sections
    console.log('Seeding course sections...');
    await query(`
      INSERT INTO course_sections (course_id, section_name, faculty_id, max_students, room_number, schedule) VALUES
      (1, 'A', 1, 60, 'LT-201', 'Mon-Wed 10:00-11:00'),
      (1, 'B', 2, 60, 'LT-202', 'Tue-Thu 10:00-11:00'),
      (2, 'A', 2, 60, 'LT-203', 'Mon-Wed 11:00-12:00'),
      (3, 'A', 3, 60, 'LT-204', 'Tue-Thu 11:00-12:00'),
      (4, 'A', 1, 60, 'LT-205', 'Wed-Fri 09:00-10:00'),
      (5, 'A', 4, 60, 'LT-301', 'Mon-Wed 10:00-11:00'),
      (6, 'A', 5, 60, 'LT-302', 'Tue-Thu 10:00-11:00')
      ON CONFLICT (course_id, section_name) DO NOTHING;
    `);
    console.log('✓ Course sections seeded\n');

    // 5. Seed Enrollments (IT students in IT courses, CE students in CE courses)
    console.log('Seeding enrollments...');
    
    // IT students enrolled in IT course sections
    await query(`
      INSERT INTO enrollments (student_id, section_id, status) VALUES
      -- DBMS Section A (IT students 1-5)
      (1, 1, 'active'), (2, 1, 'active'), (3, 1, 'active'), (4, 1, 'active'), (5, 1, 'active'),
      -- DBMS Section B (IT students 6-10)
      (6, 2, 'active'), (7, 2, 'active'), (8, 2, 'active'), (9, 2, 'active'), (10, 2, 'active'),
      -- Software Engineering (All IT students)
      (1, 3, 'active'), (2, 3, 'active'), (3, 3, 'active'), (4, 3, 'active'), (5, 3, 'active'),
      (6, 3, 'active'), (7, 3, 'active'), (8, 3, 'active'), (9, 3, 'active'), (10, 3, 'active'),
      -- Web Technologies (All IT students)
      (1, 4, 'active'), (2, 4, 'active'), (3, 4, 'active'), (4, 4, 'active'), (5, 4, 'active'),
      (6, 4, 'active'), (7, 4, 'active'), (8, 4, 'active'), (9, 4, 'active'), (10, 4, 'active'),
      -- Computer Networks (All IT students)
      (1, 5, 'active'), (2, 5, 'active'), (3, 5, 'active'), (4, 5, 'active'), (5, 5, 'active'),
      (6, 5, 'active'), (7, 5, 'active'), (8, 5, 'active'), (9, 5, 'active'), (10, 5, 'active'),
      -- Structural Analysis (CE students)
      (11, 6, 'active'), (12, 6, 'active'), (13, 6, 'active'), (14, 6, 'active'), (15, 6, 'active'),
      -- Geotechnical Engineering (CE students)
      (11, 7, 'active'), (12, 7, 'active'), (13, 7, 'active'), (14, 7, 'active'), (15, 7, 'active')
      ON CONFLICT (student_id, section_id) DO NOTHING;
    `);
    console.log('✓ Enrollments seeded\n');

    // 6. Seed Lecture Sessions (Last 2 weeks)
    console.log('Seeding lecture sessions...');
    await query(`
      INSERT INTO lecture_sessions (section_id, lecture_date, lecture_time, duration_minutes, topic, lecture_type) VALUES
      -- DBMS Section A lectures
      (1, CURRENT_DATE - INTERVAL '14 days', '10:00:00', 60, 'Introduction to DBMS', 'theory'),
      (1, CURRENT_DATE - INTERVAL '12 days', '10:00:00', 60, 'ER Modeling', 'theory'),
      (1, CURRENT_DATE - INTERVAL '10 days', '10:00:00', 60, 'Relational Model', 'theory'),
      (1, CURRENT_DATE - INTERVAL '7 days', '10:00:00', 60, 'SQL Basics', 'theory'),
      (1, CURRENT_DATE - INTERVAL '5 days', '10:00:00', 60, 'SQL Advanced', 'practical'),
      (1, CURRENT_DATE - INTERVAL '3 days', '10:00:00', 60, 'Normalization', 'theory'),
      (1, CURRENT_DATE - INTERVAL '1 day', '10:00:00', 60, 'Transactions', 'theory'),
      
      -- DBMS Section B lectures
      (2, CURRENT_DATE - INTERVAL '13 days', '10:00:00', 60, 'Introduction to DBMS', 'theory'),
      (2, CURRENT_DATE - INTERVAL '11 days', '10:00:00', 60, 'ER Modeling', 'theory'),
      (2, CURRENT_DATE - INTERVAL '9 days', '10:00:00', 60, 'Relational Model', 'theory'),
      (2, CURRENT_DATE - INTERVAL '6 days', '10:00:00', 60, 'SQL Basics', 'theory'),
      (2, CURRENT_DATE - INTERVAL '4 days', '10:00:00', 60, 'SQL Advanced', 'practical'),
      (2, CURRENT_DATE - INTERVAL '2 days', '10:00:00', 60, 'Normalization', 'theory'),
      
      -- Software Engineering lectures
      (3, CURRENT_DATE - INTERVAL '14 days', '11:00:00', 60, 'SDLC Models', 'theory'),
      (3, CURRENT_DATE - INTERVAL '12 days', '11:00:00', 60, 'Agile Methodology', 'theory'),
      (3, CURRENT_DATE - INTERVAL '10 days', '11:00:00', 60, 'Requirements Engineering', 'theory'),
      (3, CURRENT_DATE - INTERVAL '7 days', '11:00:00', 60, 'Design Patterns', 'theory'),
      (3, CURRENT_DATE - INTERVAL '5 days', '11:00:00', 60, 'Testing Strategies', 'theory'),
      (3, CURRENT_DATE - INTERVAL '3 days', '11:00:00', 60, 'DevOps Basics', 'theory'),
      
      -- Web Technologies lectures
      (4, CURRENT_DATE - INTERVAL '13 days', '11:00:00', 60, 'HTML & CSS', 'practical'),
      (4, CURRENT_DATE - INTERVAL '11 days', '11:00:00', 60, 'JavaScript Basics', 'practical'),
      (4, CURRENT_DATE - INTERVAL '9 days', '11:00:00', 60, 'DOM Manipulation', 'practical'),
      (4, CURRENT_DATE - INTERVAL '6 days', '11:00:00', 60, 'Node.js Introduction', 'theory'),
      (4, CURRENT_DATE - INTERVAL '4 days', '11:00:00', 60, 'Express Framework', 'practical'),
      (4, CURRENT_DATE - INTERVAL '2 days', '11:00:00', 60, 'REST APIs', 'practical')
      
      ON CONFLICT (section_id, lecture_date, lecture_time) DO NOTHING;
    `);
    console.log('✓ Lecture sessions seeded\n');

    // 7. Seed Attendance Records (varied attendance for realism)
    console.log('Seeding attendance records...');
    
    // Get lecture IDs
    const lecturesResult = await query('SELECT lecture_id, section_id FROM lecture_sessions ORDER BY lecture_id');
    const lectures = lecturesResult.rows;
    
    // Get enrollments
    const enrollmentsResult = await query('SELECT student_id, section_id FROM enrollments WHERE status = $1', ['active']);
    const enrollments = enrollmentsResult.rows;
    
    for (const lecture of lectures) {
      // Get students enrolled in this section
      const studentsInSection = enrollments.filter(e => e.section_id === lecture.section_id);
      
      for (const enrollment of studentsInSection) {
        // Randomly mark attendance (80% present, 20% absent for realistic data)
        const isPresent = Math.random() > 0.2;
        const status = isPresent ? 'present' : 'absent';
        
        await query(`
          INSERT INTO attendance_records (lecture_id, student_id, status, marked_by)
          VALUES ($1, $2, $3, 1)
          ON CONFLICT (lecture_id, student_id) DO NOTHING
        `, [lecture.lecture_id, enrollment.student_id, status]);
      }
    }
    console.log('✓ Attendance records seeded\n');

    // 8. Seed Sample Correction (for demonstration)
    console.log('Seeding sample attendance correction...');
    await query(`
      INSERT INTO attendance_corrections (attendance_id, original_status, new_status, reason, corrected_by, approval_status)
      VALUES (1, 'absent', 'present', 'Student was present but marked absent due to system error', 1, 'approved')
      ON CONFLICT DO NOTHING;
    `);
    console.log('✓ Sample correction seeded\n');

    console.log('✅ Database seeding completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run seeding if executed directly
if (require.main === module) {
  seedData();
}

module.exports = { seedData };
