import React, { createContext, useState, useContext } from 'react';

interface TableContextType {
  tableName: string;
  setTableName: (name: string) => void;
}

const TableContext = createContext<TableContextType | undefined>(undefined);

export const useTable = () => {
  const context = useContext(TableContext);
  if (!context) throw new Error('useTable must be used within TableProvider');
  return context;
};

export const TableProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tableName, setTableName] = useState('');
  return (
    <TableContext.Provider value={{ tableName, setTableName }}>
      {children}
    </TableContext.Provider>
  );
};


// Define type of table row
interface TableRow {
  name: string;
  type: string;
}
// Context type
interface TableDataContextType {
  data: TableRow[];
  setData: React.Dispatch<React.SetStateAction<TableRow[]>>;
}
// Create context
const TableDataContext = createContext<TableDataContextType | undefined>(undefined);

// Provider component
export const TableDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<TableRow[]>([]);
  return (
    <TableDataContext.Provider value={{ data, setData }}>
      {children}
    </TableDataContext.Provider>
  );
};
// Custom hook for consuming
export const useTableData = () => {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('useTable must be used within a TableProvider');
  }
  return context;
};