# Attendance Tracker API

An industry-ready attendance management system built specifically for CHARUSAT University using Node.js, Express, and PostgreSQL. Designed to handle real academic constraints, audit requirements, and institutional policies.

## 🎯 Features

- **Academic Structure Modeling**: Programs → Semesters → Courses → Sections
- **Comprehensive Attendance Tracking**: Per lecture, per course, per student
- **Automated Percentage Calculations**: Real-time attendance percentage computation
- **Audit Trail**: Complete correction history with approval workflow
- **Controlled Corrections**: Time-windowed corrections with reason logging
- **Transactional Integrity**: ACID-compliant attendance marking
- **Performance Optimized**: Indexed queries for fast lookups
- **RESTful API Design**: Clean, documented endpoints
- **PostgreSQL Power**: Normalized schema with referential integrity

## 📋 Prerequisites

- **Node.js**: v18.0.0 or higher
- **PostgreSQL**: v12.0 or higher
- **npm**: v9.0.0 or higher

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd attendance-tracker
npm install
```

### 2. Setup PostgreSQL Database

**Create Database:**
```sql
CREATE DATABASE attendance_tracker;
```

**Or using command line:**
```bash
# Windows
psql -U postgres
CREATE DATABASE attendance_tracker;
\q

# macOS/Linux
sudo -u postgres psql
CREATE DATABASE attendance_tracker;
\q
```

### 3. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:

```env
PORT=4000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=attendance_tracker
DB_USER=postgres
DB_PASSWORD=your_password_here

JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

MIN_ATTENDANCE_PERCENTAGE=75
CORRECTION_WINDOW_DAYS=7
```

### 4. Run Database Migrations

```bash
npm run migrate
```

This creates all tables, indexes, and triggers.

### 5. Seed Sample Data (Optional)

```bash
npm run seed
```

This populates the database with:
- 15 students (10 IT, 5 CE)
- 5 faculty members
- 6 courses
- 7 course sections
- Multiple lecture sessions
- Realistic attendance records

### 6. Start the Server

**Development mode with auto-reload:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server will be running at `http://localhost:4000`

## 📡 API Documentation

### Base URL
```
http://localhost:4000/api
```

### Authentication
Currently, all endpoints are public. In production, implement JWT-based authentication.

---

## 👨‍🎓 Student Management

### Create Student
**POST** `/api/students`

```json
{
  "enrollment_number": "20IT011",
  "first_name": "Rahul",
  "last_name": "Sharma",
  "email": "rahul.sharma@charusat.edu.in",
  "phone": "9876543210",
  "program": "B.Tech IT",
  "semester": 6
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "student_id": 16,
    "enrollment_number": "20IT011",
    "first_name": "Rahul",
    "last_name": "Sharma",
    "email": "rahul.sharma@charusat.edu.in",
    "program": "B.Tech IT",
    "semester": 6,
    "is_active": true,
    "created_at": "2026-01-18T10:30:00.000Z"
  }
}
```

