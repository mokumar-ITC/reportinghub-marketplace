import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import TableMultiSelect from "@/components/TableMultiSelect";

interface Props {
  tables: string[];
  selectedTables: string[];
  onTableChange: (tables: string[]) => void;
  onSave: () => void;
}

export default function MappingHeader({ tables, selectedTables, onTableChange, onSave }: Props) {
  return (
    <div className="flex items-center justify-between p-2 bg-gray-100 rounded-md shadow">
      <div style={{ width: 250 }}>
        <TableMultiSelect
          label="Source Tables"
          tables={tables}
          selected={selectedTables}
          onChange={onTableChange}
        />
      </div>

      <div className="flex-1 text-center">
        <h2 className="text-xl font-semibold text-gray-800">Mapping Configuration</h2>
      </div>

      <div className="flex gap-2 ml-auto">
        <Button variant="contained" color="primary" component={Link} to="/Source">
          Back
        </Button>
        <Button onClick={onSave} variant="contained" color="primary">
          Next
        </Button>
      </div>
    </div>
  );
}
