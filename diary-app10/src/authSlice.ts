import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { User, LoginResult } from "./api";

type AuthState = {
  ready: boolean; token: string | null; user: User | null;
};
const initialState: AuthState = {
  ready: false, token: null, user: null,
};
const slice = createSlice({
  name: "auth", initialState,
  reducers: {
    signedIn(state, action: PayloadAction<LoginResult>) {
      state.ready = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    signedOut() {
      return { ready: true, token: null, user: null };
    },
  },
});
export const { signedIn, signedOut } = slice.actions;
export default slice.reducer;
