
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.EmployeeDetails;
import com.hrpayroll.hr_payroll_system.repository.EmployeeDetailsRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EmployeeDetailsService {

    private final EmployeeDetailsRepository repository;

    public EmployeeDetailsService(EmployeeDetailsRepository repository) {
        this.repository = repository;
    }

    public List<EmployeeDetails> getAllDetails() {
        return repository.findAll();
    }

    public EmployeeDetails getDetailsByEmployeeId(Long employeeId) {
        return repository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee details not found"));
    }

    public EmployeeDetails createDetails(EmployeeDetails details) {
        if (repository.existsByEmployeeId(details.getEmployeeId())) {
            throw new IllegalStateException("Details already exist for this employee");
        }

        return repository.save(details);
    }
}
