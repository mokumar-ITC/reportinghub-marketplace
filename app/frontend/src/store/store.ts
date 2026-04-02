import { configureStore } from '@reduxjs/toolkit';
import lakehouseReducer from './lakehouseSlice';
import mappingTableReducer from './mappingTableSlice';
import loadingReducer from './loadingSlice';
import reportStore from './reportStore';

export const store = configureStore({
  reducer: {
    lakehouse: lakehouseReducer,
    mappingTable: mappingTableReducer,
    loading: loadingReducer,
    report :reportStore,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
