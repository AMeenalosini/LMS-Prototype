/******************************************************************************************************/
/****     Node.js + PostgreSQL Backend for E-Commerce Capstone Project - Gild & Threads            ****/
/****     Includes User Auth, Products, Cart, Orders, and Admin Actions                            ****/
/******************************************************************************************************/

/** Step 1: Import Dependencies **/
const pg = require('pg');
//const client = new pg.Client(process.env.DATABASE_URL || 'postgres://localhost/lms_prototype_db');
const uuid = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT = process.env.JWT || 'shhh';    // Secret for signing JWT tokens
require("dotenv").config(); 

const connectionString =
  process.env.DATABASE_URL || "postgres://localhost/lms_prototype_db";

const client = new pg.Client({
  connectionString,
  ssl:
    process.env.NODE_ENV === "production" || process.env.NODE_ENV === "staging"
      ? { rejectUnauthorized: false }
      : undefined,
});


/** Step 2: Create Database Tables **/
const createTables = async()=> {
  const SQL = `
        DROP TABLE IF EXISTS student_assignments;
        DROP TABLE IF EXISTS assignments;
        DROP TABLE IF EXISTS users;
        DROP TABLE IF EXISTS classes;
        DROP TABLE IF EXISTS students;
        
        
        DROP TYPE IF EXISTS user_role;
        DROP TYPE IF EXISTS assignment_status;
        DROP TYPE IF EXISTS student_assignment_status;

        CREATE TYPE user_role AS ENUM ('teacher', 'student', 'admin');
  

        CREATE TABLE users(
            id UUID PRIMARY KEY,
            username VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role user_role DEFAULT 'student' ,
            name VARCHAR(255) NOT NULL,
            email_address VARCHAR(255),
            class_code VARCHAR(255) NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
            updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
        );

        CREATE TABLE classes (
            id UUID PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            description VARCHAR(255),
            teacher_name VARCHAR(255),
            is_active BOOLEAN NOT NULL DEFAULT TRUE,
            created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
            updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
          );

          CREATE TABLE students (
              id UUID PRIMARY KEY,
              student_code VARCHAR(255) UNIQUE NOT NULL,
              first_name VARCHAR(255) NOT NULL,
              last_name VARCHAR(255) NOT NULL,
              image_url VARCHAR(255) NOT NULL,
              class_code VARCHAR(255) NOT NULL,
              created_at TIMESTAMP DEFAULT NOW()
);
          CREATE TABLE assignments (
              id UUID PRIMARY KEY,
              title TEXT NOT NULL,
              description TEXT,
              due_date DATE,
              status VARCHAR(255) NOT NULL DEFAULT 'open'
              CHECK (status IN ('open', 'archived')),
              class_code VARCHAR(255) NOT NULL,
              created_by UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now()
          );
          CREATE TABLE student_assignments (
              id UUID PRIMARY KEY,
              assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE SET NULL,
              student_id UUID NOT NULL REFERENCES students(id) ON DELETE SET NULL,
              student_name VARCHAR(255) NOT NULL,
              student_code VARCHAR(255) NOT NULL REFERENCES students(student_code),
              status VARCHAR(20) NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'completed', 'submitted')),
              submitted_at TIMESTAMPTZ,
              attachment_url TEXT,
              UNIQUE (assignment_id, student_id),
              created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
    `;
  await client.query(SQL);
};

/** Step 3: Authentication Helpers **/

//GENERATE token using user_id during REGISTER
const signToken = async (user_id) => {
  return jwt.sign({ id: user_id }, JWT);
};

// Authenticate user by username/password and return JWT
const authenticate = async({ username, password })=> {
  const SQL = `
    SELECT id, username, password FROM users WHERE username=$1;
  `;
  const response = await client.query(SQL, [username]);
  if(!response.rows.length || (await bcrypt.compare(password, response.rows[0].password))=== false){
    const error = Error('not authorized');
    error.status = 401;
    throw error;
  }
  const token = await jwt.sign({ id: response.rows[0].id}, JWT);
  return { token };
};

//Find/Verify the user with token using JWT verify
const findUserWithToken = async(token) => {
  let id;
  try {
    const payload = await jwt.verify(token, JWT);
    id = payload.id;
  }
  catch(ex){
    const error = Error('not authorized');
    error.status = 401;
    throw error;
  }
  const SQL = `
    SELECT id, username, role, name, email_address, class_code
    FROM users
    WHERE id = $1
  `;
  const response = await client.query(SQL, [id]);
  if(!response.rows.length){
    const error = Error('not authorized');
    error.status = 401;
    throw error;
  }
  return response.rows[0];

}

/** Step 4: User Functions **/

//CREATE a new user
async function createUsers({username, password, role = 'student', name, e_add, c_code}) {
  const SQL = `INSERT INTO users(id, username, password, role, name, email_address, class_code) 
                VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING *`;
  const dbResponse = await client.query(SQL, [
        uuid.v4(), 
        username,
        await bcrypt.hash(password, 5),
        role,
        name,
        e_add,
        c_code
    ]);
  return dbResponse.rows[0];
}

//CREATE a new class
async function createClasses({classname, description, teacher_name, is_active = 'Y'}) {
  const SQL = `INSERT INTO classes(id, name, description, teacher_name, is_active) 
                VALUES($1, $2, $3, $4, $5) RETURNING *`;
  const dbResponse = await client.query(SQL, [
        uuid.v4(), 
        classname,
        description,
        teacher_name,
        is_active
    ]);
  return dbResponse.rows[0];
}

