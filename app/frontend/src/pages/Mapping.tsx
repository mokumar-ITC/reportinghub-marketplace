import DatabaseSchema from "@/components/DatabaseSchema";
import { addEdge as addEdgeUtil, Background, type Connection, Controls, type Edge,  ReactFlow, reconnectEdge } from "@xyflow/react";
import '@xyflow/react/dist/style.css';
import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch, } from "../store/store";
import { setEdges } from "../store/mappingTableSlice";
// import { setSelectedTables, setTableList } from "../store/lakehouseSlice";
import type { DataSchema } from "@/type/type";
import {

  Button,

} from '@mui/material';
import { addMapping, addTableStructure } from "@/services/MappingService";
import { Link } from 'react-router-dom';

// import TableMultiSelect from "@/components/TableMultiSelect";
// import { getTableColumn } from "@/services/LakeHouseService";
import EdgeTable from "@/components/targetUI/EdgeTable";

// const [alertOpen, setAlertOpen] = useState(false);
// const [alertMsg, setAlertMsg] = useState('');


const nodeTypes = { databaseSchema: DatabaseSchema };
export default function Mapping() {
  const [selectedTables] = useState<string[]>([]);
  const lakeHouseStore = useSelector(
    (state: RootState) => state.lakehouse
  );

  // const mappingStore = useSelector(
  //   (state: RootState) => state.mappingTable
  // );
  type TableColumn = {
    COLUMN_NAME: string;
    DATA_TYPE: string;
    // add other properties if needed
  };

  // Map table columns to schema format
  // const allTableCol = (lakeHouseStore.tableColumns as TableColumn[]).map((row) => ({
  //   title: row.COLUMN_NAME,
  //   type: row.DATA_TYPE,
  // }));
  const selectTableCol = (lakeHouseStore.selectedRow as TableColumn[]).map((row) => ({
    title: row.COLUMN_NAME,
    type: row.DATA_TYPE,
  }));
  console.log('All table columns:', lakeHouseStore.tableList); // Debugging output
  //console.log('Mapped schema:', selectTableCol); // Debugging output
  //const defaultNodes = [ /* ...your nodes... */ ];
  // const defaultNodes = [
  //   {
  //     id: lakeHouseStore.tableName,
  //     position: { x: 0, y: 0 },
  //     type: "databaseSchema",
  //     // sourcePosition: 'Right',
  //     data: {
  //       label: lakeHouseStore.tableName,
  //       schema: allTableCol as DataSchema[], // Use the mapped schema
  //       color: "bg-sky-300", // Tailwind blue-300           
  //     },
  //   },
  //   {
  //     id: lakeHouseStore.mappingTableName,
  //     position: { x: 350, y: -100 },
  //     type: "databaseSchema",
  //     //  sourcePosition: 'Left',
  //     data: {
  //       label: lakeHouseStore.mappingTableName,
  //       schema: selectTableCol as DataSchema[], // Use the mapped schema
  //       color: "bg-orange-300", // Tailwind orange-300
  //     },
  //   },

  // ];


  const existingNodeIds = new Set<string>();
  existingNodeIds.add(lakeHouseStore.tableName);  // Dynamically map source table nodes
  let sourceNodes = lakeHouseStore.tableList
    // .filter((table) => {
    //   // Prevent duplicate TableName nodes
    //   if (!existingNodeIds.has(table.TableName)) return false;
    //   existingNodeIds.add(table.TableName);
    //   return true;
    // })
    .map((table, index) => (
      {
        id: table.TableName,
        position: { x: 0, y: index * 300 }, // stack them vertically
        type: "databaseSchema",
        data: {
          label: table.TableName,
          schema: table.TableColumns.map((col) => ({
            title: col.COLUMN_NAME,
            type: col.DATA_TYPE,
          })) as DataSchema[],
          color: "bg-sky-300",
        },
      }));

  // Static mapping table node
  const mappingNode = {
    id: lakeHouseStore.mappingTableName,
    position: { x: 350, y: -100 },
    type: "databaseSchema",
    data: {
      label: lakeHouseStore.mappingTableName,
      schema: selectTableCol as DataSchema[],
      color: "bg-orange-300",
    },
  };
  let defaultNodes = [...sourceNodes, mappingNode];



  const dispatch = useDispatch<AppDispatch>();
  // Get edges from Redux store
  const edges = useSelector((state: RootState) => state.mappingTable.edges);
  let columnToFind: string = "SOURCE"; // Example column to find
 const matchedRow = lakeHouseStore.selectedRow.find(
  row => row.COLUMN_NAME.toLowerCase() === columnToFind.toLowerCase()
);
  // const defaultEdges: Edge[] = [ /* ...your edges... */ ];
  
  console.log(matchedRow)
  const defaultEdges: Edge[] = edges.length > 0 ? edges :
    [
      
      {
        id: lakeHouseStore.tableName + "-" + lakeHouseStore.mappingTableName,
        source: lakeHouseStore.tableName,
        target: lakeHouseStore.mappingTableName,
        sourceHandle:  matchedRow?.COLUMN_NAME ? matchedRow.COLUMN_NAME : "SOURCE",
        targetHandle:  matchedRow?.COLUMN_NAME ? matchedRow.COLUMN_NAME : "SOURCE",
      },
      // {
      //     id: "products-suppliers",
      //     source: "1",
      //     target: "3",
      //     sourceHandle: "supplier_id",
      //     targetHandle: "id",
      // },
    ];


  // Log the Redux store data for debugging
  // const storeData = useSelector((state: RootState) => state);
  // Initialize edges in Redux store on mount
  useEffect(() => {
    dispatch(setEdges(defaultEdges));

    for (var i = 0; i < lakeHouseStore.tableList.length; i++) {
      if (!selectedTables.includes(lakeHouseStore.tableList[i].TableName))
        selectedTables.push(lakeHouseStore.tableList[i].TableName);
    }
    if (!selectedTables.includes(lakeHouseStore.tableName))
      selectedTables.push(lakeHouseStore.tableName);



    // console.log('Selected tables:', selectedTables); // Debugging output
  }, [dispatch]);

  // Called when a user creates a new connection
  const onConnect = useCallback(
    (params: Connection) => {
      const newEdges = addEdgeUtil(params, edges);
      dispatch(setEdges(newEdges));
    },
    [dispatch, edges]
  );
  const edgeReconnectSuccessful = useRef(true);
  const onReconnectStart = useCallback(() => {
    edgeReconnectSuccessful.current = false;
  }, []);

  const onReconnect = useCallback((oldEdge: any, newConnection: any) => {

    edgeReconnectSuccessful.current = true;
    const newEdges = reconnectEdge(oldEdge, newConnection, edges);
    dispatch(setEdges(newEdges));
  }, [dispatch, edges]);

  const onReconnectEnd = useCallback((_: any, edge: { id: string; }) => {

    if (!edgeReconnectSuccessful.current) {
      dispatch(setEdges(edges.filter((e) => e.id !== edge.id)));
    }

    edgeReconnectSuccessful.current = true;
  }, [dispatch, edges]);
  const handleSave = async () => {
   // setAlertMsg("jhkhdkjhdksjhk ");
    // setAlertOpen(true);
    // Prepare the edges object to match the API's expected format
    const apiEdges = edges.map(edge => ({
      Source: edge.source,
      SourceColumn: edge.sourceHandle,
      Target: edge.target,
      TargetColumn: edge.targetHandle,
      EdgeMapppingId: edge.id, // Assuming you want to keep the edge ID
      LakehouseName: lakeHouseStore.lakeHouseName,
    }));
    await addMapping(apiEdges);

    const apitableStructure = lakeHouseStore.selectedRow.map((row: TableColumn) => ({
      TableName: lakeHouseStore.mappingTableName,
      TableColumn: row.COLUMN_NAME,
      DataType: row.DATA_TYPE,
      LakehouseName: lakeHouseStore.lakeHouseName,
    }));
    await addTableStructure(apitableStructure);
    // const requestPayload =
    // {
    //   tableName: lakeHouseStore.mappingTableName,
    //   columns: lakeHouseStore.selectedRow.map((row: TableColumn) => ({
    //     name: row.COLUMN_NAME,
    //     dataType: row.DATA_TYPE
    //   }))

    // };

    // var res = await createTableInDB(requestPayload)
    // setAlertMsg(res);
    // setAlertOpen(true);
    

    console.log('lakeHouseStore.tables to save:', lakeHouseStore.tables);
    // Handle save logic here   

  }
  // const handleTableChange = (tables: string[]) => {
  //   
  //   setSelectedTable(tables);
  //   // setSelectedTables(tables);
  //   dispatch(setSelectedTables([]));
  //   dispatch(setSelectedTables(tables));
  //   console.log("Tables selected:", tables);
  //   console.log("lakeHouseStore:", lakeHouseStore);
  // };
  // const handleTableChange = async (tables: string[]) => {
  //   
  //   setSelectedTable(tables);
  //   dispatch(setSelectedTables(tables));

  //   const fetchPromises = tables.map(async (tableName) => {
  //     const existingTable = lakeHouseStore.tableList.find(
  //       (t) => t.TableName === tableName
  //     );
  //     if (!existingTable) {
  //       try {
  //         const columns = await getTableColumn(tableName);
  //         dispatch(setTableList({ TableName: tableName, TableColumns: columns }));
  //         console.log('Fetched columns:', columns);
  //       } catch (error) {
  //         console.error('Error fetching table columns:', error);
  //       }
  //     }
  //     onNodesChange(); // Update nodes after fetching columns
  //   });

  //   await Promise.all(fetchPromises);

  //   console.log('lakeHouseStore.tables to save:', lakeHouseStore);
  // };

  // const onNodesChange = useCallback(() => {
  //   sourceNodes = []; // Clear existing sourceNodes
  //   sourceNodes = lakeHouseStore.tableList.map((table, index) => (
  //     {
  //       id: table.TableName,
  //       position: { x: 0, y: index * 300 }, // stack them vertically
  //       type: "databaseSchema",
  //       data: {
  //         label: table.TableName,
  //         schema: table.TableColumns.map((col) => ({
  //           title: col.COLUMN_NAME,
  //           type: col.DATA_TYPE,
  //         })) as DataSchema[],
  //         color: "bg-sky-300",
  //       },
  //     }));
  //   defaultNodes = []; // Clear existing defaultNodes
  //   defaultNodes = [...sourceNodes, mappingNode];
  //   // Handle node changes if needed
  //   console.log('Node changes:');
  // }, []);

  return (<div>
    {/* <div className="flex items-center justify-between p-2 bg-gray-100 rounded-md shadow">
  <h2 className="text-xl font-semibold text-gray-800">Mapping Configuration</h2>
 <Button  variant="contained"  color="primary"  href="./Source">
  Back
</Button>
  <Button onClick={handleSave} variant="contained" color="primary">
    Next
  </Button>
</div> */}
    <div className="flex items-center justify-between p-2 bg-gray-100 rounded-md shadow">
      {/* <div style={{ width: 250 }} >
        <TableMultiSelect
          label="Source Tables"
          tables={lakeHouseStore.tables.map((t) => t.TABLE_NAME)}
          selected={selectedTables}
          onChange={handleTableChange}
        />

      </div> */}
      <div className="flex-1 text-center">
        <h2 className="text-xl font-semibold text-gray-800">Mapping Configuration</h2>
      </div>

      <div className="flex gap-2 ml-auto">
        <Button variant="contained" color="primary" component={Link} to="/Source">
          Back
        </Button>
        <Button onClick={handleSave} disabled={!(edges.length > 0)} variant="contained" color="primary">
          Save
        </Button>
      </div>
    </div>
    <div className="flex gap-4 mt-4">
      <div style={{ width: '60%', height: '80vh' }}>
        <ReactFlow
          defaultNodes={defaultNodes}
          edges={edges}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onReconnect={onReconnect}
          onReconnectStart={onReconnectStart}
          onReconnectEnd={onReconnectEnd}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Background />
          <Controls />
        </ReactFlow>
        {/* <MappingCanvas
          nodes={[...sourceNodes, mappingNode]}
          edges={edges}
          onConnect={onConnect}
          onReconnectStart={onReconnectStart}
          onReconnect={onReconnect}
          onReconnectEnd={onReconnectEnd}
        /> */}
      </div>
      <div className="p-4 bg-white rounded-md shadow" style={{ width: '40%', height: '80vh' }}>
        <EdgeTable edges={edges} />
        {/* <h3 className="text-lg font-semibold text-gray-800 mt-4">Edges</h3> */}

        {/* <ul className="list-disc pl-5">
        {edges.map((edge) => (
          <li key={edge.id} className="text-gray-700">
            {edge.id} - {edge.source} to {edge.target}
          </li>
        ))}
      </ul> */}
      </div>
    </div>
  </div>
  );
}
