
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.EmployeeSalary;
import com.hrpayroll.hr_payroll_system.service.EmployeeSalaryService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee-salaries")
@CrossOrigin
public class EmployeeSalaryController {

    private final EmployeeSalaryService service;

    public EmployeeSalaryController(EmployeeSalaryService service) {
        this.service = service;
    }

    // ADMIN and PAYROLL_MANAGER can view all salaries
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public List<EmployeeSalary> getAllSalaries() {
        return service.getAllSalaries();
    }

    // ADMIN and PAYROLL_MANAGER can view salary by employee ID
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public List<EmployeeSalary> getSalaryByEmployee(
            @PathVariable Long employeeId) {

        return service.getSalaryByEmployee(employeeId);
    }

    // ADMIN and PAYROLL_MANAGER can assign salaries
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public EmployeeSalary assignSalary(
            @RequestBody EmployeeSalary salary) {

        return service.assignSalary(salary);
    }
}
