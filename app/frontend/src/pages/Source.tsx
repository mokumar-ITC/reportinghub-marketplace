import React, { useEffect, useState } from 'react';
import TableList from '../components/TableList';
import DataTable from '../components/DataTable';
import MappingTable from '../components/MappingTable';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchTables,  setTableName, setSelectedTables, setTableList, setTableColumns, addSelectedRow } from '../store/lakehouseSlice';
// import  setMappingTable from '../store/mappingTableSlice';
import { setMappingTable } from '../store/mappingTableSlice';
import { getMappingTable } from '../services/MappingService';
import { getTableColumn } from '../services/LakeHouseService';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';

const Home: React.FC = () => {
  const dispatch = useAppDispatch();
  const { tables, tableColumns, tableName } = useAppSelector((state) => state.lakehouse);
  const [mappingTable, setMappingTableInfo] = useState<any[]>([]);
  const lakeHouseStore = useSelector(
    (state: RootState) => state.lakehouse
  );
  useEffect(() => {
  dispatch(fetchTables());
  getMappingTable()
    .then((data) => {
      setMappingTableInfo(data); // sets local state
      dispatch(setMappingTable(data)); // updates global state
    })
    .catch((err: unknown) => console.error('Error:', err));
}, [dispatch]);

  const handleTableColumnClick =async (table: any) => {
     const columns = await getTableColumn(table.TABLE_NAME);
     dispatch(setTableColumns(columns));
    
    dispatch(setSelectedTables([]));
    dispatch(setSelectedTables(table.TABLE_NAME));
    dispatch(setTableName(table.TABLE_NAME));    
    // dispatch(fetchTableColumns(table.TABLE_NAME));
    console.log('Clicked table:', lakeHouseStore);
    if(lakeHouseStore.tableList.length > 0){
      const existingTable = lakeHouseStore.tableList.find(t => t.TableName === table.TABLE_NAME);
      if(!existingTable){  
    dispatch(setTableList({ TableName:table.TABLE_NAME, TableColumns: columns }));
      }
  }else{
    dispatch(setTableList({ TableName:table.TABLE_NAME, TableColumns: columns }));
  }
  console.log('Clicked table:', lakeHouseStore);
}
  const handleMappingTableColumnClick = () => {
   
  };
 const handleRowClick = (row: any) => {
  const updated = lakeHouseStore.tableColumns.map(
    (tableRow: { COLUMN_NAME: string; [key: string]: any }) =>
      tableRow.COLUMN_NAME === row.COLUMN_NAME
        ? { ...tableRow, isActive: false }
        : { ...tableRow }
  );
dispatch(setTableColumns(updated));

  // Prevent duplicates in selectedRow
  if (
    !lakeHouseStore.selectedRow.find(
      (col) => col.COLUMN_NAME === row.COLUMN_NAME
    )
  ) {
    dispatch(addSelectedRow(row));
  }

  // ✅ Optionally, handle dynamic update to mapping node or UI here
  console.log("Row clicked in DataTable:", row);
}
  return (
    <div className="flex w-full">
      <div className="w-1/2">
        <div className="flex items-center justify-center">
          <h1 className="text-2xl font-bold p-4">Source Table</h1>
        </div>
        <div className="flex w-full">
          <div className="w-[175px] flex flex-col h-screen">
            {/* Top Section */}
            <div className="h-1/2 overflow-auto bg-gray-100 p-4 border-b">
              <h2 className="text-xl font-bold mb-2">Source Table </h2>
              <div className="space-y-2">
                 {/* Content that overflows */}   
                 <TableList tables={tables} onSelect={handleTableColumnClick} />                         
              </div>
            </div>

            {/* Bottom Section */}
            <div className="h-1/2 overflow-auto bg-white p-4">
              <h2 className="text-xl font-bold mb-2">Mapping Table</h2>
              <div className="space-y-2">
                 <TableList tables={mappingTable} onSelect={handleMappingTableColumnClick} />              
              </div>
            </div>
          </div>
         
          <div className="w-[100%] bg-white-500">
            <DataTable data={tableColumns} type={tableName + ' Table column List'}  onRowSelect={handleRowClick}/>
          </div>
        </div>
      </div>
      <MappingTable />
    </div>
  );
};

export default Home;





// import React, { useEffect, useState } from 'react';
// // Import your components
// import TableList from '../component/TableList';
// import DataTable from '../component/DataTable';
// // Assume these are your API functions
// import { getTable, getTableColumn, getTableData } from '../services/LakeHouseService';

// import MappingTable from '../component/MappingTable';

// const Home: React.FC = () => {
//   const [tables, setTables] = useState<any[]>([]);
//   // const [tableData, setTableData] = useState<any[]>([]);
//   const [tableColumn, setTableColumn] = useState<any[]>([]);
//   const [tableName, setTableName] = useState<string>('');
//   //const { CurrentTableName } = useTable();
//   // let tableName = '';

//   useEffect(() => {
//     getTable()
//       .then(setTables)
//       .catch((err: unknown) => console.error('Error:', err));
//   }, []);


//   const handleTableColumnClick = (table: any) => {
//     console.log('Clicked table:', table);
//     setTableName(table.TABLE_NAME);
//     console.log('Clicked table:', tableName);
//     getTableColumn(table.TABLE_NAME)
//       .then(setTableColumn)
//       .catch((err: unknown) => console.error('Error:', err));
//   };

//   return (
//     <div className="flex w-full">
//       <div className="w-1/2 ">

//         <div className="flex items-center justify-center ">
//           <h1 className="text-2xl font-bold p-4 ">Orginzation Table</h1>
//         </div>
//         <div className="flex w-full">
//           <div className="w-[30%]   bg-gray-500 text-white">
//             <TableList tables={tables} onSelect={handleTableColumnClick} />
//           </div>
//           <div className="w-[70%] bg-white-500 ">
//             <DataTable data={tableColumn} type={tableName + ' Table column List'} />
//           </div>
//         </div>

//       </div>
      
//         <MappingTable/>
        
//     </div>
//   );
// };

// export default Home;