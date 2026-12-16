-- ClassDB — Database Schema
-- Applied automatically on first boot: docker-compose mounts this file into the
-- postgres container's /docker-entrypoint-initdb.d/. To apply by hand:
--   psql "$DATABASE_URL" -f backend/schema.sql

-- ============================================================
-- 1. TABLES
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Universities (root entity)
CREATE TABLE IF NOT EXISTS universities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Departments (within a university)
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(university_id, code)
);

-- Courses (abstract class concept)
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    course_number VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(department_id, course_number)
);

-- Professors
CREATE TABLE IF NOT EXISTS professors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Academic Terms
CREATE TABLE IF NOT EXISTS academic_terms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    season VARCHAR(20) NOT NULL CHECK (season IN ('Fall', 'Winter', 'Spring', 'Summer')),
    year INT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(university_id, season, year)
);

-- Course Offerings (junction: course + professor + term)
CREATE TABLE IF NOT EXISTS course_offerings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    professor_id UUID NOT NULL REFERENCES professors(id) ON DELETE CASCADE,
    term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE CASCADE,
    syllabus_url VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(course_id, professor_id, term_id)
);

-- Users (authentication & identity)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    university_id UUID REFERENCES universities(id),
    email VARCHAR(255) NOT NULL UNIQUE,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    role VARCHAR(20) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin', 'moderator')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Materials (core document records)
CREATE TABLE IF NOT EXISTS materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    offering_id UUID REFERENCES course_offerings(id) ON DELETE SET NULL,
    uploader_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_hash VARCHAR(64) NOT NULL UNIQUE, -- SHA-256 hash for dedup & DMCA enforcement
    doc_type VARCHAR(50) NOT NULL DEFAULT 'study_guide' CHECK (doc_type IN ('study_guide', 'practice_exam', 'lecture_notes', 'cheat_sheet', 'other')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    file_size INT NOT NULL DEFAULT 0,
    page_count INT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. INDEXES (for fast queries)
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_materials_offering_id ON materials(offering_id);
CREATE INDEX IF NOT EXISTS idx_materials_uploader_id ON materials(uploader_id);
CREATE INDEX IF NOT EXISTS idx_materials_file_hash ON materials(file_hash);
CREATE INDEX IF NOT EXISTS idx_materials_doc_type ON materials(doc_type);
CREATE INDEX IF NOT EXISTS idx_materials_status ON materials(status);
CREATE INDEX IF NOT EXISTS idx_materials_created_at ON materials(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_course_offerings_course_id ON course_offerings(course_id);
CREATE INDEX IF NOT EXISTS idx_course_offerings_professor_id ON course_offerings(professor_id);
CREATE INDEX IF NOT EXISTS idx_course_offerings_term_id ON course_offerings(term_id);

-- ============================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE professors ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_offerings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

-- For MVP: Allow all operations via the anon key (RLS policies will be refined post-launch)
-- These permissive policies let the backend operate freely during development

CREATE POLICY "Allow all reads" ON universities FOR SELECT USING (true);
CREATE POLICY "Allow all reads" ON departments FOR SELECT USING (true);
CREATE POLICY "Allow all reads" ON courses FOR SELECT USING (true);
CREATE POLICY "Allow all reads" ON professors FOR SELECT USING (true);
CREATE POLICY "Allow all reads" ON academic_terms FOR SELECT USING (true);
CREATE POLICY "Allow all reads" ON course_offerings FOR SELECT USING (true);
CREATE POLICY "Allow all reads" ON users FOR SELECT USING (true);
CREATE POLICY "Allow all reads" ON materials FOR SELECT USING (true);

CREATE POLICY "Allow all inserts" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all updates" ON users FOR UPDATE USING (true);
CREATE POLICY "Allow all inserts" ON materials FOR INSERT WITH CHECK (true);

-- ============================================================
-- 4. SEED DATA (Northwestern University)
-- ============================================================

-- Insert Northwestern University
INSERT INTO universities (name, domain, is_active) 
VALUES ('Northwestern University', 'northwestern.edu', true)
ON CONFLICT (domain) DO NOTHING;

-- Insert some departments
INSERT INTO departments (university_id, code, name)
SELECT u.id, d.code, d.name
FROM universities u
CROSS JOIN (VALUES
    ('COMP_SCI', 'Computer Science'),
    ('ECON', 'Economics'),
    ('MATH', 'Mathematics'),
    ('PHYSICS', 'Physics'),
    ('CHEM', 'Chemistry'),
    ('ENGLISH', 'English'),
    ('PSYCH', 'Psychology'),
    ('STAT', 'Statistics')
) AS d(code, name)
WHERE u.domain = 'northwestern.edu'
ON CONFLICT (university_id, code) DO NOTHING;

-- Insert some sample courses
INSERT INTO courses (department_id, course_number, title, description)
SELECT d.id, c.course_number, c.title, c.description
FROM departments d
JOIN universities u ON d.university_id = u.id
CROSS JOIN (VALUES
    ('COMP_SCI', 'CS 111', 'Fundamentals of Computer Programming I', 'Introduction to programming and algorithmic thinking.'),
    ('COMP_SCI', 'CS 211', 'Fundamentals of Computer Programming II', 'Data structures and algorithms in C++.'),
    ('COMP_SCI', 'CS 213', 'Introduction to Computer Systems', 'Systems programming, memory, and architecture.'),
    ('COMP_SCI', 'CS 214', 'Data Structures and Algorithms', 'Advanced data structures and algorithm design.'),
    ('ECON', 'ECON 201', 'Introduction to Macroeconomics', 'Fundamentals of macroeconomic theory.'),
    ('ECON', 'ECON 202', 'Introduction to Microeconomics', 'Fundamentals of microeconomic analysis.'),
    ('MATH', 'MATH 220', 'Single-Variable Differential Calculus', 'Limits, derivatives, and applications.'),
    ('MATH', 'MATH 224', 'Integral Calculus', 'Integration techniques and applications.'),
    ('STAT', 'STAT 202', 'Introduction to Statistics', 'Descriptive and inferential statistics.')
) AS c(dept_code, course_number, title, description)
WHERE d.code = c.dept_code AND u.domain = 'northwestern.edu'
ON CONFLICT (department_id, course_number) DO NOTHING;

-- Insert some professors
INSERT INTO professors (department_id, first_name, last_name)
SELECT d.id, p.first_name, p.last_name
FROM departments d
JOIN universities u ON d.university_id = u.id
CROSS JOIN (VALUES
    ('COMP_SCI', 'Ian', 'Horswill'),
    ('COMP_SCI', 'Branden', 'Ghena'),
    ('COMP_SCI', 'Sara', 'Owsley Sood'),
    ('ECON', 'Mark', 'Witte'),
    ('MATH', 'Santiago', 'Canez'),
    ('STAT', 'Arvind', 'Krishna')
) AS p(dept_code, first_name, last_name)
WHERE d.code = p.dept_code AND u.domain = 'northwestern.edu';

-- Insert academic terms
INSERT INTO academic_terms (university_id, season, year)
SELECT u.id, t.season, t.year
FROM universities u
CROSS JOIN (VALUES
    ('Fall', 2024),
    ('Winter', 2025),
    ('Spring', 2025),
    ('Fall', 2025),
    ('Winter', 2026),
    ('Spring', 2026)
) AS t(season, year)
WHERE u.domain = 'northwestern.edu'
ON CONFLICT (university_id, season, year) DO NOTHING;
