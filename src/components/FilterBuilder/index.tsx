import {
  Box,
  Button,
  Typography,
  Chip,
  Divider,
  Collapse,
} from '@mui/material';
import { Plus, Filter, X } from 'lucide-react';
import type { FilterCondition, FilterFieldDef } from '../../types/filter';
import { getDefaultOperator, getDefaultValue } from '../../utils/operators';
import FilterRow from './FilterRow';

interface Props {
  fields: FilterFieldDef[];
  conditions: FilterCondition[];
  activeCount: number;
  onChange: (conditions: FilterCondition[]) => void;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function FilterBuilder({ fields, conditions, activeCount, onChange }: Props) {
  const addFilter = () => {
    const field = fields[0];
    const newCondition: FilterCondition = {
      id: generateId(),
      fieldKey: field.key,
      operator: getDefaultOperator(field.type),
      value: getDefaultValue(field.type),
    };
    onChange([...conditions, newCondition]);
  };

  const updateCondition = (id: string, updated: FilterCondition) => {
    onChange(conditions.map((c) => (c.id === id ? updated : c)));
  };

  const removeCondition = (id: string) => {
    onChange(conditions.filter((c) => c.id !== id));
  };

  const clearAll = () => onChange([]);

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: conditions.length > 0 ? 2 : 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Filter size={18} color="#6366f1" />
          <Typography sx={{ fontWeight: 600 }} variant="subtitle1">
            Filters
          </Typography>
          {activeCount > 0 && (
            <Chip
              label={`${activeCount} active`}
              size="small"
              color="primary"
              sx={{ height: 22, fontSize: 12 }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {conditions.length > 0 && (
            <Button
              size="small"
              startIcon={<X size={14} />}
              onClick={clearAll}
              color="inherit"
              sx={{ color: 'text.secondary', textTransform: 'none' }}
            >
              Clear All
            </Button>
          )}
          <Button
            size="small"
            variant="outlined"
            startIcon={<Plus size={14} />}
            onClick={addFilter}
            sx={{ textTransform: 'none', borderRadius: 1.5 }}
          >
            Add Filter
          </Button>
        </Box>
      </Box>

      {/* Filter rows */}
      <Collapse in={conditions.length > 0}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {conditions.map((condition, index) => (
            <Box key={condition.id}>
              {index > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
                  <Divider sx={{ flex: 1 }} />
                  <Typography
                    variant="caption"
                    sx={{
                      px: 1,
                      py: 0.25,
                      bgcolor: 'primary.50',
                      color: 'primary.main',
                      borderRadius: 1,
                      fontWeight: 600,
                      fontSize: 11,
                      letterSpacing: 0.5,
                    }}
                  >
                    AND
                  </Typography>
                  <Divider sx={{ flex: 1 }} />
                </Box>
              )}
              <FilterRow
                condition={condition}
                fields={fields}
                onChange={(updated) => updateCondition(condition.id, updated)}
                onRemove={() => removeCondition(condition.id)}
              />
            </Box>
          ))}
        </Box>
      </Collapse>

      {conditions.length === 0 && (
        <Box
          sx={{
            py: 3,
            textAlign: 'center',
            color: 'text.disabled',
            border: '1px dashed',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <Filter size={28} style={{ marginBottom: 8, opacity: 0.4 }} />
          <Typography variant="body2" color="text.disabled">
            No filters applied — showing all records
          </Typography>
          <Button
            size="small"
            startIcon={<Plus size={14} />}
            onClick={addFilter}
            sx={{ mt: 1.5, textTransform: 'none' }}
          >
            Add your first filter
          </Button>
        </Box>
      )}
    </Box>
  );
}
