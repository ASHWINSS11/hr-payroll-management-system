
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Branch;
import com.hrpayroll.hr_payroll_system.repository.BranchRepository;
import com.hrpayroll.hr_payroll_system.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BranchService {

    private final BranchRepository repository;
    private final EmployeeRepository employeeRepository;

    public BranchService(BranchRepository repository, EmployeeRepository employeeRepository) {
        this.repository = repository;
        this.employeeRepository = employeeRepository;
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

    @Transactional
    public void deleteBranch(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Branch not found");
        }
        if (employeeRepository.existsByBranchId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Branch is assigned to employees and cannot be deleted");
        }
        repository.deleteById(id);
    }
}
