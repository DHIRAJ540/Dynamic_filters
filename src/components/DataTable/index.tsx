import { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Box,
  Typography,
  CircularProgress,
} from '@mui/material';
import { Inbox } from 'lucide-react';
import type { Employee } from '../../types/employee';
import { columns } from './columns';

interface Props {
  data: Employee[];
  totalCount: number;
  loading?: boolean;
}

type SortDir = 'asc' | 'desc';

interface SortConfig {
  key: string;
  direction: SortDir;
}

function getNestedValue(obj: Employee, path: string): string | number | boolean {
  return path.split('.').reduce<unknown>((acc, k) => {
    if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[k];
    return '';
  }, obj) as string | number | boolean;
}

export default function DataTable({ data, totalCount, loading }: Props) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'name', direction: 'asc' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleSort = (key: string) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    );
    setPage(0);
  };

  const sorted = useMemo(() => {
    return [...data].sort((a, b) => {
      const aVal = getNestedValue(a, sortConfig.key);
      const bVal = getNestedValue(b, sortConfig.key);
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortConfig.direction === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  const paginated = useMemo(
    () => sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [sorted, page, rowsPerPage],
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Count bar */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Showing{' '}
          <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {data.length}
          </Box>{' '}
          of{' '}
          <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {totalCount}
          </Box>{' '}
          employees
          {data.length !== totalCount && (
            <Box
              component="span"
              sx={{
                ml: 1,
                px: 1,
                py: 0.25,
                bgcolor: 'primary.100',
                color: 'primary.main',
                borderRadius: 1,
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {totalCount - data.length} filtered out
            </Box>
          )}
        </Typography>
      </Box>

      <TableContainer sx={{ maxHeight: 520 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.id}
                  align={col.align ?? 'left'}
                  style={{ minWidth: col.minWidth }}
                  sx={{
                    fontWeight: 700,
                    fontSize: 13,
                    bgcolor: 'background.paper',
                    borderBottom: '2px solid',
                    borderColor: 'divider',
                    py: 1.5,
                  }}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortConfig.key === col.id}
                      direction={sortConfig.key === col.id ? sortConfig.direction : 'asc'}
                      onClick={() => handleSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  <Box
                    sx={{
                      py: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      color: 'text.disabled',
                    }}
                  >
                    <Inbox size={40} strokeWidth={1} style={{ marginBottom: 12 }} />
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      No results found
                    </Typography>
                    <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>
                      Try adjusting or removing filters
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    '&:last-child td': { border: 0 },
                    opacity: row.isActive ? 1 : 0.7,
                  }}
                >
                  {columns.map((col) => (
                    <TableCell
                      key={col.id}
                      align={col.align ?? 'left'}
                      sx={{ py: 1.25, fontSize: 13 }}
                    >
                      {col.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        count={data.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[10, 25, 50]}
        sx={{
          borderTop: '1px solid',
          borderColor: 'divider',
          '.MuiTablePagination-toolbar': { minHeight: 48 },
        }}
      />
    </Box>
  );
}
