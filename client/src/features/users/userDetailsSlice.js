/******************************************************************************************************/
/****     This slice manages LOGGED-IN USER DETAILS for LMS App                                    ****/
/****     Matches the fields returned by /api/user/me from backend                                 ****/
/******************************************************************************************************/

import { createSlice } from "@reduxjs/toolkit";

export const initialState = {
  id: null,
  username: "",
  role: "",
  name: "",
  email_address: "",
  class_code: "",
  isLoggedIn: false,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // -----------------------------
    // Set user details after login
    // -----------------------------
    setUser(state, action) {
      const { id, username, role, name, email_address, class_code } = action.payload;

      state.id = id;
      state.username = username;
      state.role = role;
      state.name = name;
      state.email_address = email_address;
      state.class_code = class_code;
      state.isLoggedIn = true;
    },

    // -----------------------------
    // Reset on logout
    // -----------------------------
    clearUser() {
      return initialState;
    },
  },
});

// Export actions
export const { setUser, clearUser } = userSlice.actions;

// Selectors
export const selectIsLoggedIn = (state) => state.userDetails?.isLoggedIn ?? false;
export const selectUser = (state) => state.userDetails ?? {};
export const selectUserRole = (state) => state.userDetails?.role ?? "";
export const selectUserId = (state) => state.userDetails?.id ?? null;
export const selectUserClassCode = (state) => state.userDetails?.class_code ?? "";


// Export reducer
export default userSlice.reducer;
