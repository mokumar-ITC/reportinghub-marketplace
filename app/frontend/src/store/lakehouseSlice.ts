import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { getTable } from '../services/LakeHouseService';
import type { TableList } from '@/type/type';

export const fetchTables = createAsyncThunk('lakehouse/fetchTables', async () => {
  return await getTable();
});


const lakehouseSlice = createSlice({
  name: 'lakehouse',
  initialState: {
    tables: [] as any[], // Initialize tables as an empty array
    tableColumns: [] as any[], // Initialize tableColumns as an empty array
    tableName: '',
    loading: false,
    selectedRow: [] as any[], // Initialize selectedRow as an empty array
    mappingTableName: '',
    lakeHouseName: '',
    selectedTables: [] as any[], // Initialize selectedTables as an empty array: 
    tableList:[] as TableList[],
  },
  reducers: {
    setTableName: (state, action) => {
      state.tableName = action.payload;
    },
    setLakeHouseName: (state, action) => {
      state.lakeHouseName = action.payload;
    },
    setSelectedTables: (state, action: PayloadAction<any[]>) => {
      state.selectedTables = action.payload;
    },
    setNewTableName: (state, action) => {
      state.mappingTableName = action.payload;
    },
    addSelectedRow: (state, action: PayloadAction<any>) => {
      state.selectedRow.push(action.payload);
    },
    updateSelectedRow(state, action: PayloadAction<any[]>) {
      state.selectedRow = action.payload;
    },
    removeSelectedRow: (state, action: PayloadAction<string>) => {
      state.selectedRow = state.selectedRow.filter((row: any) => row.COLUMN_NAME !== action.payload);
    },
    setTableColumns(state, action: PayloadAction<any[]>) {
      state.tableColumns = action.payload;
    },
    setTableList(state, action: PayloadAction<TableList>) {
      state.tableList.push(action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTables.fulfilled, (state, action) => {
        state.tables = action.payload;
      })
      // .addCase(fetchTableColumns.fulfilled, (state, action) => {
      //   state.tableColumns = action.payload.map((col: any) => ({
      //     ...col,
      //     isActive: true // Or false depending on your default logic
      //   }));
      // });
  },
});

export const { setTableName, addSelectedRow, removeSelectedRow, setNewTableName,
  setTableColumns, updateSelectedRow, setLakeHouseName, setSelectedTables,setTableList } = lakehouseSlice.actions;

export default lakehouseSlice.reducer;
