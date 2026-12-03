import { configureStore } from '@reduxjs/toolkit';
import authReducer, { logout } from './slices/authSlice';
import workReducer from './slices/workSlice';
import { setUnauthorizedHandler } from '../api/axiosInstance';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    work: workReducer,
  },
});

setUnauthorizedHandler(() => {
  store.dispatch(logout());
});

export default store;