### Get All Students
**GET** `/api/students?page=1&limit=10&program=B.Tech IT&semester=6`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "students": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 10,
      "pages": 1
    }
  }
}
```

### Get Student by ID
**GET** `/api/students/:id`

### Get Student by Enrollment Number
**GET** `/api/students/enrollment/:enrollmentNumber`

### Update Student
**PUT** `/api/students/:id`

### Delete Student (Soft Delete)
**DELETE** `/api/students/:id`

---

## 👨‍🏫 Faculty Management

### Create Faculty
**POST** `/api/faculty`

```json
{
  "employee_id": "FAC006",
  "first_name": "Dr. Priya",
  "last_name": "Desai",
  "email": "priya.desai@charusat.ac.in",
  "phone": "9123456794",
  "department": "Computer Science",
  "designation": "Assistant Professor"
}
```

### Get All Faculty
**GET** `/api/faculty?page=1&limit=10&department=Computer Science`

### Get Faculty by ID
**GET** `/api/faculty/:id`

### Update Faculty
**PUT** `/api/faculty/:id`

### Delete Faculty
**DELETE** `/api/faculty/:id`

---

## 📚 Course Management

### Create Course
**POST** `/api/courses`

```json
{
  "course_code": "IT305",
  "course_name": "Machine Learning",
  "credits": 4,
  "department": "Computer Science",
  "semester": 6,
  "academic_year": "2025-26"
}
```

### Get All Courses
**GET** `/api/courses?semester=6&academic_year=2025-26`

### Get Course by ID
**GET** `/api/courses/:id`

### Create Course Section
**POST** `/api/courses/:id/sections`

```json
{
  "section_name": "A",
  "faculty_id": 1,
  "max_students": 60,
  "room_number": "LT-206",
  "schedule": "Mon-Wed 09:00-10:00"
}
```

### Get Course Sections
**GET** `/api/courses/:id/sections`

### Enroll Student
**POST** `/api/courses/sections/:sectionId/enroll`

```json
{
  "student_id": 1
}
```

### Get Section Students
**GET** `/api/courses/sections/:sectionId/students`

---

## 📅 Lecture Management

### Create Lecture Session
**POST** `/api/attendance/lectures`

```json
{
  "section_id": 1,
  "lecture_date": "2026-01-18",
  "lecture_time": "10:00:00",
  "duration_minutes": 60,
  "topic": "Introduction to Neural Networks",
  "lecture_type": "theory"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Lecture session created successfully",
  "data": {
    "lecture_id": 28,
    "section_id": 1,
    "lecture_date": "2026-01-18",
    "lecture_time": "10:00:00",
    "duration_minutes": 60,
    "topic": "Introduction to Neural Networks",
    "lecture_type": "theory",
    "is_cancelled": false,
    "created_at": "2026-01-18T10:00:00.000Z"
  }
}
```

### Get All Lectures
**GET** `/api/attendance/lectures?section_id=1&start_date=2026-01-01&end_date=2026-01-31`

### Get Lecture by ID
**GET** `/api/attendance/lectures/:id`

---

## ✅ Attendance Management

### Mark Attendance (Bulk)
**POST** `/api/attendance/mark`

```json
{
  "lecture_id": 28,
  "marked_by": 1,
  "attendanceRecords": [
    {
      "student_id": 1,
      "status": "present",
      "remarks": ""
    },
    {
      "student_id": 2,
      "status": "absent",
      "remarks": "Medical leave"
    },
    {
      "student_id": 3,
      "status": "present",
      "remarks": ""
    }
  ]
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Attendance marked for 3 students",
  "data": [
    {
      "attendance_id": 150,
      "lecture_id": 28,
      "student_id": 1,
      "status": "present",
      "marked_at": "2026-01-18T10:30:00.000Z",
      "marked_by": 1
    },
    ...
  ]
}
```

### Get Lecture Attendance
**GET** `/api/attendance/lecture/:lectureId`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "attendance_id": 150,
      "lecture_id": 28,
      "student_id": 1,
      "status": "present",
      "enrollment_number": "20IT001",
      "first_name": "Raj",
      "last_name": "Patel",
      "marked_by_name": "Dr. Suresh Kumar",
      "marked_at": "2026-01-18T10:30:00.000Z"
    },
    ...
  ]
}
```

### Get Student Attendance Summary
**GET** `/api/attendance/student/:studentId?course_id=1&start_date=2026-01-01&end_date=2026-01-31`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "course_name": "Database Management Systems",
      "course_code": "IT301",
      "section_name": "A",
      "total_lectures": 7,
      "present_count": 6,
      "absent_count": 1,
      "attendance_percentage": 85.71
    },
    {
      "course_name": "Software Engineering",
      "course_code": "IT302",
      "section_name": "A",
      "total_lectures": 6,
      "present_count": 5,
      "absent_count": 1,
      "attendance_percentage": 83.33
    }
  ]
}
```

### Get Section Attendance Summary
**GET** `/api/attendance/section/:sectionId/summary?start_date=2026-01-01&end_date=2026-01-31`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "student_id": 1,
      "enrollment_number": "20IT001",
      "first_name": "Raj",
      "last_name": "Patel",
      "total_lectures": 7,
      "present_count": 6,
      "absent_count": 1,
      "attendance_percentage": 85.71
    },
    {
      "student_id": 2,
      "enrollment_number": "20IT002",
      "first_name": "Priya",
      "last_name": "Shah",
      "total_lectures": 7,
      "present_count": 5,
      "absent_count": 2,
      "attendance_percentage": 71.43
    },
    ...
  ]
}
```

