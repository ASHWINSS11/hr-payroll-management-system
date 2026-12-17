
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Designation;
import com.hrpayroll.hr_payroll_system.repository.DesignationRepository;
import com.hrpayroll.hr_payroll_system.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DesignationService {

    private final DesignationRepository repository;
    private final EmployeeRepository employeeRepository;

    public DesignationService(DesignationRepository repository, EmployeeRepository employeeRepository) {
        this.repository = repository;
        this.employeeRepository = employeeRepository;
    }

    public List<Designation> getAllDesignations() {
        return repository.findAll();
    }

    public Designation createDesignation(Designation designation) {

        if (repository.existsByDesignationName(
                designation.getDesignationName())) {
            throw new IllegalStateException("Designation already exists");
        }

        return repository.save(designation);
    }

    @Transactional
    public void deleteDesignation(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Designation not found");
        }
        if (employeeRepository.existsByDesignationId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Designation is assigned to employees and cannot be deleted");
        }
        repository.deleteById(id);
    }
}
