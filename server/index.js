/******************************************************************************************************/
/****     Node.js + PostgreSQL Backend for E-Commerce Capstone Project - Gild & Threads            ****/
/****     Includes User Auth, Products, Cart, Orders, and Admin Actions                            ****/
/******************************************************************************************************/
/******************************************************************************************************/

const {
  client,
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
} = require('./db');

const express = require('express');
const morgan = require("morgan");
//const cors = require("cors");

const app = express();
app.use(express.json());
//app.use(express.cors());

client.connect();

const port = process.env.PORT || 3008;
app.listen(port, () => console.log(`listening on port ${port}`));

app.use(morgan("dev"));
app.use(express.json());

// For deployment: Serve static files 
//const path = require('path');
//app.get('/', (req, res)=> res.sendFile(path.join(__dirname, '../client/dist/index.html')));
//app.use('/assets', express.static(path.join(__dirname, '../client/dist/assets'))); 


// Middleware to validate if a user is logged in using JWT
const isLoggedIn = async(req, res, next)=> {
  try {
    req.user = await findUserWithToken(req.headers.authorization);
    next();
  }
  catch(ex){
    next(ex);
  }
};

  // API to LOGIN the user
  app.post('/api/user/login', async(req, res, next)=> {
    try {
      res.send(await authenticate(req.body));
    }
    catch(ex){
      next(ex);
    }
  });

  // API to GET details of the user
  app.get('/api/user/me', isLoggedIn,(req, res, next)=> {
    try {
      res.send(req.user);
    }
    catch(ex){
      next(ex);
    }
  });

   // API for Admin to FETCH the users 
  app.get('/api/users/list', isLoggedIn, async(req, res, next)=> {
    try {
      res.send(await fetchUsers(req.user.id));
    }
    catch(ex){
      next(ex);
    }
  });

  // API for Teacher to FETCH the students
  app.get('/api/users/students', isLoggedIn, async(req, res, next)=> {
    try {
      let code = [];
      code =  await fetchTClass(req.user.id);
      res.send(await fetchCStudents(code.class_code));

    }
    catch(ex){
      next(ex);
    } 
  });

  // API for Teacher to post the assignments
  app.post('/api/teacher/assignment', isLoggedIn, async(req, res, next)=> {
    
      try {
        if (req.user.role !== 'teacher') {
          const err = Error("Only teacher is authorized for this action");
          err.status = 401;
          throw err;
        }

        // 1. Create the assignment
        const assignment = await createAssignment({
          title: req.body.title,
          description: req.body.description,
          due_date: req.body.due_date,
          class_code: req.user.class_code,
          created_by: req.user.id
        });

        // 2. Fetch students of the class
        const students = await fetchCStudents(req.user.class_code);

        // 3. Loop through all students (just like your cart checkout)
        for (const s of students) {
          const student_name = `${s.first_name} ${s.last_name}`;

          await createStudentAssignment({
            assignment_id: assignment.id,
            student_id: s.id,
            student_name,
            student_code: s.student_code
          });
        }

        // 4. Final response
        res.status(201).send({
          message: "Assignment created and given to all students.",
          assignment_id: assignment.id
        });

      } catch (err) {
        next(err);
      }
});

    // API for Teacher to FETCH the assignments
    app.get('/api/teacher/assignlist', isLoggedIn, async (req, res, next) => {
      try {

        if (req.user.role !== 'teacher') {
          const error = Error('Only teacher is authorized for this action');
          error.status = 401;
          throw error;
        }

        const assignments = await fetchAssignment(req.user.id);
        res.send(assignments);

      } catch (ex) {
        next(ex);
      }
    });

     // API for student to FETCH the assignments
  app.get('/api/students/assignment', isLoggedIn, async(req, res, next)=> {
    try {
  
      res.send(await fetchSAssignment(req.user.class_code));

    }
    catch(ex){
      next(ex);
    } 
  });

  // API for student to update assignment status
