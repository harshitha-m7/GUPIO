import { createAsyncThunk, createSlice, createSelector } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// --- Thunks (API calls) ---
export const fetchTasks = createAsyncThunk('tasks/fetchAll', async () => {
  const res = await axios.get(`${API_URL}/tasks`);
  return res.data;
});

export const createTask = createAsyncThunk('tasks/create', async (data) => {
  const res = await axios.post(`${API_URL}/tasks`, data);
  return res.data;
});

export const updateTask = createAsyncThunk(
  'tasks/update',
  async ({ id, updates }) => {
    const res = await axios.patch(`${API_URL}/tasks/${id}`, updates);
    return res.data;
  }
);

export const deleteTask = createAsyncThunk('tasks/delete', async (id) => {
  await axios.delete(`${API_URL}/tasks/${id}`);
  return id;
});

// --- Slice ---
const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    filter: 'all', // all | mine | completed
    currentUserId: 'u1', // pretend logged-in user
  },
  reducers: {
    setFilter(state, action) {
      state.filter = action.payload;
    },
    setCurrentUserId(state, action) {
      state.currentUserId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchTasks.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      // create
      .addCase(createTask.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      // update
      .addCase(updateTask.fulfilled, (state, action) => {
        const idx = state.items.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      // delete
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t._id !== action.payload);
      });
  },
});

export const { setFilter, setCurrentUserId } = tasksSlice.actions;

// --- Selectors ---
export const selectAllTasks = (state) => state.tasks.items;
export const selectFilter = (state) => state.tasks.filter;
export const selectCurrentUserId = (state) => state.tasks.currentUserId;

export const selectTasksByFilter = createSelector(
  [selectAllTasks, selectFilter, selectCurrentUserId],
  (tasks, filter, currentUserId) => {
    if (filter === 'mine') {
      return tasks.filter((t) => t.assigneeId === currentUserId);
    }
    if (filter === 'completed') {
      return tasks.filter((t) => t.status === 'done');
    }
    return tasks;
  }
);

export default tasksSlice.reducer;
