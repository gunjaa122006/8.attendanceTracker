const { query } = require('../config/database');

/**
 * Database Schema Creation
 * 
 * This script creates all necessary tables with proper constraints,
 * indexes, and relationships for the attendance tracking system.
 * 
 * Academic Structure:
 * Programs → Semesters → Courses → Sections
 * Students enroll in courses
 * Faculty teach courses
 * Lectures are held for courses
 * Attendance is marked per lecture per student
 */

const createTables = async () => {
  try {
    console.log('Creating database schema...\n');

    // 1. Students Table
    await query(`
      CREATE TABLE IF NOT EXISTS students (
        student_id SERIAL PRIMARY KEY,
        enrollment_number VARCHAR(20) UNIQUE NOT NULL,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(15),
        program VARCHAR(100) NOT NULL,
        semester INTEGER NOT NULL CHECK (semester >= 1 AND semester <= 8),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Created students table');

    // 2. Faculty Table
    await query(`
      CREATE TABLE IF NOT EXISTS faculty (
        faculty_id SERIAL PRIMARY KEY,
        employee_id VARCHAR(20) UNIQUE NOT NULL,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(15),
        department VARCHAR(100) NOT NULL,
        designation VARCHAR(50),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Created faculty table');

    // 3. Courses Table
    await query(`
      CREATE TABLE IF NOT EXISTS courses (
        course_id SERIAL PRIMARY KEY,
        course_code VARCHAR(20) UNIQUE NOT NULL,
        course_name VARCHAR(200) NOT NULL,
        credits INTEGER NOT NULL CHECK (credits > 0),
        department VARCHAR(100) NOT NULL,
        semester INTEGER NOT NULL CHECK (semester >= 1 AND semester <= 8),
        academic_year VARCHAR(20) NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Created courses table');

    // 4. Course Sections Table
    await query(`
      CREATE TABLE IF NOT EXISTS course_sections (
        section_id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
        section_name VARCHAR(10) NOT NULL,
        faculty_id INTEGER REFERENCES faculty(faculty_id) ON DELETE SET NULL,
        max_students INTEGER DEFAULT 60,
        room_number VARCHAR(20),
        schedule VARCHAR(200),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(course_id, section_name)
      );
    `);
    console.log('✓ Created course_sections table');

    // 5. Enrollments Table (Many-to-Many: Students ↔ Course Sections)
    await query(`
      CREATE TABLE IF NOT EXISTS enrollments (
        enrollment_id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
        section_id INTEGER NOT NULL REFERENCES course_sections(section_id) ON DELETE CASCADE,
        enrollment_date DATE DEFAULT CURRENT_DATE,
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'dropped', 'completed')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(student_id, section_id)
      );
    `);
    console.log('✓ Created enrollments table');

    // 6. Lecture Sessions Table
    await query(`
      CREATE TABLE IF NOT EXISTS lecture_sessions (
        lecture_id SERIAL PRIMARY KEY,
        section_id INTEGER NOT NULL REFERENCES course_sections(section_id) ON DELETE CASCADE,
        lecture_date DATE NOT NULL,
        lecture_time TIME NOT NULL,
        duration_minutes INTEGER DEFAULT 60,
        topic VARCHAR(200),
        lecture_type VARCHAR(20) DEFAULT 'theory' CHECK (lecture_type IN ('theory', 'practical', 'tutorial')),
        is_cancelled BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(section_id, lecture_date, lecture_time)
      );
    `);
    console.log('✓ Created lecture_sessions table');

    // 7. Attendance Records Table
    await query(`
      CREATE TABLE IF NOT EXISTS attendance_records (
        attendance_id SERIAL PRIMARY KEY,
        lecture_id INTEGER NOT NULL REFERENCES lecture_sessions(lecture_id) ON DELETE CASCADE,
        student_id INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
        status VARCHAR(10) NOT NULL CHECK (status IN ('present', 'absent')),
        marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        marked_by INTEGER REFERENCES faculty(faculty_id) ON DELETE SET NULL,
        remarks TEXT,
        UNIQUE(lecture_id, student_id)
      );
    `);
    console.log('✓ Created attendance_records table');

    // 8. Attendance Corrections Table (Audit Log)
    await query(`
      CREATE TABLE IF NOT EXISTS attendance_corrections (
        correction_id SERIAL PRIMARY KEY,
        attendance_id INTEGER NOT NULL REFERENCES attendance_records(attendance_id) ON DELETE CASCADE,
        original_status VARCHAR(10) NOT NULL,
        new_status VARCHAR(10) NOT NULL,
        reason TEXT NOT NULL,
        corrected_by INTEGER REFERENCES faculty(faculty_id) ON DELETE SET NULL,
        corrected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        approved_by INTEGER REFERENCES faculty(faculty_id) ON DELETE SET NULL,
        approval_status VARCHAR(20) DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected'))
      );
    `);
    console.log('✓ Created attendance_corrections table');

    console.log('\n✓ All tables created successfully!\n');
  } catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  }
};

const createIndexes = async () => {
  try {
    console.log('Creating indexes for performance optimization...\n');

    // Indexes for fast lookups
    await query('CREATE INDEX IF NOT EXISTS idx_students_enrollment ON students(enrollment_number);');
    await query('CREATE INDEX IF NOT EXISTS idx_students_program_semester ON students(program, semester);');
    
    await query('CREATE INDEX IF NOT EXISTS idx_faculty_employee ON faculty(employee_id);');
    
    await query('CREATE INDEX IF NOT EXISTS idx_courses_code ON courses(course_code);');
    await query('CREATE INDEX IF NOT EXISTS idx_courses_semester ON courses(semester, academic_year);');
    
    await query('CREATE INDEX IF NOT EXISTS idx_sections_course ON course_sections(course_id);');
    await query('CREATE INDEX IF NOT EXISTS idx_sections_faculty ON course_sections(faculty_id);');
    
    await query('CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);');
    await query('CREATE INDEX IF NOT EXISTS idx_enrollments_section ON enrollments(section_id);');
    
    await query('CREATE INDEX IF NOT EXISTS idx_lectures_section ON lecture_sessions(section_id);');
    await query('CREATE INDEX IF NOT EXISTS idx_lectures_date ON lecture_sessions(lecture_date);');
    
    await query('CREATE INDEX IF NOT EXISTS idx_attendance_lecture ON attendance_records(lecture_id);');
    await query('CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance_records(student_id);');
    await query('CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance_records(status);');
    
    await query('CREATE INDEX IF NOT EXISTS idx_corrections_attendance ON attendance_corrections(attendance_id);');
    await query('CREATE INDEX IF NOT EXISTS idx_corrections_status ON attendance_corrections(approval_status);');

    console.log('✓ All indexes created successfully!\n');
  } catch (error) {
    console.error('Error creating indexes:', error);
    throw error;
  }
};

const createTriggers = async () => {
  try {
    console.log('Creating triggers for automatic updates...\n');

    // Trigger function to update updated_at timestamp
    await query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // Apply trigger to tables with updated_at
    const tables = ['students', 'faculty', 'courses', 'lecture_sessions'];
    for (const table of tables) {
      await query(`
        DROP TRIGGER IF EXISTS update_${table}_updated_at ON ${table};
        CREATE TRIGGER update_${table}_updated_at
        BEFORE UPDATE ON ${table}
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
      `);
    }

    console.log('✓ All triggers created successfully!\n');
  } catch (error) {
    console.error('Error creating triggers:', error);
    throw error;
  }
};

const migrate = async () => {
  try {
    await createTables();
    await createIndexes();
    await createTriggers();
    console.log('✅ Database migration completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

// Run migration if executed directly
if (require.main === module) {
  migrate();
}

module.exports = { createTables, createIndexes, createTriggers };
