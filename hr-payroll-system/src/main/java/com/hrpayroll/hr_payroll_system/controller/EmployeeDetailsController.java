
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.EmployeeDetails;
import com.hrpayroll.hr_payroll_system.service.EmployeeDetailsService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee-details")
@CrossOrigin
public class EmployeeDetailsController {

    private final EmployeeDetailsService service;

    public EmployeeDetailsController(EmployeeDetailsService service) {
        this.service = service;
    }

    @GetMapping
    public List<EmployeeDetails> getAllDetails() {
        return service.getAllDetails();
    }

    @GetMapping("/{employeeId}")
    public EmployeeDetails getDetailsByEmployeeId(@PathVariable Long employeeId) {
        return service.getDetailsByEmployeeId(employeeId);
    }

    @PostMapping
    public EmployeeDetails createDetails(@RequestBody EmployeeDetails details) {
        return service.createDetails(details);
    }
}