### Correct Attendance
**POST** `/api/attendance/correct`

```json
{
  "attendance_id": 150,
  "new_status": "absent",
  "reason": "Student was marked present by mistake. Verified with class register.",
  "corrected_by": 1
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Attendance corrected successfully",
  "data": {
    "correction_id": 2,
    "attendance_id": 150,
    "original_status": "present",
    "new_status": "absent",
    "reason": "Student was marked present by mistake. Verified with class register.",
    "corrected_by": 1,
    "corrected_at": "2026-01-18T14:30:00.000Z",
    "approval_status": "approved"
  }
}
```

### Get Corrections Log
**GET** `/api/attendance/corrections?approval_status=approved&student_id=1`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "corrections": [
      {
        "correction_id": 2,
        "attendance_id": 150,
        "original_status": "present",
        "new_status": "absent",
        "reason": "Student was marked present by mistake",
        "enrollment_number": "20IT001",
        "first_name": "Raj",
        "last_name": "Patel",
        "corrected_by_name": "Dr. Suresh Kumar",
        "lecture_date": "2026-01-18",
        "course_name": "Database Management Systems",
        "corrected_at": "2026-01-18T14:30:00.000Z",
        "approval_status": "approved"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20
    }
  }
}
```

---

## 🏗️ Database Schema

### Students
```sql
- student_id (PK)
- enrollment_number (UNIQUE)
- first_name, last_name
- email (UNIQUE)
- phone
- program (e.g., "B.Tech IT")
- semester (1-8)
- is_active
- created_at, updated_at
```

### Faculty
```sql
- faculty_id (PK)
- employee_id (UNIQUE)
- first_name, last_name
- email (UNIQUE)
- phone
- department
- designation
- is_active
- created_at, updated_at
```

### Courses
```sql
- course_id (PK)
- course_code (UNIQUE)
- course_name
- credits
- department
- semester
- academic_year
- is_active
- created_at, updated_at
```

### Course Sections
```sql
- section_id (PK)
- course_id (FK → courses)
- section_name
- faculty_id (FK → faculty)
- max_students
- room_number
- schedule
- is_active
- created_at
```

### Enrollments
```sql
- enrollment_id (PK)
- student_id (FK → students)
- section_id (FK → course_sections)
- enrollment_date
- status (active/dropped/completed)
- created_at
UNIQUE(student_id, section_id)
```

### Lecture Sessions
```sql
- lecture_id (PK)
- section_id (FK → course_sections)
- lecture_date
- lecture_time
- duration_minutes
- topic
- lecture_type (theory/practical/tutorial)
- is_cancelled
- created_at, updated_at
UNIQUE(section_id, lecture_date, lecture_time)
```

### Attendance Records
```sql
- attendance_id (PK)
- lecture_id (FK → lecture_sessions)
- student_id (FK → students)
- status (present/absent)
- marked_at
- marked_by (FK → faculty)
- remarks
UNIQUE(lecture_id, student_id)
```

### Attendance Corrections (Audit Log)
```sql
- correction_id (PK)
- attendance_id (FK → attendance_records)
- original_status
- new_status
- reason
- corrected_by (FK → faculty)
- corrected_at
- approved_by (FK → faculty)
- approval_status (pending/approved/rejected)
```

## 🎯 Design Decisions

### 1. Normalized Relational Schema

**Why PostgreSQL?**
- ACID transactions ensure data consistency
- Foreign key constraints prevent orphaned records
- Complex queries with JOINs for analytics
- Robust indexing for performance

**Academic Structure:**
```
Programs → Semesters → Courses → Sections → Lectures
Students → Enrollments → Attendance Records
```

### 2. Attendance Integrity

**Unique Constraints:**
- `(lecture_id, student_id)`: Prevents duplicate attendance entries
- `(section_id, lecture_date, lecture_time)`: Prevents overlapping lectures

**Transactions:**
- Bulk attendance marking is atomic (all-or-nothing)
- Corrections update attendance + log correction simultaneously

### 3. Audit Trail

**Attendance Corrections Table:**
- Immutable log of all changes
- Stores original and new values
- Requires reason (min 10 characters)
- Tracks who made the change and when
- Approval workflow ready

**Correction Window:**
- Configurable time limit (default 7 days)
- Prevents corrections of old records
- Balances flexibility with data integrity

### 4. Soft Deletes

**Why not hard delete?**
- Preserves historical data for audits
- Enables data recovery
- Maintains referential integrity
- `is_active` flag for filtering

### 5. Performance Optimization

**Indexes Created:**
- Primary keys (auto-indexed)
- Unique constraints (enrollment_number, course_code, etc.)
- Foreign keys
- Frequently queried fields (section_id, lecture_date, status)
- Composite indexes for common queries

**Query Optimization:**
- Pagination to limit result sets
- Efficient JOINs with indexed columns
- COUNT queries cached when possible

### 6. Data Validation

**Database Level:**
- CHECK constraints (semester 1-8, credits > 0)
- NOT NULL constraints
- Foreign key constraints

**Application Level:**
- express-validator for input validation
- Custom validation logic
- Enrollment capacity checks

## 🔒 Security Considerations

### Current Implementation

1. **Input Validation**: All inputs validated before database operations
2. **SQL Injection Prevention**: Parameterized queries throughout
3. **Security Headers**: XSS protection, content sniffing prevention
4. **Soft Deletes**: Data preserved for audits

### Production Recommendations

1. **Authentication**: Implement JWT-based auth
   ```javascript
   // Add middleware to routes
   router.post('/mark', authenticate, authorize(['faculty']), markAttendance);
   ```

2. **Role-Based Access Control**:
   - **Students**: Read-only access to own records
   - **Faculty**: Mark attendance, create lectures for assigned courses
   - **Admin**: Full CRUD access

3. **Rate Limiting**: Prevent abuse of endpoints

4. **HTTPS**: Use SSL/TLS in production

5. **Environment Variables**: Never commit `.env` file

6. **Database Security**:
   - Use connection pooling (already implemented)
   - Restrict database user permissions
   - Regular backups

## 📊 Academic Use Cases

### Use Case 1: Daily Attendance Marking

**Scenario**: Faculty teaches DBMS Section A on Monday

1. Create lecture session
2. Mark attendance for all enrolled students (bulk operation)
3. Students absent get marked accordingly
4. System calculates updated percentages automatically

### Use Case 2: Student Attendance Query

**Scenario**: Student wants to check attendance

1. Query `/api/attendance/student/:studentId`
2. Returns course-wise breakdown
3. Shows percentage for eligibility checks
4. Identifies courses below 75% threshold

### Use Case 3: Attendance Correction

**Scenario**: Student was present but marked absent

1. Student approaches faculty with proof
2. Faculty verifies and submits correction
3. System logs original status, new status, reason
4. Correction visible in audit trail
5. Updated percentage reflects immediately

### Use Case 4: Section Report Generation

**Scenario**: HOD needs section-wise attendance report

1. Query `/api/attendance/section/:sectionId/summary`
2. Returns all students with percentages
3. Identify defaulters (< 75%)
4. Export data for further analysis

## 🚀 Production Deployment

### 1. Environment Setup

```env
NODE_ENV=production
PORT=4000

