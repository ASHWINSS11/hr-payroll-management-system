
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.EmployeeSalary;
import com.hrpayroll.hr_payroll_system.service.EmployeeSalaryService;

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

    @GetMapping
    public List<EmployeeSalary> getAllSalaries() {
        return service.getAllSalaries();
    }

    @GetMapping("/employee/{employeeId}")
    public List<EmployeeSalary> getSalaryByEmployee(
            @PathVariable Long employeeId) {
        return service.getSalaryByEmployee(employeeId);
    }

    @PostMapping
    public EmployeeSalary assignSalary(@RequestBody EmployeeSalary salary) {
        return service.assignSalary(salary);
    }
}
