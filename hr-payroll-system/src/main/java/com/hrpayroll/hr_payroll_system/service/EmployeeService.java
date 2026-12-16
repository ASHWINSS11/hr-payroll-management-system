
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Employee;
import com.hrpayroll.hr_payroll_system.dto.EmployeePayrollOption;
import com.hrpayroll.hr_payroll_system.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EmployeeService {

    private final EmployeeRepository repository;

    public EmployeeService(EmployeeRepository repository) {
        this.repository = repository;
    }

    // Get all employees
    public List<Employee> getAllEmployees() {
        return repository.findAll();
    }

    public List<EmployeePayrollOption> getPayrollOptions() {
        return repository.findAll().stream()
                .map(employee -> new EmployeePayrollOption(
                        employee.getEmployeeId(),
                        employee.getFirstName(),
                        employee.getLastName()))
                .toList();
    }

    // Get employee by ID
    public Employee getEmployeeById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"));
    }

    // Create employee
    public Employee createEmployee(Employee employee) {

        if (repository.existsByEmployeeCode(employee.getEmployeeCode())) {
            throw new IllegalStateException("Employee code already exists");
        }

        if (repository.existsByEmail(employee.getEmail())) {
            throw new IllegalStateException("Email already exists");
        }

        return repository.save(employee);
    }
}
