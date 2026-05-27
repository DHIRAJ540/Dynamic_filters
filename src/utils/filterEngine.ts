import type { FilterCondition, FilterFieldDef } from '../types/filter';

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined || value === '') return true;
  if (Array.isArray(value)) {
    if (value.length === 0) return true;
    if (value.every((v) => v === '' || v === null || v === undefined)) return true;
  }
  return false;
}

function evaluateText(value: unknown, operator: string, filter: string): boolean {
  if (!filter) return true;
  const str = String(value ?? '').toLowerCase();
  const f = filter.toLowerCase();
  switch (operator) {
    case 'equals': return str === f;
    case 'contains': return str.includes(f);
    case 'startsWith': return str.startsWith(f);
    case 'endsWith': return str.endsWith(f);
    case 'notContains': return !str.includes(f);
    default: return true;
  }
}

function evaluateNumber(value: unknown, operator: string, filter: string | number): boolean {
  if (filter === '' || filter === null || filter === undefined) return true;
  const num = Number(value);
  const f = Number(filter);
  if (isNaN(num) || isNaN(f)) return false;
  switch (operator) {
    case 'equals': return num === f;
    case 'gt': return num > f;
    case 'lt': return num < f;
    case 'gte': return num >= f;
    case 'lte': return num <= f;
    default: return true;
  }
}

function evaluateDate(value: unknown, operator: string, filter: [string, string]): boolean {
  const [start, end] = filter;
  if (!start && !end) return true;
  const date = new Date(String(value));
  if (isNaN(date.getTime())) return false;
  if (operator === 'between') {
    const afterStart = start ? date >= new Date(start) : true;
    const beforeEnd = end ? date <= new Date(`${end}T23:59:59`) : true;
    return afterStart && beforeEnd;
  }
  return true;
}

function evaluateAmount(
  value: unknown,
  operator: string,
  filter: [string | number, string | number],
): boolean {
  const [min, max] = filter;
  const hasMin = min !== '' && min !== null && min !== undefined;
  const hasMax = max !== '' && max !== null && max !== undefined;
  if (!hasMin && !hasMax) return true;
  const amount = Number(value);
  if (isNaN(amount)) return false;
  if (operator === 'between') {
    const aboveMin = hasMin ? amount >= Number(min) : true;
    const belowMax = hasMax ? amount <= Number(max) : true;
    return aboveMin && belowMax;
  }
  return true;
}

function evaluateSelect(value: unknown, operator: string, filter: unknown): boolean {
  if (filter === '' || filter === null || filter === undefined) return true;
  switch (operator) {
    case 'is': return String(value) === String(filter);
    case 'isNot': return String(value) !== String(filter);
    default: return true;
  }
}

function evaluateMultiSelect(value: unknown, operator: string, filter: string[]): boolean {
  if (!filter || filter.length === 0) return true;
  const arr = Array.isArray(value) ? value.map(String) : [String(value)];
  switch (operator) {
    case 'in': return filter.some((f) => arr.includes(String(f)));
    case 'notIn': return !filter.some((f) => arr.includes(String(f)));
    default: return true;
  }
}

function evaluateBoolean(value: unknown, operator: string, filter: boolean): boolean {
  if (operator === 'is') return Boolean(value) === filter;
  return true;
}

function matchesCondition(
  recordValue: unknown,
  condition: FilterCondition,
  fieldDef: FilterFieldDef,
): boolean {
  const { operator, value } = condition;
  switch (fieldDef.type) {
    case 'text':
      return evaluateText(recordValue, operator, value as string);
    case 'number':
      return evaluateNumber(recordValue, operator, value as string | number);
    case 'date':
      return evaluateDate(recordValue, operator, value as [string, string]);
    case 'amount':
      return evaluateAmount(recordValue, operator, value as [string | number, string | number]);
    case 'select':
      return evaluateSelect(recordValue, operator, value);
    case 'multiselect':
      return evaluateMultiSelect(recordValue, operator, value as string[]);
    case 'boolean':
      return evaluateBoolean(recordValue, operator, value as boolean);
    default:
      return true;
  }
}

export function applyFilters<T extends object>(
  data: T[],
  conditions: FilterCondition[],
  fieldDefs: FilterFieldDef[],
): T[] {
  const active = conditions.filter((c) => {
    if (c.fieldKey === '') return false;
    const fieldDef = fieldDefs.find((f) => f.key === c.fieldKey);
    if (!fieldDef) return false;
    // boolean filters are always active once added
    if (fieldDef.type === 'boolean') return true;
    return !isEmptyValue(c.value);
  });

  if (active.length === 0) return data;

  // Group by field — OR within same field, AND across fields
  const groups = new Map<string, FilterCondition[]>();
  for (const c of active) {
    const list = groups.get(c.fieldKey) ?? [];
    list.push(c);
    groups.set(c.fieldKey, list);
  }

  return data.filter((record) => {
    for (const [fieldKey, fieldConditions] of groups) {
      const fieldDef = fieldDefs.find((f) => f.key === fieldKey);
      if (!fieldDef) continue;
      const recordValue = getNestedValue(record as unknown as Record<string, unknown>, fieldKey);
      const fieldMatch = fieldConditions.some((cond) =>
        matchesCondition(recordValue, cond, fieldDef),
      );
      if (!fieldMatch) return false;
    }
    return true;
  });
}

export function countActiveFilters(
  conditions: FilterCondition[],
  fieldDefs: FilterFieldDef[],
): number {
  return conditions.filter((c) => {
    if (c.fieldKey === '') return false;
    const fieldDef = fieldDefs.find((f) => f.key === c.fieldKey);
    if (!fieldDef) return false;
    if (fieldDef.type === 'boolean') return true;
    return !isEmptyValue(c.value);
  }).length;
}
