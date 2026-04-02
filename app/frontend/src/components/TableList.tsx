import React from 'react';
import { List, ListItem, ListItemButton, ListItemText } from '@mui/material';

interface TableListProps {
  tables: any[];
  onSelect: (table: any) => void;
}


const TableList: React.FC<TableListProps> = ({ tables, onSelect }) => {
  return (
    <List>
      {tables.map((table, index) => (
        <ListItem key={index} disablePadding>
          <ListItemButton onClick={() => onSelect(table)}>
            {/* <ListItemText primary={table.TABLE_NAME} /> */}
            {table?.TABLE_NAME ? (
              <ListItemText primary={table.TABLE_NAME} />
            ) : (
              <ListItemText primary={table} />
            )}
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
};

export default TableList;
// This component renders a list of tables.
// It takes an array of tables and a callback function to handle selection.
// When a table is clicked, it calls the onSelect function with the selected table as an argument.
// Each table is displayed as a list item, and clicking on it triggers the selection action.
// The component is designed to be reusable and can be integrated into other parts of the application where table selection is needed.  

