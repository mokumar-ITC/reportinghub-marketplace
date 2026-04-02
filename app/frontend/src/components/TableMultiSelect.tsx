// components/TableMultiSelect.tsx
import React from "react";
import {
    Checkbox,
    FormControl,
    InputLabel,
    ListItemText,
    MenuItem,
    OutlinedInput,
    Select,
    type SelectChangeEvent,
} from "@mui/material";

interface TableMultiSelectProps {
    label?: string;
    tables: string[];
    selected: string[];
    onChange: (selected: string[]) => void;
}

// const ITEM_HEIGHT = 48;
// const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight:300,
            width: 250,
        },
    },
};

const TableMultiSelect: React.FC<TableMultiSelectProps> = ({
    label = "Source Table",
    tables,
    selected,
    onChange,
}) => {
    const handleChange = (event: SelectChangeEvent<typeof selected>) => {
        const {
            target: { value },
        } = event;
        onChange(typeof value === "string" ? value.split(",") : value);
    };

    return (
        <div>
            <FormControl fullWidth variant="outlined">
            <InputLabel id="multi-select-label">{label}</InputLabel>
            <Select
                labelId="multi-select-label"
                id="multi-select"
                style={{ color: "#1f2937" }} // Tailwind gray-800
                multiple
                label={label}
                value={selected}
                onChange={handleChange}
                input={<OutlinedInput label={label} />}
                renderValue={(selected) => selected.join(", ")}
                MenuProps={MenuProps}
            >
                {tables.map((name) => (
                    <MenuItem key={name} value={name}>
                        <Checkbox checked={selected.includes(name)} />
                        <ListItemText primary={name} />
                    </MenuItem>
                ))}
            </Select>
            </FormControl>
        </div>
    );
};

export default TableMultiSelect;
