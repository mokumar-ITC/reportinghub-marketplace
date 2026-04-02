import  { useState } from "react";
import {
    TextField,
    MenuItem,
    Button,
    Typography,
    Box,
    Paper
} from "@mui/material";

// import Grid from '@mui/material/Grid';
const ruleTypes = [
    "Validation", "Transformation", "Enrichment", "DuplicationCheck",
    "Standardization", "Derivation", "Lookup", "Completeness",
    "Uniqueness", "CrossField", "BusinessRule"
];

const severities = ["Error", "Warning", "Info"];
const executionScopes = ["Batch", "RealTime"];
const triggerEvents = ["OnCreate", "OnUpdate", "OnDelete"];
const operators = ["==", "!=", ">", "<", ">=", "<="];
// const valueTypes = ["Static", "Dynamic"];
const actionTypes = ["Reject", "Alert", "Correct"];

export default function AdvanceRole() {
    //   const [formData, setFormData] = useState({
    //     rule: {
    //       ruleName: "",
    //       ruleType: "",
    //       ruleCategory: "Data Quality",
    //       severity: "Error",
    //       priority: 1,
    //       isActive: true,
    //       executionScope: "Batch",
    //       executionOrder: 1,
    //       triggerEvent: "OnCreate",
    //       createdBy: "admin"
    //     },
    //     conditions: [{
    //       entityName: "",
    //       attributeName: "",
    //       dataType: "int",
    //       operator: ">=",
    //       comparisonValue: "",
    //       valueType: "Static",
    //       conditionGroup: "Group1",
    //       sequence: 1
    //     }],
    //     actions: [{
    //       actionType: "Reject",
    //       targetField: "",
    //       actionValue: "",
    //       errorMessage: ""
    //     }]
    //   });
    type Rule = {
        ruleName: string;
        ruleType: string;
        ruleCategory: string;
        severity: string;
        priority: number;
        isActive: boolean;
        executionScope: string;
        executionOrder: number;
        triggerEvent: string;
        createdBy: string;
    };

    type Condition = {
        entityName: string;
        attributeName: string;
        dataType: string;
        operator: string;
        comparisonValue: string;
        valueType: string;
        conditionGroup: string;
        sequence: string;
        [key: string]: string;
    };

    type Action = {
        actionType: string;
        targetField: string;
        actionValue: string;
        errorMessage: string;
        [key: string]: string;
    };

    type FormData = {
        rule: Rule;
        conditions: Condition[];
        actions: Action[];

    };


    //const [formData, setFormData] = useState<FormData>(/* initial value */);
    const initialFormData: FormData = {
        rule: {
            ruleName: "",
            ruleType: "",
            ruleCategory: "Data Quality",
            severity: "Error",
            priority: 1,
            isActive: true,
            executionScope: "Batch",
            executionOrder: 1,
            triggerEvent: "OnCreate",
            createdBy: "admin"
        },
        conditions: [
            {
                entityName: "",
                attributeName: "",
                dataType: "int",
                operator: ">=",
                comparisonValue: "",
                valueType: "Static",
                conditionGroup: "Group1",
                sequence: "1",

            }
        ],
        actions: [
            {
                actionType: "Reject",
                targetField: "",
                actionValue: "",
                errorMessage: ""
            }
        ]
    };

    const [formData, setFormData] = useState<FormData>(initialFormData);



    const handleRuleChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            rule: { ...prev.rule, [field]: value }
        }));
    };

    const handleConditionChange = (index: number, field: string, value: string) => {
        const updated = [...formData.conditions];
        updated[index][field] = value;
        setFormData(prev => ({ ...prev, conditions: updated }));
    };

    const handleActionChange = (index: number, field: string, value: string) => {
        const updated = [...formData.actions];
        updated[index][field] = value;
        setFormData(prev => ({ ...prev, actions: updated }));
    };

    const handleSubmit = (e: any) => {
        e.preventDefault();
        console.log("Submitted Rule:", formData);
        // Make API call here
    };

    return (
        <div className="p-4 max-w-7xl mx-auto">
        {/* <Paper sx={{ p: 4, maxWidth: 1000, mx: "auto", my: 4 }}> */}
            <Paper className="p-4 my-4 shadow rounded-xl">
            <Typography variant="h5" gutterBottom>Create Rule</Typography>

            <Box component="form" onSubmit={handleSubmit} noValidate>
                {/* <Grid container spacing={2}> */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <TextField
                        label="Rule Name"
                        fullWidth
                        required
                        value={formData.rule.ruleName}
                        onChange={(e) => handleRuleChange("ruleName", e.target.value)}
                    />

                    <TextField
                        label="Rule Type"
                        fullWidth
                        select
                        value={formData.rule.ruleType}
                        onChange={(e) => handleRuleChange("ruleType", e.target.value)}
                    >
                        {ruleTypes.map((type) => (
                            <MenuItem key={type} value={type}>{type}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        label="Severity"
                        fullWidth
                        select
                        value={formData.rule.severity}
                        onChange={(e) => handleRuleChange("severity", e.target.value)}
                    >
                        {severities.map((s) => (
                            <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        label="Execution Scope"
                        fullWidth
                        select
                        value={formData.rule.executionScope}
                        onChange={(e) => handleRuleChange("executionScope", e.target.value)}
                    >
                        {executionScopes.map((s) => (
                            <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        label="Trigger Event"
                        fullWidth
                        select
                        value={formData.rule.triggerEvent}
                        onChange={(e) => handleRuleChange("triggerEvent", e.target.value)}
                    >
                        {triggerEvents.map((t) => (
                            <MenuItem key={t} value={t}>{t}</MenuItem>
                        ))}
                    </TextField>
                </div>
                {/* </Grid> */}

                <Box mt={4}>
                    <Typography variant="h6">Condition</Typography>
                    {formData.conditions.map((cond, idx) => (
                        // <Grid container spacing={2} key={idx} mt={1}>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <TextField
                                label="Entity"
                                fullWidth
                                value={cond.entityName}
                                onChange={(e) => handleConditionChange(idx, "entityName", e.target.value)}
                            />

                            <TextField
                                label="Attribute"
                                fullWidth
                                value={cond.attributeName}
                                onChange={(e) => handleConditionChange(idx, "attributeName", e.target.value)}
                            />

                            <TextField
                                label="Operator"
                                fullWidth
                                select
                                value={cond.operator}
                                onChange={(e) => handleConditionChange(idx, "operator", e.target.value)}
                            >
                                {operators.map((op) => (
                                    <MenuItem key={op} value={op}>{op}</MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Value"
                                fullWidth
                                value={cond.comparisonValue}
                                onChange={(e) => handleConditionChange(idx, "comparisonValue", e.target.value)}
                            />
                        </div>
                        // </Grid>
                    ))}
                </Box>

                <Box mt={4}>
                    <Typography variant="h6">Action</Typography>
                    {formData.actions.map((act, idx) => (
                        // <Grid container spacing={2} key={idx} mt={1}>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <TextField
                                label="Action Type"
                                fullWidth
                                select
                                value={act.actionType}
                                onChange={(e) => handleActionChange(idx, "actionType", e.target.value)}
                            >
                                {actionTypes.map((a) => (
                                    <MenuItem key={a} value={a}>{a}</MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Error Message"
                                fullWidth
                                value={act.errorMessage}
                                onChange={(e) => handleActionChange(idx, "errorMessage", e.target.value)}
                            />
                        </div>
                        // </Grid>

                    ))}
                </Box>

                <Box mt={4} textAlign="right">
                    <Button variant="contained" type="submit">Submit Rule</Button>
                </Box>
            </Box>
        </Paper>
        </div>
    );
}
