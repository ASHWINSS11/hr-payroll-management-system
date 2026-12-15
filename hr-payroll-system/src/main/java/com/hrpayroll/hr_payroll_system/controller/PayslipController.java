
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.Payslip;
import com.hrpayroll.hr_payroll_system.service.PayslipService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payslips")
@CrossOrigin
public class PayslipController {

    private final PayslipService service;

    public PayslipController(PayslipService service) {
        this.service = service;
    }

    @GetMapping
    public List<Payslip> getAllPayslips() {
        return service.getAllPayslips();
    }

    @GetMapping("/{id}")
    public Payslip getPayslipById(@PathVariable Long id) {
        return service.getPayslipById(id);
    }

    @PostMapping("/generate/{payrollId}")
    public Payslip generatePayslip(
            @PathVariable Long payrollId) {

        return service.generatePayslip(payrollId);
    }

    // DOWNLOAD PDF
    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadPayslip(
            @PathVariable Long id) {

        byte[] pdf = service.downloadPayslip(id);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"payslip-" + id + ".pdf\""
                )
                .body(pdf);
    }
}
