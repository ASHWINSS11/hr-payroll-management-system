
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Branch;
import com.hrpayroll.hr_payroll_system.repository.BranchRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BranchService {

    private final BranchRepository repository;

    public BranchService(BranchRepository repository) {
        this.repository = repository;
    }

    // Get all branches
    public List<Branch> getAllBranches() {
        return repository.findAll();
    }

    // Create new branch
    public Branch createBranch(Branch branch) {

        if (repository.existsByBranchName(branch.getBranchName())) {
            throw new IllegalStateException("Branch already exists");
        }

        return repository.save(branch);
    }
}
