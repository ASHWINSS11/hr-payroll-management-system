
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.Employee;
import com.hrpayroll.hr_payroll_system.dto.EmployeePayrollOption;
import com.hrpayroll.hr_payroll_system.service.EmployeeService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin
public class EmployeeController {

    private final EmployeeService service;

    public EmployeeController(EmployeeService service) {
        this.service = service;
    }

    // ADMIN and HR_MANAGER can view all employees
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<Employee> getAllEmployees() {
        return service.getAllEmployees();
    }

    // ADMIN and PAYROLL_MANAGER can access only fields needed for payroll.
    @GetMapping("/payroll-options")
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public List<EmployeePayrollOption> getPayrollOptions() {
        return service.getPayrollOptions();
    }

    // ADMIN and HR_MANAGER can view employee details
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public Employee getEmployeeById(@PathVariable Long id) {
        return service.getEmployeeById(id);
    }

    // ADMIN and HR_MANAGER can create employees
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public Employee createEmployee(@RequestBody Employee employee) {
        return service.createEmployee(employee);
    }
}
