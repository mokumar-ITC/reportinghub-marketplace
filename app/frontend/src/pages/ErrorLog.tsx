
import React, { useEffect, useState } from 'react';
// import TableList from '../components/TableList';
import DataTable from '../components/DataTable';
// import MappingTable from '../components/MappingTable';

import { useAppDispatch } from '../store/hooks';
// import { fetchTables, fetchTableColumns, setTableName } from '../store/lakehouseSlice';
// import  setMappingTable from '../store/mappingTableSlice';
import { setMappingTable } from '../store/mappingTableSlice';
// import { getMappingTable, fetchMappingTableData } from '../services/MappingService';
import { getErrorLog } from '@/services/RoleService';

const UpdateMapping: React.FC = () => {
    const dispatch = useAppDispatch();
    // const [tables, tableName] = useState<any>();
    // const { tables, tableName } = useAppSelector((state) => state.lakehouse);
    const [ErrorLogInfo, setErrorLogInfo] = useState<any[]>([]);
    // const [mappingTableData, setMappingTableColumn] = useState<any[]>([]);




    useEffect(() => {
        // dispatch(fetchTables());
        getErrorLog()
            .then((data) => {
                setErrorLogInfo(data); // sets local state
                dispatch(setMappingTable(data)); // updates global state
            })
            .catch((err: unknown) => console.error('Error:', err));

    }, [dispatch]);


    // const handleMappingTableColumnClick = async (table: any) => {
    //     tableName(table);
    //     await fetchMappingTableData(table)
    //         .then((data) => {
    //             setMappingTable(data); // sets local state
    //             //   dispatch(setMappingTable(data)); // updates global state
    //         })
    //         .catch((err: unknown) => console.error('Error:', err));


    // };





    return (
        <div >
            <div className="flex items-center justify-between p-2 bg-gray-100 rounded-md shadow">
                <div className="flex-1 text-center">
                    <h2 className="text-xl font-semibold text-gray-800">Logs Error Table Data</h2>
                </div>

            </div>

            <div className="flex w-full">
                <div className="w-[220px] flex flex-col h-screen"></div>
                {/* <div className="w-[220px] flex flex-col h-screen">
              
                    <div className="h-full overflow-auto bg-gray-100 p-4 border-b">
                        <h2 className="text-xl font-bold mb-2">Mapping Table </h2>
                        <div className="space-y-2">
                         
                            <TableList tables={mappingTable} onSelect={handleMappingTableColumnClick} />
                        </div>
                    </div>
                </div> */}
                {/* 
                <div className="w-[100%] bg-white-500 pr-4">
                    <DataTable data={mappingTableData} type={tables + ' table data'} />
                </div> */}
                <div className="w-[100%] bg-white-500 pr-4">
                    {/* ✅ Show total count above table */}
                    {/* <div className="flex justify-between items-center mb-2">
                      
                        <span className="text-sm text-gray-600">
                            Total Rows: {mappingTableData?.length ?? 0}
                        </span>
                    </div> */}

                    {/* ✅ Pass data to your custom DataTable */}
                    <DataTable data={ErrorLogInfo} type={'Logs table data'} />
                </div>


            </div>


        </div>

    );
};

export default UpdateMapping;
