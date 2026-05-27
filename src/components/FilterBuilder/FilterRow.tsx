import {
  Box,
  FormControl,
  Select,
  MenuItem,
  IconButton,
  Paper,
  Tooltip,
} from '@mui/material';
import { Trash2 } from 'lucide-react';
import type { FilterCondition, FilterFieldDef } from '../../types/filter';
import { OPERATORS, getDefaultOperator, getDefaultValue } from '../../utils/operators';
import FilterValueInput from './FilterValueInput';

interface Props {
  condition: FilterCondition;
  fields: FilterFieldDef[];
  onChange: (condition: FilterCondition) => void;
  onRemove: () => void;
}

export default function FilterRow({ condition, fields, onChange, onRemove }: Props) {
  const currentField = fields.find((f) => f.key === condition.fieldKey) ?? fields[0];
  const operators = OPERATORS[currentField.type];

  const handleFieldChange = (fieldKey: string) => {
    const newField = fields.find((f) => f.key === fieldKey)!;
    onChange({
      ...condition,
      fieldKey,
      operator: getDefaultOperator(newField.type),
      value: getDefaultValue(newField.type),
    });
  };

  const handleOperatorChange = (operator: string) => {
    onChange({ ...condition, operator: operator as FilterCondition['operator'] });
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 1.5,
        flexWrap: 'wrap',
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'background.paper',
      }}
    >
      {/* Field selector */}
      <FormControl size="small" sx={{ minWidth: 170 }}>
        <Select
          value={condition.fieldKey}
          onChange={(e) => handleFieldChange(e.target.value)}
        >
          {fields.map((f) => (
            <MenuItem key={f.key} value={f.key}>
              {f.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Operator selector */}
      <FormControl size="small" sx={{ minWidth: 170 }}>
        <Select
          value={condition.operator}
          onChange={(e) => handleOperatorChange(e.target.value)}
        >
          {operators.map((op) => (
            <MenuItem key={op.value} value={op.value}>
              {op.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Value input */}
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <FilterValueInput
          fieldDef={currentField}
          operator={condition.operator}
          value={condition.value}
          onChange={(value) => onChange({ ...condition, value })}
        />
      </Box>

      {/* Remove button */}
      <Tooltip title="Remove filter">
        <IconButton
          size="small"
          onClick={onRemove}
          sx={{
            color: 'text.secondary',
            '&:hover': { color: 'error.main', bgcolor: 'error.50' },
          }}
        >
          <Trash2 size={16} />
        </IconButton>
      </Tooltip>
    </Paper>
  );
}
