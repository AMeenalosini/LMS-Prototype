# LMS-Prototype
Learning Management System
EduSpark - A Full-Stack LMS Application

Project Overview:

This web application helps schools manage assignments and track student progress. It allows teachers, students, and admins to perform their respective tasks efficiently. The system shows assignments, due dates, submission statuses, and provides interactive controls for managing assignments.

Tech Stack

Frontend: React, Redux Toolkit, CSS
Backend: Node.js, Express
Database: PostgreSQL
API: RTK Query for fetching and updating assignment data
Authentication: JWT tokens stored in localStorage

Project Flow

Login:
Users log in and are directed to their dashboard based on their role.

Student Dashboard:
View open assignments.
Mark assignments as submitted.
View grades, badges, and comments.

Teacher Dashboard:
Add new assignments.
Edit or archive assignments.
View student submissions for each assignment.
Mark assignments as completed.

Admin Dashboard:
Add users and students.
Manage all user data.

Getting Started:

Prerequisites:
Node.js
PostgreSQL

Installation
Clone the repo:

git clone git@github.com:AMeenalosini/LMS-prototype.git
cd LMS-prototype
Install dependencies: -> npm install bcryptjs
dotenv express jsonwebtoken morgan pg uuid

Database Seeding
Create DataBase in postgres- lms_prototype_db (refer server/db.js)
To seed the DataBase go to server folder in termminal- type 'npm run seed'

Use the following test credentials for exploring:

Admin username: admin@gmail.com Password: Admin1
Student username: muk@gmail.com Password: Muk1
Teacher username: meena@gmail.com Password: Meena1


