import { createSlice } from '@reduxjs/toolkit';
// import type { Edge } from '@xyflow/react';

const initialState = {

  reportList: [] as any[],
  datasetid: '' as string,
  reportInfo: [] as any[],
  navigatorItems: [] as any[],
  setUserInfo: {} as any,
  setUserInfoRole: {} as any,
};


const reportStore = createSlice({
  name: 'report',
  initialState,
  reducers: {
    setReportLists: (state, action) => {
      state.reportList = action.payload;
    },
    setDatasetId: (state, action) => {
      state.datasetid = action.payload;
    },
    setReportInfo: (state, action) => {
      state.reportInfo = action.payload;
    },
    setNavigatorItems: (state, action) => {
      state.navigatorItems = action.payload;
    },
    setUserInfo: (state, action) => {
      state.setUserInfo = action.payload;
    },
    setUserInfoRole: (state, action) => {
      state.setUserInfoRole = action.payload;
    },
    // setMappingTableColum: (state, action) => {
    //   state.fetchMappingTableColumns = action.payload;
    // },
    // setEdges(state, action: PayloadAction<Edge[]>) {
    //   state.edges = action.payload;
    // },
    // addEdge(state, action: PayloadAction<Edge>) {
    //   state.edges.push(action.payload);
    // },
    // removeEdge: (state, action: PayloadAction<string>) => {
    //   state.edges = state.edges.filter((row: any) => row.id !== action.payload);
    // },
  },
});

export const { setReportLists, setDatasetId, setReportInfo, setNavigatorItems, setUserInfo, setUserInfoRole } = reportStore.actions;
export default reportStore.reducer;