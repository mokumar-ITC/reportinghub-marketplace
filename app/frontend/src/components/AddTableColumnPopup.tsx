import React, { useState } from 'react';
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { useTableData } from '../components/TableContext'; // Adjust the import path as necessary

const AddTableColumnPopup: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [select, setSelect] = useState('');
  const { setTableName } = useTableData();

  const handleAdd = () => {
    setTableName(input);
    setTableName(select);
    setInput('');
    setOpen(false);
  };
  // const handleSelectChange = (event: React.ChangeEvent<{ value: unknown }>) => {
  //   setSelect(event.target.value as string);

  return (
    <div>
 <Button variant="contained" onClick={() => setOpen(true)}>
        Add Column
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Column</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="normal"
            label="Column Name"
            fullWidth
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <FormControl fullWidth margin="normal">
            <InputLabel id="datatype-label">Data Type</InputLabel>
            <Select
              labelId="datatype-label"
              value={select}
              label="Data Type"
              onChange={(e) => setSelect(e.target.value)}
            >
              <MenuItem value="">Select</MenuItem>
              <MenuItem value="varchar">Varchar</MenuItem>
              <MenuItem value="datetime2">Datetime2</MenuItem>
              <MenuItem value="datetime">Datetime</MenuItem>
              <MenuItem value="int">Int</MenuItem>
              <MenuItem value="binary">Binary</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AddTableColumnPopup;