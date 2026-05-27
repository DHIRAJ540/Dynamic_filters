export type FieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'amount'
  | 'select'
  | 'multiselect'
  | 'boolean';

export type FilterOperator =
  | 'equals'
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'notContains'
  | 'gt'
  | 'lt'
  | 'gte'
  | 'lte'
  | 'between'
  | 'is'
  | 'isNot'
  | 'in'
  | 'notIn';

export type FilterValue =
  | string
  | number
  | boolean
  | [string, string]
  | [number | string, number | string]
  | string[];

export interface SelectOption {
  label: string;
  value: string | number | boolean;
}

export interface FilterFieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: SelectOption[];
}

export interface FilterCondition {
  id: string;
  fieldKey: string;
  operator: FilterOperator;
  value: FilterValue;
}

export interface OperatorDef {
  value: FilterOperator;
  label: string;
}
