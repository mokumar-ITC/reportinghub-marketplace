import React from 'react';
import { useTable } from './TableContext';

const TableDisplay: React.FC = () => {
    
  const { tableName } = useTable();
  return <div>Current Table Name: {tableName}</div>;
};

export default TableDisplay;