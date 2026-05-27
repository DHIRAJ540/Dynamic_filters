import type { FieldType, FilterOperator, FilterValue, OperatorDef } from '../types/filter';

export const OPERATORS: Record<FieldType, OperatorDef[]> = {
  text: [
    { value: 'contains', label: 'Contains' },
    { value: 'equals', label: 'Equals' },
    { value: 'startsWith', label: 'Starts With' },
    { value: 'endsWith', label: 'Ends With' },
    { value: 'notContains', label: 'Does Not Contain' },
  ],
  number: [
    { value: 'equals', label: 'Equals' },
    { value: 'gt', label: 'Greater Than' },
    { value: 'lt', label: 'Less Than' },
    { value: 'gte', label: '≥ Greater or Equal' },
    { value: 'lte', label: '≤ Less or Equal' },
  ],
  date: [
    { value: 'between', label: 'Between' },
  ],
  amount: [
    { value: 'between', label: 'Between' },
  ],
  select: [
    { value: 'is', label: 'Is' },
    { value: 'isNot', label: 'Is Not' },
  ],
  multiselect: [
    { value: 'in', label: 'Includes Any Of' },
    { value: 'notIn', label: 'Excludes All Of' },
  ],
  boolean: [
    { value: 'is', label: 'Is' },
  ],
};

export function getDefaultOperator(type: FieldType): FilterOperator {
  return OPERATORS[type][0].value;
}

export function getDefaultValue(type: FieldType): FilterValue {
  switch (type) {
    case 'text': return '';
    case 'number': return '';
    case 'date': return ['', ''];
    case 'amount': return ['', ''];
    case 'select': return '';
    case 'multiselect': return [];
    case 'boolean': return true;
  }
}
