import { useState, useEffect } from 'react';
import {
  TextField,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  Box,
  ToggleButtonGroup,
  ToggleButton,
  FormControl,
  InputAdornment,
  Typography,
  OutlinedInput,
  Chip,
} from '@mui/material';
import type { FilterFieldDef, FilterValue } from '../../types/filter';
import { useDebounce } from '../../hooks/useDebounce';

interface Props {
  fieldDef: FilterFieldDef;
  operator: string;
  value: FilterValue;
  onChange: (value: FilterValue) => void;
}

function TextInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [local, setLocal] = useState(value);
  const debounced = useDebounce(local, 300);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(() => {
    if (debounced !== value) onChange(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <TextField
      size="small"
      placeholder="Enter value…"
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      sx={{ minWidth: 200 }}
    />
  );
}

export default function FilterValueInput({ fieldDef, operator, value, onChange }: Props) {
  const { type, options } = fieldDef;

  if (type === 'text') {
    return <TextInput value={value as string} onChange={(v) => onChange(v)} />;
  }

  if (type === 'number') {
    return (
      <TextField
        size="small"
        type="number"
        placeholder="Enter number…"
        value={value as string | number}
        onChange={(e) => onChange(e.target.value)}
        sx={{ minWidth: 160 }}
        slotProps={{ htmlInput: { step: 'any' } }}
      />
    );
  }

  if (type === 'date') {
    const range = (Array.isArray(value) ? value : ['', '']) as [string, string];
    return (
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          <Typography sx={{ fontSize: 11, color: 'text.secondary', fontWeight: 500, ml: 0.25 }}>
            From
          </Typography>
          <TextField
            size="small"
            type="date"
            value={range[0]}
            onChange={(e) => onChange([e.target.value, range[1]])}
            sx={{ width: 155 }}
          />
        </Box>
        <Typography sx={{ color: 'text.secondary', fontSize: 13, mt: 2 }}>—</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          <Typography sx={{ fontSize: 11, color: 'text.secondary', fontWeight: 500, ml: 0.25 }}>
            To
          </Typography>
          <TextField
            size="small"
            type="date"
            value={range[1]}
            onChange={(e) => onChange([range[0], e.target.value])}
            sx={{ width: 155 }}
          />
        </Box>
      </Box>
    );
  }

  if (type === 'amount') {
    const range = (Array.isArray(value) ? value : ['', '']) as [string | number, string | number];
    if (operator === 'between') {
      return (
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <TextField
            size="small"
            type="number"
            placeholder="Min"
            value={range[0]}
            onChange={(e) => onChange([e.target.value, range[1]])}
            slotProps={{
              input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
            }}
            sx={{ width: 145 }}
          />
          <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>—</Typography>
          <TextField
            size="small"
            type="number"
            placeholder="Max"
            value={range[1]}
            onChange={(e) => onChange([range[0], e.target.value])}
            slotProps={{
              input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
            }}
            sx={{ width: 145 }}
          />
        </Box>
      );
    }
    return (
      <TextField
        size="small"
        type="number"
        placeholder="Amount"
        value={value as string | number}
        onChange={(e) => onChange(e.target.value)}
        slotProps={{
          input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
        }}
        sx={{ minWidth: 160 }}
      />
    );
  }

  if (type === 'select') {
    return (
      <FormControl size="small" sx={{ minWidth: 200 }}>
        <Select
          value={String(value ?? '')}
          onChange={(e) => onChange(e.target.value)}
          displayEmpty
        >
          <MenuItem value="" disabled>
            <em>Select…</em>
          </MenuItem>
          {options?.map((opt) => (
            <MenuItem key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  if (type === 'multiselect') {
    const selected = Array.isArray(value) ? (value as string[]) : [];
    return (
      <FormControl size="small" sx={{ minWidth: 220, maxWidth: 340 }}>
        <Select
          multiple
          value={selected}
          onChange={(e) => onChange(e.target.value as string[])}
          input={<OutlinedInput />}
          renderValue={(sel) => (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {(sel as string[]).slice(0, 3).map((v) => (
                <Chip key={v} label={v} size="small" sx={{ height: 20, fontSize: 11 }} />
              ))}
              {(sel as string[]).length > 3 && (
                <Chip
                  label={`+${(sel as string[]).length - 3}`}
                  size="small"
                  sx={{ height: 20, fontSize: 11 }}
                />
              )}
            </Box>
          )}
          displayEmpty
        >
          {options?.map((opt) => (
            <MenuItem key={String(opt.value)} value={String(opt.value)}>
              <Checkbox checked={selected.includes(String(opt.value))} size="small" />
              <ListItemText primary={opt.label} />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  if (type === 'boolean') {
    return (
      <ToggleButtonGroup
        exclusive
        size="small"
        value={String(value)}
        onChange={(_, v) => {
          if (v !== null) onChange(v === 'true');
        }}
        sx={{ height: 40 }}
      >
        <ToggleButton value="true" sx={{ px: 3, textTransform: 'none' }}>
          Active
        </ToggleButton>
        <ToggleButton value="false" sx={{ px: 3, textTransform: 'none' }}>
          Inactive
        </ToggleButton>
      </ToggleButtonGroup>
    );
  }

  return null;
}
