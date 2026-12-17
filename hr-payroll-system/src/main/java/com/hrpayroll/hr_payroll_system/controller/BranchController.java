
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.Branch;
import com.hrpayroll.hr_payroll_system.service.BranchService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/branches")
@CrossOrigin
public class BranchController {

    private final BranchService service;

    public BranchController(BranchService service) {
        this.service = service;
    }

    // ADMIN and HR_MANAGER can view all branches
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<Branch> getAllBranches() {
        return service.getAllBranches();
    }

    // ADMIN and HR_MANAGER can create branches
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public Branch createBranch(@RequestBody Branch branch) {
        return service.createBranch(branch);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteBranch(@PathVariable Long id) {
        service.deleteBranch(id);
    }
}
