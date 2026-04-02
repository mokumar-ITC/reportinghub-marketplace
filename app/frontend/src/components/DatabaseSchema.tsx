import { memo } from "react";
import { Position } from "@xyflow/react";
import { LabeledHandle } from "./mappingUI/labeled-handle";
import {
  DatabaseSchemaNode,
  DatabaseSchemaNodeHeader,
  DatabaseSchemaNodeBody,
  DatabaseSchemaTableRow,
  DatabaseSchemaTableCell,
} from "./mappingUI/database-schema-node";
 
export type DatabaseSchemaNodeData = {
  selected?: boolean;
  data: {
    label: string;
    color?: string; // Optional color property
    schema: { title: string; type: string }[];
  };
};
 
const DatabaseSchema = memo(
  ({ data, selected }: DatabaseSchemaNodeData) => {
    return (
      <div>
      <DatabaseSchemaNode className="p-0" selected={selected}>
        <DatabaseSchemaNodeHeader color={data.color}>{data.label}</DatabaseSchemaNodeHeader>
        <DatabaseSchemaNodeBody>
          {data.schema.map((entry) => (
            <DatabaseSchemaTableRow key={entry.title}>
              <DatabaseSchemaTableCell className="pl-0 pr-6 font-light">
                <LabeledHandle
                  id={entry.title}
                  title={entry.title}
                  type="target"
                  position={Position.Left}
                />
              </DatabaseSchemaTableCell>
              <DatabaseSchemaTableCell className="pr-0 font-thin">
                <LabeledHandle
                  id={entry.title}
                  title={entry.type}
                  position={Position.Right}
                  type="source"                
                  className="p-0"
                  handleClassName="p-0"
                  labelClassName="p-0 w-full pr-3 text-right"
                />
              </DatabaseSchemaTableCell>
            </DatabaseSchemaTableRow>
          ))}
        </DatabaseSchemaNodeBody>
      </DatabaseSchemaNode>
      </div>
    );    
  },
);
 
export default DatabaseSchema;