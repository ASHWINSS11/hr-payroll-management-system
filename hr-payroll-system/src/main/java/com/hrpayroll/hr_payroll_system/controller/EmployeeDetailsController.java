
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.EmployeeDetails;
import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import com.hrpayroll.hr_payroll_system.service.EmployeeDetailsService;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/employee-details")
@CrossOrigin
public class EmployeeDetailsController {

    private final EmployeeDetailsService service;
    private final UserRepository userRepository;

    public EmployeeDetailsController(
            EmployeeDetailsService service,
            UserRepository userRepository) {

        this.service = service;
        this.userRepository = userRepository;
    }

    // ADMIN and HR_MANAGER can view all employee details
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<EmployeeDetails> getAllDetails() {
        return service.getAllDetails();
    }

    // ADMIN and HR_MANAGER can view details by employee ID
    @GetMapping("/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public EmployeeDetails getDetailsByEmployeeId(
            @PathVariable Long employeeId) {

        return service.getDetailsByEmployeeId(employeeId);
    }

    // EMPLOYEE can view only their own details
    @GetMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public EmployeeDetails getMyDetails(
            Authentication authentication) {

        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User account not found"
                ));

        return service.getDetailsByEmployeeId(user.getEmployeeId());
    }

    // ADMIN and HR_MANAGER can create employee details
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public EmployeeDetails createDetails(
            @RequestBody EmployeeDetails details) {

        return service.createDetails(details);
    }
}
