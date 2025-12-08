/******************************************************************************************************/
/****     Database Initialization Script for Gild & Threads E-Commerce Capstone Project           ****/
/****     Populates the PostgreSQL DB with Sample Users and Products                              ****/
/******************************************************************************************************/
const {
    client,
    createTables,
    createUsers,
    createClasses,
    createStudent
    } = require("./db");
  
  const init = async () => {
    await client.connect();
    console.log("connected to database");

  // Create tables (DROP IF EXISTS → CREATE)
    createTables();
    console.log("tables created ");

    // Create sample users
      const [user1, user2, user3] = await Promise.all([
        createUsers({
          username: "muk@gmail.com",
          password: "Muk1",
          role: "student",
          name: "Muk",
          e_add: "muk@gmail.com",
          c_code: "4A"
        }),
        createUsers({
          username: "sri@gmail.com",
          password: "Sri1",
          role: "student",
          name: "Sri",
          e_add: "sri@gmail.com",
          c_code: "4A"
        }),
        createUsers({
          username: "mike@gmail.com",
          password: "Mike1",
          role: "student",
          name: "Mike",
          e_add: "mike@gmail.com",
          c_code: "3B"
        }),
        createUsers({
          username: "pari@gmail.com",
          password: "Pari1",
          role: "teacher",
          name: "Pari",
          e_add: "pari@gmail.com",
          c_code: "3B"
        }),
        createUsers({
          username: "meena@gmail.com",
          password: "Meena1",
          role: "teacher",
          name: "Meena",
          e_add: "meena@gmail.com",
          c_code: "4A"
        }),
          createUsers({
          username: "admin@gmail.com",
          password: "Admin1",
          role: "admin",
          name: "Admin",
          e_add: "aaaa@gmail.com",
          c_code: "XX"
        }),
         createClasses({
          classname: "Science",
          description: "4th grade Science",
          teacher_name: "Kim",
          is_active: "Y"
        }),
        createStudent({
          s_code: "4A1",
          f_name: "Mukund",
          l_name: "Ram",
          image_url: "https://cdn.vectorstock.com/i/500p/51/51/passport-photo-of-young-handsome-man-closeup-vector-20715151.jpg",
          s_class: "4A"
        }),
        createStudent({
          s_code: "4A2",
          f_name: "Sri",
          l_name: "Ram",
          image_url: "https://png.pngtree.com/png-clipart/20220213/original/pngtree-passport-photo-man-to-register-marriage-illustration-png-image_7267103.png",
          s_class: "4A"
        }),
        createStudent({
          s_code: "3B1",
          f_name: "Mike",
          l_name: "S",
          image_url: "https://thumbs.dreamstime.com/b/animated-boy-travel-accessories-d-cartoon-boy-travel-accessories-adventure-exploration-418668072.jpg",
          s_class: "3B"
        })
  ]);
  
    await client.end();
  };
  
  init();