# Use production database
DB_HOST=your-production-db.postgres.database.azure.com
DB_PORT=5432
DB_NAME=attendance_tracker_prod
DB_USER=admin@yourserver
DB_PASSWORD=strong_password_here

# Strong JWT secret
JWT_SECRET=your_256_bit_secret_key_here
JWT_EXPIRE=7d

# Institutional policies
MIN_ATTENDANCE_PERCENTAGE=75
CORRECTION_WINDOW_DAYS=7
```

### 2. Database Migration

```bash
# Run migrations on production
NODE_ENV=production npm run migrate

# Do NOT run seed in production
```

### 3. Process Management

**Using PM2:**
```bash
npm install -g pm2
pm2 start server.js --name attendance-api -i max
pm2 startup
pm2 save
```

### 4. Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name attendance.charusat.edu.in;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### 5. Docker Deployment

**Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 4000
CMD ["node", "server.js"]
```

**docker-compose.yml:**
```yaml
version: '3.8'
services:
  api:
    build: .
    ports:
      - "4000:4000"
    env_file: .env
    depends_on:
      - postgres
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: attendance_tracker
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
volumes:
  postgres_data:
```

Run:
```bash
docker-compose up -d
```

### 6. Monitoring

**Recommended Tools:**
- **Application**: PM2, New Relic, Datadog
- **Database**: pgAdmin, DataGrip
- **Logs**: ELK Stack, Papertrail
- **Uptime**: UptimeRobot, Pingdom

