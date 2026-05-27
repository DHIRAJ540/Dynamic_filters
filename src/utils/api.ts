import { employees } from '../data/employees';
import type { Employee } from '../types/employee';

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const api = {
  async getEmployees(): Promise<Employee[]> {
    await delay(300);
    return [...employees];
  },
};
