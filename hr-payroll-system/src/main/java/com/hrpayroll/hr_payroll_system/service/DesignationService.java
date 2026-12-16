
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Designation;
import com.hrpayroll.hr_payroll_system.repository.DesignationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DesignationService {

    private final DesignationRepository repository;

    public DesignationService(DesignationRepository repository) {
        this.repository = repository;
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
}