//CREATE a new student
async function createStudent({s_code, f_name, l_name, image_url, s_class}) {
  const SQL = `INSERT INTO students(id, student_code, first_name, last_name, image_url, class_code) 
                VALUES($1, $2, $3, $4, $5, $6) RETURNING *`;
  const dbResponse = await client.query(SQL, [
        uuid.v4(), 
        s_code,
        f_name,
        l_name,
        image_url,
        s_class
    ]);
  return dbResponse.rows[0];
}

//CREATE a Assignment
async function createAssignment({title, description, due_date, class_code, created_by}) {
  const SQL = `INSERT INTO assignments(id, title, description, due_date, class_code, created_by) 
                VALUES($1, $2, $3, $4, $5, $6) RETURNING *`;
  const dbResponse = await client.query(SQL, [
        uuid.v4(), 
        title,
        description,
        due_date,
        class_code,
        created_by
    ]);
  return dbResponse.rows[0];
}

// Fetch all users
const fetchUsers = async()=> {
  const SQL = `
    SELECT * FROM users;
  `;
  const response = await client.query(SQL);
  return response.rows;
};

// Fetch all Classes
const fetchClasses = async()=> {
  const SQL = `
    SELECT * FROM classes;
  `;
  const response = await client.query(SQL);
  return response.rows;
};

// Fetch all Student
const fetchStudent = async()=> {
  const SQL = `
    SELECT * FROM student;
  `;
  const response = await client.query(SQL);
  return response.rows;
};

// Fetch the class under a teacher
const fetchTClass = async(id)=> {
  const SQL = `
    SELECT class_code FROM users where id = $1;
  `;
  const response = await client.query(SQL, [id]);
  return response.rows[0];
};

// Fetch the class under a teacher
const fetchCStudents = async(class_code)=> {
  const SQL = `
    SELECT  id, student_code, first_name, last_name, image_url, class_code FROM students where class_code = $1;
  `;
  const response = await client.query(SQL, [class_code]);
  return response.rows;
};

// Fetch the assignments for teacher
const fetchAssignment = async(id)=> {
  const SQL = `
    SELECT  * FROM assignments where created_by = $1;
  `;
  const response = await client.query(SQL, [id]);
  return response.rows;
};

// Fetch the assignments for student
const fetchSAssignment = async(id)=> {
  const SQL = `
    SELECT  id, 
    title,
    description, 
    status, 
    TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date 
    FROM assignments where class_code = $1;
  `;
  const response = await client.query(SQL, [id]);
  return response.rows;
};

async function createStudentAssignment({ assignment_id, student_id, student_name,student_code }) {
  const SQL = `
    INSERT INTO student_assignments(
      id, assignment_id, student_id, student_name, student_code
    )
    VALUES($1, $2, $3, $4, $5)
    RETURNING *;
  `;

  const response = await client.query(SQL, [
    uuid.v4(),
    assignment_id,
    student_id,
    student_name,
    student_code
  ]);

  return response.rows[0];
}

// Update student assignment status
async function updateStudentAssignmentStatus({ status, assignment_id, student_id }) {
  const SQL = `
    UPDATE student_assignments
    SET status = $1,
        submitted_at = CASE WHEN $2 IN ('submitted', 'completed') THEN NOW() ELSE NULL END
    WHERE assignment_id  = $3 and student_id = $4
    RETURNING *;
  `;

  const validStatuses = ['pending', 'submitted', 'completed'];
  if (!validStatuses.includes(status)) {
    const error = new Error('Invalid status value');
    error.status = 400;
    throw error;
  }

  const response = await client.query(SQL, [status, status, assignment_id, student_id ]);

  if (!response.rows.length) {
    const error = new Error('Assignment not found or unauthorized');
    error.status = 404;
    throw error;
  }

  return response.rows[0];
}

// Fetch student by user id
async function getStudentByUserId(user_id) {
  const SQL = `
    SELECT s.id AS student_id, s.student_code, s.class_code
    FROM students s
    JOIN users u ON s.class_code = u.class_code
    WHERE u.id = $1
    LIMIT 1;
  `;
  const response = await client.query(SQL, [user_id]);
  if (!response.rows.length) {
    const error = new Error('Student record not found for this user');
    error.status = 404;
    throw error;
  }
  return response.rows[0];
}

async function updateAssignmentStatus({ assignment_id, status }) {
  const validStatuses = ['open', 'archived'];

  if (!validStatuses.includes(status)) {
    const error = new Error("Invalid assignment status");
    error.status = 400;
    throw error;
  }

  const SQL = `
    UPDATE assignments
    SET status = $1
    WHERE id = $2::uuid
    RETURNING *;
  `;

  const response = await client.query(SQL, [status, assignment_id]);

  if (!response.rows.length) {
    const error = new Error("Assignment not found");
    error.status = 404;
    throw error;
  }

  return response.rows[0];
}

// Fetch assignments and their statuses for a specific student (due_date as date only)
async function fetchStudentAssignmentsStatus(student_id) {
  const SQL = `
    SELECT 
      a.id AS assignment_id,
      a.title,
      a.description,
      TO_CHAR(a.due_date, 'YYYY-MM-DD') AS due_date,
      sa.status
    FROM assignments a
    JOIN student_assignments sa ON a.id = sa.assignment_id
    WHERE sa.student_id = $1
    ORDER BY a.due_date ASC
  `;
  const result = await client.query(SQL, [student_id]);
  return result.rows;
}

/** Step 9: Export All Functions **/
module.exports = {
  client,
  createTables,
  createUsers,
  createClasses,
  createStudent,
  fetchUsers,
  fetchClasses,
  fetchStudent,
  fetchTClass,
  fetchCStudents,
  createAssignment,
  fetchAssignment,
  fetchSAssignment,
  createStudentAssignment,
  updateStudentAssignmentStatus,
  getStudentByUserId,
  updateAssignmentStatus,
  fetchStudentAssignmentsStatus,
  authenticate,
  findUserWithToken,
  signToken
};