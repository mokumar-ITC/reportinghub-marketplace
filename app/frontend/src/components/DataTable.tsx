import React from 'react';
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Typography,
  TableContainer,
  Box,
} from '@mui/material';

interface DataTableProps {
  data: any[];
  type?: string;
  onRowSelect?: (row: any) => void; // ✅ Optional callback prop
}

const DataTable: React.FC<DataTableProps> = ({ data, type, onRowSelect }) => {
  if (!data || data.length === 0) {
    return <Typography>No data available.</Typography>;
  }

  const headers = Object.keys(data[0]).filter((key) => key !== 'isActive');

  return (
    <TableContainer component={Paper} elevation={3} sx={{ mt: 0 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2 }}>
      <Typography variant="h6">
        {type ? `${type}` : 'Data List'}
      </Typography>

      <Typography variant="body1" color="text.secondary">
        {data?.length ? `Total Rows: ${data.length}` : ''}
      </Typography>
      </Box>
      <Table>
        <TableHead>
          <TableRow>
            {headers.map((key) => (
              <TableCell key={key} sx={{ fontWeight: 'bold' }}>
                {key.toUpperCase()}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((row, rowIndex) => (
            <TableRow
              key={rowIndex}
              onClick={() => {
                if (onRowSelect) onRowSelect(row); // ✅ Trigger callback if defined
              }}
              sx={{
                cursor: 'pointer',
                backgroundColor: row.isActive === false ? '#f0f0f0' : 'inherit',
                color: row.isActive === false ? 'gray' : 'inherit',
                pointerEvents: row.isActive === false ? 'none' : 'auto',
              }}
            >
              {headers.map((key) => (
                <TableCell key={key}>{row[key]}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DataTable;
