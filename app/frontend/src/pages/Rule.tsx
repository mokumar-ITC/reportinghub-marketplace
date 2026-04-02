import { useEffect, useState } from "react";
import { TextField, MenuItem, Button, Typography, Paper } from "@mui/material";
import { Plus, Trash } from "lucide-react";
import { fetchTables } from "@/store/lakehouseSlice";
import { fetchMappingTableColumns, getMappingTable } from "@/services/MappingService";
import { setMappingTable } from "@/store/mappingTableSlice";
import { useAppDispatch } from "@/store/hooks";
import { saveRule } from "@/services/RoleService";


const ruleTypes = ["NOT_NULL", "REGEX", "RANGE", "LOOKUP"];
const severities = ["INFO", "WARNING", "ERROR"];

type Rule = {
  ruleName: string;
  tableName: string;
  columnName: string;
  ruleType: string;
  ruleCondition: string;
  severity: string;
  message: string;
  [key: string]: string; // 👈 allows string-based dynamic access
};
export default function RuleEngineUI() {
  const dispatch = useAppDispatch();
  const [tableList, setTableList] = useState<string[]>([]);
  const [columnList, setColumnList] = useState<string[]>([]);
  useEffect(() => {
    dispatch(fetchTables());
    getMappingTable()
      .then((data) => {
        setTableList(data);
        dispatch(setMappingTable(data)); // updates global state
      })
      .catch((err: unknown) => console.error('Error:', err));
  }, [dispatch]);

  const [rules, setRules] = useState<Rule[]>([
    {
      ruleName: "",
      tableName: "",
      columnName: "",
      ruleType: "NOT_NULL",
      ruleCondition: "",
      severity: "ERROR",
      message: "",

    },
  ]);

  const handleAddRule = () => {
    setRules([
      ...rules,
      {
        ruleName: "",
        tableName: "",
        columnName: "",
        ruleType: "NOT_NULL",
        ruleCondition: "",
        severity: "ERROR",
        message: "",
      },
    ]);
  };

  const handleDeleteRule = (index: number) => {
    const updatedRules = [...rules];
    updatedRules.splice(index, 1);
    setRules(updatedRules);
  };

  const handleChange = async (index: number, field: string, value: string) => {
    const updatedRules = [...rules];
    updatedRules[index][field] = value;
    
    // If tableName is selected, fetch columns
    if (field === "tableName") {
      try {
        const columns = await fetchMappingTableColumns(value);
        //  const response = await fetch(`/api/tables/${value}/columns`); // Replace with your actual API
        const names = columns.map((col: { name: string }) => col.name);
        setColumnList(names); // assuming data is a string[]
      } catch (err) {
        console.error("Failed to fetch columns", err);
        setColumnList([]);
      }

      // Reset columnName when table changes
      updatedRules[index]["columnName"] = "";
    }

    setRules(updatedRules);
  };
  const [submitted, setSubmitted] = useState(false);
  const handleSave = async () => {
    console.log("Saving Rules:", rules);
    
    setSubmitted(true);

    const isValid = rules.every(rule =>
      rule.tableName && rule.columnName && rule.ruleName && rule.ruleType
    );

    if (!isValid) return;
    else {
      var res = await saveRule(rules);
      alert(res);
      if (res) {
        setRules([{
          ruleName: "",
          tableName: "",
          columnName: "",
          ruleType: "NOT_NULL",
          ruleCondition: "",
          severity: "ERROR",
          message: "",
        }]);
      }
    }
    // TODO: Call API to save
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <Typography variant="h5" gutterBottom>
        Data Quality Rule Engine     {/*  Data Governor  */}
      </Typography>

      {rules.map((rule, idx) => (
        <Paper key={idx} className="p-4 my-4 shadow rounded-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextField
              label="Rule Name"
              value={rule.ruleName}
              onChange={(e) => handleChange(idx, "ruleName", e.target.value)}
              fullWidth
              required
              error={submitted && !rule.ruleName}
              helperText={!rule.ruleName ? "Rule name is required" : ""}
            />
            {/* <TextField
              label="Table Name"
              value={rule.tableName}
              onChange={(e) => handleChange(idx, "tableName", e.target.value)}
              fullWidth
            /> */}
            <TextField
              label="Table Name"
              select
              value={rule.tableName}
              onChange={(e) => handleChange(idx, "tableName", e.target.value)}
              fullWidth
              required
              error={submitted && !rule.tableName}
              helperText={!rule.tableName ? "Table name is required" : ""}
            >
              {tableList.map((table) => (
                <MenuItem key={table} value={table}>
                  {table}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Column Name"
              select
              value={rule.columnName}
              onChange={(e) => handleChange(idx, "columnName", e.target.value)}
              fullWidth
              required
              error={submitted && !rule.columnName}
              helperText={!rule.columnName ? "Column name is required" : ""}
            >
              {columnList.map((col) => (
                <MenuItem key={col} value={col}>
                  {col}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Rule Type"
              select
              value={rule.ruleType}
              onChange={(e) => handleChange(idx, "ruleType", e.target.value)}
              fullWidth
              required
              error={submitted && !rule.ruleType}
              helperText={!rule.ruleType ? "Rule type is required" : ""}
            >
              {ruleTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Condition / Pattern"
              value={rule.ruleCondition}
              onChange={(e) => handleChange(idx, "ruleCondition", e.target.value)}
              fullWidth
              required
              error={submitted && !rule.ruleCondition}
              helperText={!rule.ruleCondition ? "Rule condition / pattern is required" : ""}
            />

            <TextField
              label="Severity"
              select
              value={rule.severity}
              onChange={(e) => handleChange(idx, "severity", e.target.value)}
              fullWidth
            >
              {severities.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Message"
              value={rule.message}
              onChange={(e) => handleChange(idx, "message", e.target.value)}
              fullWidth
            />
          </div>

          <div className="mt-4 text-right">
            <Button
              color="error"
              onClick={() => handleDeleteRule(idx)}
              startIcon={<Trash size={16} />}
            >
              Delete
            </Button>
          </div>
        </Paper>
      ))}

      <div className="flex justify-between items-center mt-6">
        <Button variant="outlined" onClick={handleAddRule} startIcon={<Plus size={18} />}>
          Add Rule
        </Button>
        <Button variant="contained" color="primary" onClick={handleSave}>
          Save All Rules
        </Button>
      </div>
    </div>
  );
}


