import { useEffect, useState } from "react"
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Paper,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material"
import { useSelector } from "react-redux"
import type { RootState } from "@/store/store"
import type { TableColumn } from "@/type/type";
import { addSelectedRow, removeSelectedRow, setNewTableName, setSelectedTables, setTableList, updateSelectedRow } from "@/store/lakehouseSlice";
import { useAppDispatch } from "@/store/hooks";
import { useNavigate } from "react-router-dom";
import AlertModal from '../components/AlertModal';
import TableMultiSelect from "./TableMultiSelect";
import { getTableColumn } from "@/services/LakeHouseService";

export default function MappingTable() {
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');
  const [tableName, setTableName] = useState("")
  const [openDialog, setOpenDialog] = useState(false)
  const [editingColumn, setEditingColumn] = useState<TableColumn | null>(null)
  const [columnName, setColumnName] = useState("")
  const [columnType, setColumnType] = useState("")

  const [open, setOpen] = useState(false);
  const [OpenSource, setOpenSource] = useState(false);
  const [input, setInput] = useState('');
  const [columns, setColumns] = useState<TableColumn[]>([
    // { id: "1", name: "Source", type: "varchar" },
    // { id: "2", name: "name", type: "int" },
  ])

  const [selectedTables, setSelectedTable] = useState<string[]>([]);
  // If you want to update columns from storeData, use setColumns:
  const selectedRow = useSelector(
    (state: RootState) => state.lakehouse.selectedRow
  );

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const handleDeleteRow = (id: string) => {
    dispatch(removeSelectedRow(id));
  };
  // Read tableName from the Redux store
  const storeTableName = useSelector((state: RootState) => state.lakehouse.mappingTableName);
  const storeTableNameList = useSelector((state: RootState) => state.mappingTable.mappingTable);
  const storeLakehouse = useSelector((state: RootState) => state.lakehouse);
  useEffect(() => {
    if (storeTableName) {
      setTableName(storeTableName);
    }
    for (var i = 0; i < storeLakehouse.tableList.length; i++) {
      if (storeLakehouse.tableName && !selectedTables.includes(storeLakehouse.tableList[i].TableName))
        selectedTables.push(storeLakehouse.tableList[i].TableName);
    }
    if (storeLakehouse.tableName && !selectedTables.includes(storeLakehouse.tableName))
      selectedTables.push(storeLakehouse.tableName);

    if (
      storeLakehouse.tableName && // ensures it's not null, undefined, or empty
      !selectedTables.includes(storeLakehouse.tableName)
    ) {
      selectedTables.push(storeLakehouse.tableName);
    }
    // const selectedRowList: TableColumn[] = selectedRow.map((row, index) => ({
    //   id: String(index),
    //   name: row.COLUMN_NAME,
    //   type: row.DATA_TYPE,
    // }));
    // setColumns(selectedRowList);
    
    if (selectedRow.length == 0 && columns.length == 0) {      
      dispatch(addSelectedRow({ COLUMN_NAME: "SOURCE", DATA_TYPE: "varchar", isActive: true }));
    }
    const selectedRowList: TableColumn[] = selectedRow.map((row, index) => ({
      id: String(index),
      name: row?.COLUMN_NAME ?? "SOURCE",   // default if null/undefined
      type: row?.DATA_TYPE ?? "varchar",    // default if null/undefined
    }));

    setColumns(selectedRowList);
    // dispatch(addSelectedRow(selectedRowList)); // Add new column to selectedRow

  }, [storeLakehouse.tableName, storeLakehouse.tableList, selectedRow]);



  const handleAdd = () => {
    if (!input.trim()) {
      setAlertMsg('Table name cannot be empty!');
      setAlertOpen(true);
      // alert("Table name cannot be empty");
      return;
    }

    if (storeTableNameList.some((table) => table.toLowerCase() === input.toLowerCase())) {
      setAlertMsg('Table name already exists!');
      setAlertOpen(true);
      // alert("Table name already exists!");
      return;
    }

    dispatch(setNewTableName(input));
    setTableName(input);
    setInput('');
    setOpen(false);
  };
  const handleAddColumn = () => {
    setEditingColumn(null)
    setColumnName("")
    setColumnType("")
    setOpenDialog(true)
  }

  const handleEditColumn = (column: TableColumn) => {
    setEditingColumn(column)
    setColumnName(column.name)
    setColumnType(column.type)
    setOpenDialog(true)
  }

  const handleDeleteColumn = (id: string) => {
    handleDeleteRow(columns.filter((col) => col.id == id)[0].name);
    setColumns(columns.filter((col) => col.id !== id))
  }

  const handleSaveColumn = () => {
    const nameExists = selectedRow.some(
      (row) => row.COLUMN_NAME.toLowerCase() === columnName.toLowerCase()
    );

    if (nameExists) {
      if (editingColumn) {
        setAlertMsg('Column name already exists!');
        setAlertOpen(true);
        // alert('Column name already exists!');
      }
    } else {

      if (editingColumn) {
        // Edit existing column
        setColumns(
          columns.map((col) => (col.id === editingColumn.id ? { ...col, name: columnName, type: columnType } : col)),

        )
        // 2. Update Redux store for selectedRow
        const updated = selectedRow.map((col, index) =>
          index === Number(editingColumn.id)
            ? {
              ...col,
              COLUMN_NAME: columnName,
              DATA_TYPE: columnType,
              isActive: true, // or false, depending on your logic
            }
            : { ...col, isActive: true } // Mark all others active (or false if you want only one active)
        );
        dispatch(updateSelectedRow(updated));
      } else {
        // Add new column
        const newColumn: TableColumn = {
          id: Date.now().toString(),
          name: columnName,
          type: columnType,
        }
        setColumns([...columns, newColumn])
        dispatch(addSelectedRow({ COLUMN_NAME: columnName, DATA_TYPE: columnType, isActive: true })); // Add new column to selectedRow
      }
      setOpenDialog(false)
    }

  }
  const handleNext = () => {
    // Handle save logic here
    console.log("Saving table:", { tableName, columns })
    navigate('/mapping');
  }


  const handleTableChange = async (tables: string[]) => {
    
    setSelectedTable(tables);
    dispatch(setSelectedTables(tables));

    const fetchPromises = tables.map(async (tableName) => {
      const existingTable = storeLakehouse.tableList.find(
        (t) => t.TableName === tableName
      );
      if (!existingTable) {
        try {
          const columns = await getTableColumn(tableName);
          dispatch(setTableList({ TableName: tableName, TableColumns: columns }));
          console.log('Fetched columns:', columns);
        } catch (error) {
          console.error('Error fetching table columns:', error);
        }
      }

    });

    await Promise.all(fetchPromises);

    console.log('lakeHouseStore.tables to save:', storeLakehouse);
  };
  return (

    <div className="w-1/2   pl-4">
      <div className="flex items-center justify-between w-full px-4">
        <h1 className="p-4 text-2xl font-bold text-center flex-1 ">
          Create Mapping Table</h1>

        <div className="flex gap-2">


          <Button variant="contained" disabled={(columns.length > 0) && tableName != ""} onClick={() => setOpen(true)} sx={{ bgcolor: "#2196f3" }}>
            ADD TABLE
          </Button>
          <Button variant="contained" disabled={!tableName} onClick={handleAddColumn} sx={{ bgcolor: "#2196f3" }}>
            ADD COLUMN
          </Button>
          <Button variant="contained" disabled={!tableName} onClick={() => setOpenSource(true)} sx={{ bgcolor: "#2196f3" }}>
            NEXT
          </Button>
          {/* <button
            className="bg-blue-500 text-white px-4 py-2 rounded"
            onClick={handleSave}
          >
            NEXT
          </button> */}
        </div>

      </div>

      {/* Header */}
      {/* <Box sx={{ display: "flex",  mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
          Mapping Table
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button variant="contained" onClick={handleAddTable} sx={{ bgcolor: "#2196f3" }}>
            ADD TABLE
          </Button>
          <Button variant="contained" onClick={handleAddColumn} sx={{ bgcolor: "#2196f3" }}>
            ADD COLUMN
          </Button>
          <Button variant="contained" onClick={handleSave} sx={{ bgcolor: "#2196f3" }}>
            Save
          </Button>
        </Stack>
      </Box> */}

      {/* Current Table Name */}
      <Typography variant="body1" sx={{ p: 2, fontWeight: 500 }}>
        Current Table Name: {tableName}
      </Typography>
      {/* Table */}
      <TableContainer component={Paper} className="mt-2">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>COLUMN NAME</b></TableCell>
              <TableCell><b>DATA TYPE</b></TableCell>
              <TableCell><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {columns.map((col, index) => (
              <TableRow key={index}>
                <TableCell>{col.name}</TableCell>
                <TableCell>{col.type}</TableCell>
                <TableCell>
                  <Button onClick={() => handleEditColumn(col)} size="small">Edit</Button>
                  <Button onClick={() => handleDeleteColumn(col.id)} size="small" color="error">Delete</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>


      {/* <TableContainer component={Paper} sx={{ boxShadow: 1 }}>
          <Table>
            <TableHead>
              <TableRow >
                <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>Name</TableCell>
                <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>Type</TableCell>
                <TableCell sx={{ fontWeight: "bold", fontSize: "1rem" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {columns.map((column) => (
                <TableRow key={column.id} sx={{ "&:hover": { bgcolor: "#fafafa" } }}>
                  <TableCell>{column.name}</TableCell>
                  <TableCell sx={{ color: "#1976d2" }}>{column.type}</TableCell>
                  <TableCell>
                    <Stack direction="row" >
                      <Button
                        variant="text"
                        onClick={() => handleEditColumn(column)}
                        sx={{ color: "#2196f3", textTransform: "uppercase", fontWeight: "bold" }}
                      >
                        EDIT
                      </Button>
                      <Button
                        variant="text"
                        onClick={() => handleDeleteColumn(column.id)}
                        sx={{ color: "#f44336", textTransform: "uppercase", fontWeight: "bold" }}
                      >
                        DELETE
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer> */}

      {/* Add/Edit Column Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingColumn ? "Edit Column" : "Add New Column"}</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label="Column Name"
              value={columnName}
              onChange={(e) => setColumnName(e.target.value)}
              fullWidth
              variant="outlined"
            />
            <FormControl fullWidth>
              <InputLabel>Column Type</InputLabel>
              <Select value={columnType} onChange={(e) => setColumnType(e.target.value)} label="Column Type">
                <MenuItem value="int">int</MenuItem>
                <MenuItem value="varchar">varchar</MenuItem>
                <MenuItem value="boolean">boolean</MenuItem>
                <MenuItem value="date">date</MenuItem>
                <MenuItem value="datetime">datetime</MenuItem>
                <MenuItem value="decimal">decimal</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveColumn} variant="contained" disabled={!columnName || !columnType}>
            {editingColumn ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
      {/* Add Table Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Table</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Table Name"
            fullWidth
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained">Add</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={OpenSource} onClose={() => setOpenSource(false)} fullWidth maxWidth="sm">
        <DialogTitle>Multi Source Selection</DialogTitle>
        <DialogContent>
          <TableMultiSelect
            label="Source Tables"
            tables={storeLakehouse.tables.map((t) => t.TABLE_NAME)}
            selected={selectedTables}
            onChange={handleTableChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSource(false)}>Cancel</Button>
          <Button onClick={handleNext} variant="contained">Next</Button>
        </DialogActions>
      </Dialog>

      <AlertModal
        // title="Mapping Table Alert"
        open={alertOpen}
        message={alertMsg}
        onClose={() => setAlertOpen(false)}
      />

    </div>
  )
}
