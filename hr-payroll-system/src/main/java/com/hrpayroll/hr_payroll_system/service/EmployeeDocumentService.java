
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.EmployeeDocument;
import com.hrpayroll.hr_payroll_system.repository.EmployeeDocumentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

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

    @Transactional
    public void deleteDocument(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Employee document not found");
        }
        // This feature stores metadata and a path only; it does not manage file storage.
        repository.deleteById(id);
    }
}
