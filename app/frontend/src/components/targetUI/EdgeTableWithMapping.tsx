import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import type { Edge } from 'reactflow';

export default function EdgeTable({ edges }: { edges: Edge[] }) {
  return (
    <TableContainer component={Paper} sx={{ mt: 2 }}>
      <Typography variant="h6" sx={{ p: 2 }}>
        Edge Mapping List
      </Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell><strong>Source</strong></TableCell>
            <TableCell><strong>Source Column</strong></TableCell>
            <TableCell><strong>Target</strong></TableCell>
            <TableCell><strong>Target Column</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {edges.map((edge) => (
            <TableRow key={edge.id}>
              <TableCell>{edge.source}</TableCell>
              <TableCell>{edge.sourceHandle}</TableCell>
              <TableCell>{edge.target}</TableCell>
              <TableCell>{edge.targetHandle}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
