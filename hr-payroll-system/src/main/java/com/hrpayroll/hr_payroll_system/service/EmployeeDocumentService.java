
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.EmployeeDocument;
import com.hrpayroll.hr_payroll_system.repository.EmployeeDocumentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeDocumentService {

    private final EmployeeDocumentRepository repository;

    public EmployeeDocumentService(EmployeeDocumentRepository repository) {
        this.repository = repository;
    }

    public List<EmployeeDocument> getAllDocuments() {
        return repository.findAll();
    }

    public List<EmployeeDocument> getDocumentsByEmployeeId(Long employeeId) {
        return repository.findByEmployeeId(employeeId);
    }

    public EmployeeDocument uploadDocument(EmployeeDocument document) {
        return repository.save(document);
    }
}
