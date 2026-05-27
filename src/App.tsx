import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ThemeProvider,
  CssBaseline,
  Box,
  Container,
  Paper,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  Tooltip,
  Divider,
  AppBar,
  Toolbar,
  Chip,
} from '@mui/material';
import { ChevronDown, Users, Download, FileJson } from 'lucide-react';
import theme from './theme';
import FilterBuilder from './components/FilterBuilder';
import DataTable from './components/DataTable';
import { api } from './utils/api';
import { applyFilters, countActiveFilters } from './utils/filterEngine';
import { employeeFilterConfig } from './config/filterConfig';
import type { FilterCondition } from './types/filter';
import type { Employee } from './types/employee';

const STORAGE_KEY = 'df-filter-conditions-v1';

function loadSavedConditions(): FilterCondition[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FilterCondition[]) : [];
  } catch {
    return [];
  }
}

function exportCSV(data: Employee[]) {
  const headers = [
    'ID', 'Name', 'Email', 'Department', 'Role', 'Salary',
    'Join Date', 'Status', 'Skills', 'City', 'State', 'Projects',
    'Last Review', 'Performance Rating',
  ];
  const rows = data.map((e) => [
    e.id, e.name, e.email, e.department, e.role, e.salary,
    e.joinDate, e.isActive ? 'Active' : 'Inactive',
    e.skills.join('; '), e.address.city, e.address.state,
    e.projects, e.lastReview, e.performanceRating,
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map(String).map((v) => `"${v.replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'employees.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function exportJSON(data: Employee[]) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'employees.json';
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [conditions, setConditions] = useState<FilterCondition[]>(loadSavedConditions);
  const [filterOpen, setFilterOpen] = useState(true);

  useEffect(() => {
    api.getEmployees().then((data) => {
      setAllEmployees(data);
      setLoading(false);
    });
  }, []);

  const handleConditionsChange = useCallback((next: FilterCondition[]) => {
    setConditions(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }, []);

  const filteredEmployees = useMemo(
    () => applyFilters(allEmployees, conditions, employeeFilterConfig),
    [allEmployees, conditions],
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(conditions, employeeFilterConfig),
    [conditions],
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* App bar */}
        <AppBar
          position="static"
          elevation={0}
          sx={{ bgcolor: 'white', borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Toolbar sx={{ gap: 1.5 }}>
            <Box
              sx={{
                p: 0.75,
                bgcolor: 'primary.main',
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Users size={20} color="#fff" />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h6"
                color="text.primary"
                sx={{ fontWeight: 700, lineHeight: 1.2 }}
              >
                Employee Directory
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Dynamic filter system — {allEmployees.length} records
              </Typography>
            </Box>
            <Tooltip title="Export filtered data as CSV">
              <Button
                size="small"
                variant="outlined"
                startIcon={<Download size={14} />}
                onClick={() => exportCSV(filteredEmployees)}
                disabled={filteredEmployees.length === 0}
                sx={{ mr: 1 }}
              >
                CSV
              </Button>
            </Tooltip>
            <Tooltip title="Export filtered data as JSON">
              <Button
                size="small"
                variant="outlined"
                startIcon={<FileJson size={14} />}
                onClick={() => exportJSON(filteredEmployees)}
                disabled={filteredEmployees.length === 0}
              >
                JSON
              </Button>
            </Tooltip>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ py: 3 }}>
          {/* Filter panel */}
          <Accordion
            expanded={filterOpen}
            onChange={(_, v) => setFilterOpen(v)}
            sx={{ mb: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: '12px !important' }}
          >
            <AccordionSummary
              expandIcon={<ChevronDown size={18} />}
              sx={{
                '& .MuiAccordionSummary-content': { alignItems: 'center', gap: 1 },
                minHeight: 52,
              }}
            >
              <Typography sx={{ fontWeight: 600, fontSize: 15 }}>Filters</Typography>
              {activeFilterCount > 0 && (
                <Chip
                  label={`${activeFilterCount} active`}
                  size="small"
                  color="primary"
                  sx={{ height: 22, fontSize: 12 }}
                />
              )}
            </AccordionSummary>
            <Divider />
            <AccordionDetails sx={{ pt: 2.5, pb: 2.5 }}>
              <FilterBuilder
                fields={employeeFilterConfig}
                conditions={conditions}
                activeCount={activeFilterCount}
                onChange={handleConditionsChange}
              />
            </AccordionDetails>
          </Accordion>

          {/* Table */}
          <Paper
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <DataTable
              data={filteredEmployees}
              totalCount={allEmployees.length}
              loading={loading}
            />
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
