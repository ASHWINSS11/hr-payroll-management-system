
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.PayrollRecord;
import com.hrpayroll.hr_payroll_system.service.PayrollRecordService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payroll")
@CrossOrigin
public class PayrollRecordController {

    private final PayrollRecordService service;

    public PayrollRecordController(PayrollRecordService service) {
        this.service = service;
    }

    // ADMIN and PAYROLL_MANAGER can view all payroll records
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public List<PayrollRecord> getAllPayrolls() {
        return service.getAllPayrolls();
    }

    // ADMIN and PAYROLL_MANAGER can view payroll by employee ID
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public List<PayrollRecord> getPayrollByEmployee(
            @PathVariable Long employeeId) {

        return service.getPayrollByEmployee(employeeId);
    }

    // ADMIN and PAYROLL_MANAGER can generate payroll
    @PostMapping("/generate")
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public PayrollRecord generatePayroll(
            @RequestBody PayrollRecord payroll) {

        return service.generatePayroll(payroll);
    }
}
