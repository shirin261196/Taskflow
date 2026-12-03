import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { projectApi } from '../../api/projectApi';
import { taskApi } from '../../api/taskApi';
import { dashboardApi } from '../../api/dashboardApi';

export const fetchDashboard = createAsyncThunk('work/dashboard', async (_, { rejectWithValue }) => {
  try { return await dashboardApi.getStats(); } catch (error) { return rejectWithValue(error.message); }
});
export const fetchProjects = createAsyncThunk('work/fetchProjects', async (params = {}, { rejectWithValue }) => {
  try { return await projectApi.getAll(params); } catch (error) { return rejectWithValue(error.message); }
});
export const createProject = createAsyncThunk('work/createProject', async (payload, { rejectWithValue }) => {
  try { return await projectApi.create(payload); } catch (error) { return rejectWithValue(error.message); }
});
export const updateProject = createAsyncThunk('work/updateProject', async ({ id, payload }, { rejectWithValue }) => {
  try { return await projectApi.update(id, payload); } catch (error) { return rejectWithValue(error.message); }
});
export const deleteProject = createAsyncThunk('work/deleteProject', async (id, { rejectWithValue }) => {
  try { await projectApi.remove(id); return id; } catch (error) { return rejectWithValue(error.message); }
});
export const fetchTasks = createAsyncThunk('work/fetchTasks', async (params = {}, { rejectWithValue }) => {
  try { return await taskApi.getAll(params); } catch (error) { return rejectWithValue(error.message); }
});
export const createTask = createAsyncThunk('work/createTask', async (payload, { rejectWithValue }) => {
  try { return await taskApi.create(payload); } catch (error) { return rejectWithValue(error.message); }
});
export const updateTask = createAsyncThunk('work/updateTask', async ({ id, payload }, { rejectWithValue }) => {
  try { return await taskApi.update(id, payload); } catch (error) { return rejectWithValue(error.message); }
});
export const updateTaskStatus = createAsyncThunk('work/updateTaskStatus', async ({ id, status }, { rejectWithValue }) => {
  try { return await taskApi.updateStatus(id, status); } catch (error) { return rejectWithValue(error.message); }
});
export const deleteTask = createAsyncThunk('work/deleteTask', async (id, { rejectWithValue }) => {
  try { await taskApi.remove(id); return id; } catch (error) { return rejectWithValue(error.message); }
});

const isMutationAction = (action) => action.type.startsWith('work/create')
  || action.type.startsWith('work/update')
  || action.type.startsWith('work/delete');

const workSlice = createSlice({
  name: 'work',
  initialState: { dashboard: null, projects: [], tasks: [], loading: false, error: null },
  reducers: { clearWorkError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchDashboard.fulfilled, (state, action) => { state.loading = false; state.dashboard = action.payload; })
      .addCase(fetchDashboard.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchProjects.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProjects.fulfilled, (state, action) => { state.loading = false; state.projects = action.payload; })
      .addCase(fetchProjects.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchTasks.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTasks.fulfilled, (state, action) => { state.loading = false; state.tasks = action.payload; })
      .addCase(fetchTasks.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createProject.fulfilled, (state, action) => { state.projects = [action.payload, ...state.projects]; })
      .addCase(updateProject.fulfilled, (state, action) => { state.projects = state.projects.map((item) => item._id === action.payload._id ? action.payload : item); })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.projects = state.projects.filter((item) => item._id !== action.payload);
        state.tasks = state.tasks.filter((task) => {
          const projectId = typeof task.project === 'object' ? task.project?._id : task.project;
          return projectId !== action.payload;
        });
      })
      .addCase(createTask.fulfilled, (state, action) => { state.tasks = [action.payload, ...state.tasks]; })
      .addCase(updateTask.fulfilled, (state, action) => { state.tasks = state.tasks.map((item) => item._id === action.payload._id ? action.payload : item); })
      .addCase(updateTaskStatus.fulfilled, (state, action) => { state.tasks = state.tasks.map((item) => item._id === action.payload._id ? action.payload : item); })
      .addCase(deleteTask.fulfilled, (state, action) => { state.tasks = state.tasks.filter((item) => item._id !== action.payload); })
      .addMatcher((action) => isMutationAction(action) && action.type.endsWith('/pending'), (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher((action) => isMutationAction(action) && action.type.endsWith('/fulfilled'), (state) => {
        state.loading = false;
        state.error = null;
      })
      .addMatcher((action) => isMutationAction(action) && action.type.endsWith('/rejected'), (state, action) => {
        state.loading = false;
        state.error = action.payload || 'The operation could not be completed.';
      });
  },
});

export const { clearWorkError } = workSlice.actions;
export default workSlice.reducer;
