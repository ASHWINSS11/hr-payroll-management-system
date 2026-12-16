
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.Payslip;
import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.entity.PayrollRecord;

import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import com.hrpayroll.hr_payroll_system.repository.PayrollRecordRepository;

import com.hrpayroll.hr_payroll_system.service.PayslipService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/payslips")
@CrossOrigin
public class PayslipController {

    private final PayslipService service;
    private final UserRepository userRepository;
    private final PayrollRecordRepository payrollRepository;

    public PayslipController(
            PayslipService service,
            UserRepository userRepository,
            PayrollRecordRepository payrollRepository) {

        this.service = service;
        this.userRepository = userRepository;
        this.payrollRepository = payrollRepository;
    }

    // ADMIN and PAYROLL_MANAGER: View all payslips
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public List<Payslip> getAllPayslips() {
        return service.getAllPayslips();
    }

    // ADMIN and PAYROLL_MANAGER: View payslip by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public Payslip getPayslipById(@PathVariable Long id) {
        return service.getPayslipById(id);
    }

    // ADMIN and PAYROLL_MANAGER: Generate payslip
    @PostMapping("/generate/{payrollId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public Payslip generatePayslip(
            @PathVariable Long payrollId) {

        return service.generatePayslip(payrollId);
    }

    // ADMIN and PAYROLL_MANAGER: Download any payslip
    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyRole('ADMIN', 'PAYROLL_MANAGER')")
    public ResponseEntity<byte[]> downloadPayslip(
            @PathVariable Long id) {

        return createPdfResponse(id);
    }

    // EMPLOYEE: View only their own payslips
    @GetMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<Payslip> getMyPayslips(
            Authentication authentication) {

        Long employeeId = getEmployeeId(authentication);

        List<Payslip> myPayslips = new ArrayList<>();

        for (Payslip payslip : service.getAllPayslips()) {

            payrollRepository.findById(payslip.getPayrollId())
                    .filter(payroll ->
                            payroll.getEmployeeId().equals(employeeId))
                    .ifPresent(payroll -> myPayslips.add(payslip));
        }

        return myPayslips;
    }

    // EMPLOYEE: Download only their own payslip
    @GetMapping("/me/{id}/download")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<byte[]> downloadMyPayslip(
            @PathVariable Long id,
            Authentication authentication) {

        Long employeeId = getEmployeeId(authentication);

        Payslip payslip = service.getPayslipById(id);

        PayrollRecord payroll = payrollRepository
                .findById(payslip.getPayrollId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Payroll record not found"));

        if (!payroll.getEmployeeId().equals(employeeId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access another employee's payslip");
        }

        return createPdfResponse(id);
    }

    private Long getEmployeeId(Authentication authentication) {

        User user = userRepository
                .findByUsername(authentication.getName())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"));

        return user.getEmployeeId();
    }

    private ResponseEntity<byte[]> createPdfResponse(Long id) {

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
