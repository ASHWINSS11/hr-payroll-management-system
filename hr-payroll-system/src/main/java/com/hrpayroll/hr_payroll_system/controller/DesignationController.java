
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.Designation;
import com.hrpayroll.hr_payroll_system.service.DesignationService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/designations")
@CrossOrigin
public class DesignationController {

    private final DesignationService service;

    public DesignationController(DesignationService service) {
        this.service = service;
    }

    // ADMIN and HR_MANAGER can view all designations
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<Designation> getAllDesignations() {
        return service.getAllDesignations();
    }

    // ADMIN and HR_MANAGER can create designations
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public Designation createDesignation(
            @RequestBody Designation designation) {

        return service.createDesignation(designation);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteDesignation(@PathVariable Long id) {
        service.deleteDesignation(id);
    }
}
