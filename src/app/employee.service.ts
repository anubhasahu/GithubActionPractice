import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Employee } from './employee.model';

const INITIAL_EMPLOYEES: Employee[] = [
  { id: 1, name: 'Aarav Sharma', email: 'aarav.sharma@example.com', department: 'Engineering', title: 'Frontend Developer' },
  { id: 2, name: 'Meera Patel', email: 'meera.patel@example.com', department: 'Human Resources', title: 'HR Specialist' },
  { id: 3, name: 'Rohan Verma', email: 'rohan.verma@example.com', department: 'Finance', title: 'Financial Analyst' },
  { id: 4, name: 'Priya Nair', email: 'priya.nair@example.com', department: 'Engineering', title: 'QA Engineer' }
];

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly storageKey = 'employee-management-employees';
  private readonly employeesSubject = new BehaviorSubject<Employee[]>(this.loadEmployees());

  getEmployees(): Observable<Employee[]> {
    return this.employeesSubject.asObservable();
  }

  addEmployee(employee: Omit<Employee, 'id'>): void {
    const nextId = Math.max(0, ...this.employeesSubject.value.map(item => item.id)) + 1;
    this.update([...this.employeesSubject.value, { ...employee, id: nextId }]);
  }

  updateEmployee(employee: Employee): void {
    this.update(this.employeesSubject.value.map(item => item.id === employee.id ? employee : item));
  }

  deleteEmployee(id: number): void {
    this.update(this.employeesSubject.value.filter(item => item.id !== id));
  }

  private update(employees: Employee[]): void {
    this.employeesSubject.next(employees);
    localStorage.setItem(this.storageKey, JSON.stringify(employees));
  }

  private loadEmployees(): Employee[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) as Employee[] : INITIAL_EMPLOYEES;
    } catch {
      return INITIAL_EMPLOYEES;
    }
  }
}
