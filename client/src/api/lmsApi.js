import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const lmsApi = createApi({
  reducerPath: "lmsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api",
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token");
      if (token && token !== "") {
        headers.set("authorization", `${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["User", "Student", "Assignment"],
  endpoints: (builder) => ({
    // -------------------------
    // LOGIN ROU
    // -------------------------
    login: builder.mutation({
      query: (body) => ({
        url: "/user/login",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User"],
    }),

    me: builder.query({
      query: () => "/user/me",
      providesTags: ["User"],
    }),

// -------------------------
// ADMIN ROUTES
// -------------------------
    fetchUsers: builder.query({
      query: () => "/users/list",
      providesTags: ["User"],
    }),

    createUser: builder.mutation({
      query: (body) => ({
        url: "/admin/user",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User"],
    }),

    createStudent: builder.mutation({
      query: (body) => ({
        url: "/admin/student",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Student"],
    }),

// -------------------------
// TEACHER ROUTES
// -------------------------
    teacherStudents: builder.query({
      query: () => "/users/students",
      providesTags: ["Student"],
    }),

    teacherAssignments: builder.query({
      query: () => "/teacher/assignlist",
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Assignment", id })),
              { type: "Assignment", id: "LIST" },
            ]
          : [{ type: "Assignment", id: "LIST" }],
      keepUnusedDataFor: 0,
    }),

    createAssignment: builder.mutation({
      query: (body) => ({
        url: "/teacher/assignment",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Assignment", id: "LIST" }],
    }),

    updateTeacherAssignmentStatus: builder.mutation({
      query: ({ assignment_id, status }) => ({
        url: `/teacher/assignment/${assignment_id}/status`,
        method: "PUT",
        body: { status },
      }),
      invalidatesTags: (result, error, { assignment_id }) => [
        { type: "Assignment", id: assignment_id },
      ],
    }),

// -------------------------
// STUDENT ROUTES
// -------------------------
    studentAssignments: builder.query({
      query: () => "/students/assignment",
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Assignment", id })),
              { type: "Assignment", id: "LIST" },
            ]
          : [{ type: "Assignment", id: "LIST" }],
      keepUnusedDataFor: 0,
    }),

    updateStudentAssignmentStatus: builder.mutation({
      query: ({ assignment_id, status }) => ({
        url: `/student/assignment/${assignment_id}/status`,
        method: "PUT",
        body: { status },
      }),
      invalidatesTags: (result, error, { assignment_id }) => [
        { type: "Assignment", id: assignment_id },
      ],
    }),

    fetchAssignmentStudents: builder.query({
      query: (assignment_id) => `/teacher/assignment/${assignment_id}/students`,
      providesTags: (result, error, assignment_id) => [
        { type: "Assignment", id: assignment_id },
      ],
    }),

    fetchStudentAssignmentsStatus: builder.query({
      query: (studentId) => `/teacher/student/${studentId}/assignments`,
      providesTags: (result, error, studentId) => [
        { type: "Student", id: studentId },
      ],
    }),
  }),
});

export const {
  useLoginMutation,
  useMeQuery,
  useFetchUsersQuery,
  useCreateUserMutation,        
  useCreateStudentMutation,     
  useTeacherStudentsQuery,
  useTeacherAssignmentsQuery,
  useCreateAssignmentMutation,
  useUpdateTeacherAssignmentStatusMutation,
  useStudentAssignmentsQuery,
  useUpdateStudentAssignmentStatusMutation,
  useFetchAssignmentStudentsQuery,
  useFetchStudentAssignmentsStatusQuery,
} = lmsApi;
