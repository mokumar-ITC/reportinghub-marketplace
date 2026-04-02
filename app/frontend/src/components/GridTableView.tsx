import React, { useState } from 'react';
import {
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, Button, Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
const GridTableView: React.FC = () => {
    const [columns, setColumns] = useState<{ name: string; type: string }[]>([]);
    const [open, setOpen] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [inputName, setInputName] = useState('');
    const [inputType, setInputType] = useState('');

    // Add or Update Column
    const handleSave = () => {
        const updated = { name: inputName, type: inputType };
        if (editIndex !== null) {
            const newColumns = [...columns];
            newColumns[editIndex] = updated;
            setColumns(newColumns);
        } else {
            setColumns([...columns, updated]);
        }
        handleClose();
    };

    const handleEdit = (index: number) => {
        const col = columns[index];
        setInputName(col.name);
        setInputType(col.type);
        setEditIndex(index);
        setOpen(true);
    };

    const handleDelete = (index: number) => {
        setColumns(columns.filter((_, i) => i !== index));
    };

    const handleClose = () => {
        setOpen(false);
        setInputName('');
        setInputType('');
        setEditIndex(null);
    };

    return (
        <div>
            {/* <Button variant="contained" onClick={() => setOpen(true)}>Add Column</Button> */}

            <TableContainer component={Paper} className="mt-4">
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell><b>Name</b></TableCell>
                            <TableCell><b>Type</b></TableCell>
                            <TableCell><b>Actions</b></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {columns.map((col, index) => (
                            <TableRow key={index}>
                                <TableCell>{col.name}</TableCell>
                                <TableCell>{col.type}</TableCell>
                                <TableCell>
                                    <Button onClick={() => handleEdit(index)} size="small">Edit</Button>
                                    <Button onClick={() => handleDelete(index)} size="small" color="error">Delete</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Add/Edit Dialog */}
            <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
                <DialogTitle>{editIndex !== null ? 'Edit Column' : 'Add Column'}</DialogTitle>
                <DialogContent>
                    <TextField
                    autoFocus
                        margin="normal"
                        label="Column Name"
                        fullWidth
                        value={inputName}
                        onChange={(e) => setInputName(e.target.value)}
                    />

                    <FormControl fullWidth margin="normal">
                        <InputLabel>Data Type</InputLabel>
                        <Select
                            value={inputType}
                            label="Data Type"
                            onChange={(e) => setInputType(e.target.value)}
                        >
                            <MenuItem value="varchar">varchar</MenuItem>
                            <MenuItem value="int">int</MenuItem>
                            <MenuItem value="datetime">datetime</MenuItem>
                            <MenuItem value="datetime2">datetime2</MenuItem>
                            <MenuItem value="binary">binary</MenuItem>
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave}>
                        {editIndex !== null ? 'Update' : 'Add'}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default GridTableView;
