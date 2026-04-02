import React from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,

  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Card,
  CardContent,
  Stack,
} from "@mui/material";
import Grid from '@mui/material/Grid';
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

// Extended rule data to include Match rule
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
type RuleSet = {
  rule: Rule;
  conditions: Condition[];
  actions: Action[];
};

interface RuleCardProps {
  ruleSet: RuleSet;
}
// type FormData = {
//     rule: Rule;
//     conditions: Condition[];
//     actions: Action[];

// };
// const ruleData = [
//   {
//     rule: {
//       ruleName: "Age Validation",
//       ruleType: "Validation",
//       ruleCategory: "Data Quality",
//       severity: "Error",
//       priority: 1,
//       isActive: true,
//       executionScope: "Batch",
//       executionOrder: 1,
//       triggerEvent: "OnCreate",
//       createdBy: "admin",
//     },
//     conditions: [
//       {
//         entityName: "Customer",
//         attributeName: "Age",
//         dataType: "int",
//         operator: ">=",
//         comparisonValue: "18",
//         valueType: "Static",
//         conditionGroup: "Group1",
//         sequence: "1",
//       },
//     ],
//     actions: [
//       {
//         actionType: "Reject",
//         errorMessage: "Customer must be 18 or older.",
//       },
//     ],
//   },
//   {
//     rule: {
//       ruleName: "Customer Email Match",
//       ruleType: "Match",
//       ruleCategory: "Data Matching",
//       severity: "Error",
//       priority: 8,
//       isActive: true,
//       executionScope: "Batch",
//       executionOrder: 8,
//       triggerEvent: "OnCreate",
//       createdBy: "admin",
//     },
//     conditions: [
//       {
//         entityName: "Customer",
//         attributeName: "Email",
//         dataType: "string",
//         operator: "EXACT MATCH",
//         comparisonValue: "Email",
//         valueType: "Field",
//         conditionGroup: "Group1",
//         sequence: "1",
//       },
//     ],
//     actions: [
//       {
//         actionType: "Flag",
//         errorMessage: "Potential duplicate email found.",
//       },
//     ],
//   },
// ];

// const RuleCard = ({ ruleSet = {} }) => {
//   const { rule = {}, conditions = [], actions = [] } = ruleSet;
const RuleCard: React.FC<RuleCardProps> = ({ ruleSet }) => {
  const { rule, conditions, actions } = ruleSet;

  if (!rule.ruleName) return null; // or display a fallback UI

  return (
    <Accordion>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box>
          <Typography variant="h6">{rule.ruleName}</Typography>
          <Stack direction="row" spacing={1} mt={1}>
            <Chip
              label={rule.ruleType}
              color={
                rule.ruleType === "Match"
                  ? "secondary"
                  : rule.ruleType === "Validation"
                    ? "primary"
                    : "default"
              }
            />
            <Chip label={rule.severity} color={rule.severity === "Error" ? "error" : "warning"} />
            <Chip label={rule.executionScope} variant="outlined" />
            <Chip label={rule.triggerEvent} variant="outlined" />
            <Chip label={`Priority ${rule.priority}`} />
            <Chip label={rule.isActive ? "Active" : "Inactive"} color={rule.isActive ? "success" : "default"} />
          </Stack>
        </Box>
      </AccordionSummary>

      <AccordionDetails>
        <Grid container spacing={2}>
          {/* Rule Meta Info */}
          {/* <Grid item xs={12} md={6}> */}
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Rule Details
              </Typography>
              <Typography><strong>Category:</strong> {rule.ruleCategory}</Typography>
              <Typography><strong>Execution Order:</strong> {rule.executionOrder}</Typography>
              <Typography><strong>Created By:</strong> {rule.createdBy}</Typography>
            </CardContent>
          </Card>
          {/* </Grid> */}

          {/* Match Rule Note */}
          {rule.ruleType === "Match" && (
            // <Grid item xs={12}>
            <Typography variant="subtitle2" color="secondary">
              Match Rule: This rule checks for potential duplicates using specified fields.
            </Typography>
            // </Grid>
          )}

          {/* Conditions */}
          {/* <Grid item xs={12}> */}
          <Typography variant="subtitle1" gutterBottom>Conditions</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Entity</TableCell>
                <TableCell>Attribute</TableCell>
                <TableCell>Data Type</TableCell>
                <TableCell>Operator</TableCell>
                <TableCell>Comparison Value</TableCell>
                <TableCell>Value Type</TableCell>
                <TableCell>Group</TableCell>
                <TableCell>Sequence</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {conditions.map((cond: { entityName: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; attributeName: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; dataType: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; operator: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; comparisonValue: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; valueType: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; conditionGroup: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; sequence: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; }, i: React.Key | null | undefined) => (
                <TableRow key={i}>
                  <TableCell>{cond.entityName}</TableCell>
                  <TableCell>{cond.attributeName}</TableCell>
                  <TableCell>{cond.dataType}</TableCell>
                  <TableCell>{cond.operator}</TableCell>
                  <TableCell>{cond.comparisonValue}</TableCell>
                  <TableCell>{cond.valueType}</TableCell>
                  <TableCell>{cond.conditionGroup}</TableCell>
                  <TableCell>{cond.sequence}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {/* </Grid> */}

          {/* Actions */}
          {/* <Grid item xs={12}> */}
          <Typography variant="subtitle1" gutterBottom>Actions</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Action Type</TableCell>
                <TableCell>Target Field</TableCell>
                <TableCell>Action Value</TableCell>
                <TableCell>Error Message</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {actions.map((action: { actionType: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; targetField: any; actionValue: any; errorMessage: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; }, i: React.Key | null | undefined) => (
                <TableRow key={i}>
                  <TableCell>{action.actionType}</TableCell>
                  <TableCell>{action.targetField || "-"}</TableCell>
                  <TableCell>{action.actionValue || "-"}</TableCell>
                  <TableCell>{action.errorMessage}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {/* </Grid> */}
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
};

const GovernorRuleEngine = () => {
  return (
    <Box p={4}>
      {/* <Typography variant="h4" gutterBottom>Governor Rule Engine</Typography>
      {ruleData.map((ruleSet, index) => (
        <RuleCard key={index} ruleSet={ruleSet} />
      ))} */}
    </Box>
  );
};

export default GovernorRuleEngine; RuleCard;
