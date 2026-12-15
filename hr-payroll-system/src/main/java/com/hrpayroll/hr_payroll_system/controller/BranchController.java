
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.Branch;
import com.hrpayroll.hr_payroll_system.service.BranchService;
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

    // Get all branches
    @GetMapping
    public List<Branch> getAllBranches() {
        return service.getAllBranches();
    }

    // Create branch
    @PostMapping
    public Branch createBranch(@RequestBody Branch branch) {
        return service.createBranch(branch);
    }
}