**Health Check Endpoint:**
```bash
curl http://localhost:4000/health
```

### 7. Backup Strategy

**Automated Daily Backups:**
```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -U postgres attendance_tracker > backup_$DATE.sql

# Schedule with cron (daily at 2 AM)
0 2 * * * /path/to/backup.sh
```

## 🧪 Testing

### Manual Testing with cURL

**Create Student:**
```bash
curl -X POST http://localhost:4000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "enrollment_number": "20IT011",
    "first_name": "Test",
    "last_name": "Student",
    "email": "test@charusat.edu.in",
    "phone": "9876543210",
    "program": "B.Tech IT",
    "semester": 6
  }'
```

**Mark Attendance:**
```bash
curl -X POST http://localhost:4000/api/attendance/mark \
  -H "Content-Type: application/json" \
  -d '{
    "lecture_id": 1,
    "marked_by": 1,
    "attendanceRecords": [
      {"student_id": 1, "status": "present"},
      {"student_id": 2, "status": "absent"}
    ]
  }'
```

**Get Student Summary:**
```bash
curl http://localhost:4000/api/attendance/student/1
```

### Using Postman

1. Import API collection
2. Set base URL: `http://localhost:4000`
3. Test all endpoints systematically
4. Check response codes and data

## 🐛 Troubleshooting

### Database Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution:**
- Ensure PostgreSQL is running: `pg_isready`
- Check credentials in `.env`
- Verify database exists: `psql -l`

### Migration Fails
```
Error: relation "students" already exists
```
**Solution:**
- Tables already exist, no action needed
- To reset: Drop database and recreate
```sql
DROP DATABASE attendance_tracker;
CREATE DATABASE attendance_tracker;
```
Then run migrations again.

### Duplicate Key Error
```
Error: duplicate key value violates unique constraint
```
**Solution:**
- Check for existing records with same unique fields
- Update instead of insert, or use different values

### Correction Window Expired
```
Error: Correction window expired (max 7 days)
```
**Solution:**
- Increase `CORRECTION_WINDOW_DAYS` in `.env`
- Or contact admin for manual correction

## 📈 Future Enhancements

1. **Authentication & Authorization**
   - JWT-based authentication
   - Role-based access control
   - Password management

2. **Advanced Analytics**
   - Attendance trends over time
   - Defaulter prediction using ML
   - Course-wise attendance comparison

3. **Notifications**
   - Email alerts for low attendance
   - SMS reminders for classes
   - Push notifications

4. **Mobile App Integration**
   - QR code-based attendance
   - Biometric verification
   - Offline mode with sync

5. **Export Features**
   - PDF report generation
   - Excel export for analysis
   - Semester-wise consolidation

6. **Leave Management**
   - Student leave applications
   - Medical certificate uploads
   - Auto-adjustment of attendance

## 📝 License

MIT License - See LICENSE file for details

## 👨‍💻 Author

CHARUSAT University Student  
Day 8 Project - Backend Development Series

---

## 📞 Support

For issues or questions:
- Check documentation thoroughly
- Review error messages carefully
- Test database connection first
- Verify environment variables

**Note:** This is a production-ready implementation designed for real institutional use. All features prioritize data integrity, auditability, and compliance with academic policies.

