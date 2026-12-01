import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, ApiError } from "./api";
import type { Diary, Draft } from "./api";
import { signedOut } from "./authSlice";
import type authReducer from "./authSlice";
import { clearToken } from "./session";

type Job = { method: "GET" | "POST" | "PUT" | "DELETE";
  id?: number; data?: Draft };
export const runDiary = createAsyncThunk<Diary[], Job,
  { state: { auth: ReturnType<typeof authReducer> } }>("diary/run", async (job, ctx) => {
  const token = ctx.getState().auth.token;
  if (!token) throw new Error("Login dahulu");
  try {
    if (job.method !== "GET") {
      const suffix = job.id ? `/${job.id}` : "";
      await api("/api/diaries" + suffix, job.method, job.data, token);
    }
    return await api<Diary[]>("/api/diaries", "GET", undefined, token);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 &&
        ctx.getState().auth.token === token) {
      try { await clearToken(); } finally { ctx.dispatch(signedOut()); }
    }
    throw err;
  }
});
const slice = createSlice({
  name: "diary",
  initialState: { entries: [] as Diary[], busy: false,
    error: "", requestId: "" },
  reducers: {},
  extraReducers: b => b
    .addCase(signedOut, () => ({ entries: [], busy: false,
      error: "", requestId: "" }))
    .addCase(runDiary.pending, (s,a) => {
      s.busy = true; s.error = ""; s.requestId = a.meta.requestId;
    })
    .addCase(runDiary.fulfilled, (s,a) => {
      if (s.requestId !== a.meta.requestId) return;
      s.entries = a.payload; s.busy = false;
    })
    .addCase(runDiary.rejected, (s,a) => {
      if (s.requestId !== a.meta.requestId) return;
      s.busy = false; s.error = a.error.message || "Request gagal";
    }),
});
export default slice.reducer;
