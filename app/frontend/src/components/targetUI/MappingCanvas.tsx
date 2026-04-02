import { ReactFlow, Background, Controls } from "@xyflow/react";
import type { Edge } from '@xyflow/react';
// import type { Node } from 'reactflow';
import DatabaseSchema from "@/components/DatabaseSchema";

interface Props {
  nodes: any;
  edges: Edge[];
  onConnect: any;
  onReconnectStart: any;
  onReconnect: any;
  onReconnectEnd: any;
}

const nodeTypes = { databaseSchema: DatabaseSchema };

export default function MappingCanvas({
  nodes,
  edges,
  onConnect,
  onReconnectStart,
  onReconnect,
  onReconnectEnd
}: Props) {
  return (
    <div className="p-4 bg-white rounded-md shadow" style={{ width: '100%', height: '80vh' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onReconnectStart={onReconnectStart}
        onReconnect={onReconnect}
        onReconnectEnd={onReconnectEnd}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
