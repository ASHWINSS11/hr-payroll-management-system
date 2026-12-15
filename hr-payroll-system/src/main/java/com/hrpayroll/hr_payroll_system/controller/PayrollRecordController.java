
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.PayrollRecord;
import com.hrpayroll.hr_payroll_system.service.PayrollRecordService;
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

    @GetMapping
    public List<PayrollRecord> getAllPayrolls() {
        return service.getAllPayrolls();
    }

    @GetMapping("/employee/{employeeId}")
    public List<PayrollRecord> getPayrollByEmployee(
            @PathVariable Long employeeId) {
        return service.getPayrollByEmployee(employeeId);
    }

    @PostMapping("/generate")
    public PayrollRecord generatePayroll(@RequestBody PayrollRecord payroll) {
        return service.generatePayroll(payroll);
    }
}
