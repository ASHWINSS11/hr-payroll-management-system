
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.Designation;
import com.hrpayroll.hr_payroll_system.service.DesignationService;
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

    @GetMapping
    public List<Designation> getAllDesignations() {
        return service.getAllDesignations();
    }

    @PostMapping
    public Designation createDesignation(
            @RequestBody Designation designation) {
        return service.createDesignation(designation);
    }
}
