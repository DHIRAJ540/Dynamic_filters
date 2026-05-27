import { Box, Chip, Typography } from '@mui/material';
import { Star } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Employee } from '../../types/employee';

export interface Column {
  id: string;
  label: string;
  sortable?: boolean;
  minWidth?: number;
  align?: 'left' | 'right' | 'center';
  getValue: (row: Employee) => string | number | boolean;
  render: (row: Employee) => ReactNode;
}

const DEPT_COLORS: Record<
  string,
  'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default'
> = {
  Engineering: 'primary',
  Marketing: 'secondary',
  Sales: 'success',
  HR: 'warning',
  Finance: 'info',
  Design: 'error',
  Product: 'secondary',
  Operations: 'default',
};

export const columns: Column[] = [
  {
    id: 'name',
    label: 'Employee',
    sortable: true,
    minWidth: 200,
    getValue: (r) => r.name,
    render: (r) => (
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
          {r.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {r.email}
        </Typography>
      </Box>
    ),
  },
  {
    id: 'department',
    label: 'Department',
    sortable: true,
    minWidth: 130,
    getValue: (r) => r.department,
    render: (r) => (
      <Chip
        label={r.department}
        size="small"
        color={DEPT_COLORS[r.department] ?? 'default'}
        variant="outlined"
        sx={{ fontWeight: 500, fontSize: 12 }}
      />
    ),
  },
  {
    id: 'role',
    label: 'Role',
    sortable: true,
    minWidth: 170,
    getValue: (r) => r.role,
    render: (r) => <Typography variant="body2">{r.role}</Typography>,
  },
  {
    id: 'salary',
    label: 'Salary',
    sortable: true,
    minWidth: 110,
    align: 'right',
    getValue: (r) => r.salary,
    render: (r) => (
      <Typography variant="body2" color="success.dark" sx={{ fontWeight: 600 }}>
        ${r.salary.toLocaleString()}
      </Typography>
    ),
  },
  {
    id: 'joinDate',
    label: 'Join Date',
    sortable: true,
    minWidth: 115,
    getValue: (r) => r.joinDate,
    render: (r) => (
      <Typography variant="body2">
        {new Date(r.joinDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
      </Typography>
    ),
  },
  {
    id: 'isActive',
    label: 'Status',
    sortable: true,
    minWidth: 95,
    getValue: (r) => r.isActive,
    render: (r) => (
      <Chip
        label={r.isActive ? 'Active' : 'Inactive'}
        size="small"
        color={r.isActive ? 'success' : 'default'}
        sx={{ fontWeight: 500, fontSize: 12 }}
      />
    ),
  },
  {
    id: 'skills',
    label: 'Skills',
    sortable: false,
    minWidth: 220,
    getValue: (r) => r.skills.join(', '),
    render: (r) => (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.4 }}>
        {r.skills.slice(0, 3).map((s) => (
          <Chip
            key={s}
            label={s}
            size="small"
            variant="outlined"
            sx={{ height: 20, fontSize: 11 }}
          />
        ))}
        {r.skills.length > 3 && (
          <Chip
            label={`+${r.skills.length - 3} more`}
            size="small"
            sx={{ height: 20, fontSize: 11, bgcolor: 'action.hover' }}
          />
        )}
      </Box>
    ),
  },
  {
    id: 'address.city',
    label: 'Location',
    sortable: true,
    minWidth: 130,
    getValue: (r) => r.address.city,
    render: (r) => (
      <Typography variant="body2">
        {r.address.city}, {r.address.state}
      </Typography>
    ),
  },
  {
    id: 'projects',
    label: 'Projects',
    sortable: true,
    minWidth: 90,
    align: 'center',
    getValue: (r) => r.projects,
    render: (r) => (
      <Typography variant="body2" sx={{ textAlign: 'center', fontWeight: 500 }}>
        {r.projects}
      </Typography>
    ),
  },
  {
    id: 'performanceRating',
    label: 'Rating',
    sortable: true,
    minWidth: 95,
    align: 'center',
    getValue: (r) => r.performanceRating,
    render: (r) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'center' }}>
        <Star size={13} color="#f59e0b" fill="#f59e0b" />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {r.performanceRating.toFixed(1)}
        </Typography>
      </Box>
    ),
  },
];
