import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Edge } from '@xyflow/react';

const initialState = {
  edges: [] as Edge[],
  mappingTable: [] as any[],
  fetchMappingTableColumns: [] as any[],
};

const flowSlice = createSlice({
  name: 'flow',
  initialState,
  reducers: {
    setMappingTable: (state, action) => {
      state.mappingTable = action.payload;
    },
    setMappingTableColum: (state, action) => {
      state.fetchMappingTableColumns = action.payload;
    },
    setEdges(state, action: PayloadAction<Edge[]>) {
      state.edges = action.payload;
    },
    addEdge(state, action: PayloadAction<Edge>) {
      state.edges.push(action.payload);
    },
    removeEdge: (state, action: PayloadAction<string>) => {
      state.edges = state.edges.filter((row: any) => row.id !== action.payload);
    },
  },
});

export const { setEdges, addEdge, removeEdge,setMappingTable,setMappingTableColum } = flowSlice.actions;
export default flowSlice.reducer;