app.put('/api/student/assignment/:assignmentId/status', isLoggedIn, async (req, res, next) => {
  try {
      console.log('req.body:', req.body);
     
    if (req.user.role !== 'student') {
      const error = new Error('Only students can update their assignment status');
      error.status = 401;
      throw error;
    }

    const assignment_id = req.params.assignmentId;
    const { status } = req.body;
    console.log('req.body:', req.body);
    console.log('status:', req.body.status);
    console.log('assignment_id', assignment_id);


    // 1. Find the corresponding student record
    const student = await getStudentByUserId(req.user.id);
     console.log('assignment_id:', assignment_id, 'type:', typeof assignment_id);
      console.log('student_id:', student.student_id, 'type:', typeof student.student_id);
      console.log('status:', status);

    // 2. Update the assignment status
    const updatedAssignment = await updateStudentAssignmentStatus({
      status,
      assignment_id: assignment_id,
      student_id: student.student_id
    });

    // 3. Ensure this assignment belongs to this student
    if (updatedAssignment.student_id !== student.student_id) {
      const error = new Error('Unauthorized to update this assignment');
      error.status = 403;
      throw error;
    }

    res.send({
      message: 'Assignment status updated successfully',
      assignment: updatedAssignment
    });

  } catch (err) {
    next(err);
  }
});

// API for teacher to update assignment status
app.put('/api/teacher/assignment/:assignmentId/status', isLoggedIn, async (req, res, next) => {
  try {
    if (req.user.role !== 'teacher') {
      const error = new Error("Only teachers can update assignment status");
      error.status = 401;
      throw error;
    }

    const assignment_id = req.params.assignmentId;
    const { status } = req.body;

    if (!status) {
      const error = new Error("Status is required");
      error.status = 400;
      throw error;
    }

    // Update in DB
    const updated = await updateAssignmentStatus({
      assignment_id,
      status
    });

    res.send({
      message: "Assignment status updated",
      assignment: updated
    });

  } catch (err) {
    next(err);
  }
});

// API for teacher to get student statuses for a specific assignment
app.get('/api/teacher/assignment/:assignmentId/students', isLoggedIn, async (req, res, next) => {
  try {
    if (req.user.role !== 'teacher') {
      const error = new Error("Only teachers can view student statuses");
      error.status = 401;
      throw error;
    }

    const assignmentId = req.params.assignmentId;

    const SQL = `
      SELECT student_name, student_code, status
      FROM student_assignments
      WHERE assignment_id = $1
    `;

    const response = await client.query(SQL, [assignmentId]);

    const students = response.rows;

    const grouped = {
      pending: students.filter((s) => s.status === 'pending'),
      submitted: students.filter((s) => s.status === 'submitted'),
      completed: students.filter((s) => s.status === 'completed')
    };

    res.send(grouped);

  } catch (err) {
    next(err);
  }
});

app.get(
  "/api/teacher/student/:studentId/assignments",
  isLoggedIn,
  async (req, res, next) => {
    try {
      if (req.user.role !== "teacher") {
        const error = new Error("Only teachers can view student assignments");
        error.status = 401;
        throw error;
      }

      const studentId = req.params.studentId;

      const assignments = await fetchStudentAssignmentsStatus(studentId);

      res.send(assignments);
    } catch (err) {
      next(err);
    }
  }
);


app.post('/api/admin/user', isLoggedIn, async (req, res, next) => {
  try {
    // Only admin can access
    if (req.user.role !== 'admin') {
      const err = new Error("Only admin can create users");
      err.status = 401;
      throw err;
    }

    const { username, password, role = 'student', name, email_address, class_code } = req.body;

    if (!username || !password || !name || !class_code) {
      const err = new Error("username, password, name and class_code are required");
      err.status = 400;
      throw err;
    }

    const newUser = await createUsers({
      username,
      password,
      role,
      name,
      e_add: email_address,
      c_code: class_code
    });

    res.status(201).send({
      message: "User created successfully",
      user: newUser
    });

  } catch (err) {
    next(err);
  }
});



app.post('/api/admin/student', isLoggedIn, async (req, res, next) => {
  try {
    // Only admin can access
    if (req.user.role !== 'admin') {
      const err = new Error("Only admin can create students");
      err.status = 401;
      throw err;
    }

    const { student_code, first_name, last_name, image_url, class_code } = req.body;

    if (!student_code || !first_name || !last_name || !image_url || !class_code) {
      const err = new Error("All fields are required: student_code, first_name, last_name, image_url, class_code");
      err.status = 400;
      throw err;
    }

    const newStudent = await createStudent({
      s_code: student_code,
      f_name: first_name,
      l_name: last_name,
      image_url,
      s_class: class_code
    });

    res.status(201).send({
      message: "Student created successfully",
      student: newStudent
    });

  } catch (err) {
    next(err);
  }
});

  app.use((err, req, res, next)=> {
    console.log(err);
    res.status(err.status || 500).send({ error: err.message ? err.message : err });
  });



