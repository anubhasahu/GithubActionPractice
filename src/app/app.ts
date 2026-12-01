import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Employee } from './employee.model';
import { EmployeeService } from './employee.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly employeeService = inject(EmployeeService);
  private readonly formBuilder = inject(FormBuilder);
  private employeeSubscription?: Subscription;

  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  searchTerm = '';
  formOpen = false;
  editingEmployee: Employee | null = null;

  readonly employeeForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    title: ['', Validators.required],
    department: ['', Validators.required]
  });

  get departmentCount(): number {
    return new Set(this.employees.map(employee => employee.department)).size;
  }

  ngOnInit(): void {
    this.employeeSubscription = this.employeeService.getEmployees().subscribe(employees => {
      this.employees = employees;
      this.applySearch();
    });
  }

  ngOnDestroy(): void {
    this.employeeSubscription?.unsubscribe();
  }

  onSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.applySearch();
  }

  initials(name: string): string {
    return name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase();
  }

  openAddForm(): void {
    this.editingEmployee = null;
    this.employeeForm.reset({ name: '', email: '', title: '', department: '' });
    this.formOpen = true;
  }

  openEditForm(employee: Employee): void {
    this.editingEmployee = employee;
    this.employeeForm.reset({
      name: employee.name,
      email: employee.email,
      title: employee.title,
      department: employee.department
    });
    this.formOpen = true;
  }

  closeForm(): void {
    this.formOpen = false;
    this.editingEmployee = null;
    this.employeeForm.reset();
  }

  saveEmployee(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const value = this.employeeForm.getRawValue();
    if (this.editingEmployee) {
      this.employeeService.updateEmployee({ ...value, id: this.editingEmployee.id });
    } else {
      this.employeeService.addEmployee(value);
    }
    this.closeForm();
  }

  deleteEmployee(id: number): void {
    const employee = this.employees.find(item => item.id === id);
    if (employee && window.confirm(`Delete ${employee.name}?`)) {
      this.employeeService.deleteEmployee(id);
    }
  }

  private applySearch(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.filteredEmployees = this.employees.filter(employee =>
      employee.name.toLowerCase().includes(term)
    );
  }
}
