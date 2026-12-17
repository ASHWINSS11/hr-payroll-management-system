
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.EmployeeDocument;
import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import com.hrpayroll.hr_payroll_system.service.EmployeeDocumentService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee-documents")
@CrossOrigin
public class EmployeeDocumentController {

    private final EmployeeDocumentService service;
    private final UserRepository userRepository;

    public EmployeeDocumentController(
            EmployeeDocumentService service,
            UserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }

    // ADMIN and HR_MANAGER: View all documents
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<EmployeeDocument> getAllDocuments() {
        return service.getAllDocuments();
    }

    // ADMIN and HR_MANAGER: View documents by employee ID
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<EmployeeDocument> getDocumentsByEmployeeId(
            @PathVariable Long employeeId) {
        return service.getDocumentsByEmployeeId(employeeId);
    }

    // EMPLOYEE: View only their own documents
    @GetMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<EmployeeDocument> getMyDocuments(
            Authentication authentication) {

        User user = userRepository.findByUsername(
                authentication.getName()
        ).orElseThrow(() ->
                new RuntimeException("User not found")
        );

        return service.getDocumentsByEmployeeId(
                user.getEmployeeId()
        );
    }

    // ADMIN and HR_MANAGER: Add document metadata
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public EmployeeDocument uploadDocument(
            @RequestBody EmployeeDocument document) {
        return service.uploadDocument(document);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<Void> deleteDocument(@PathVariable Long id) {
        service.deleteDocument(id);
        return ResponseEntity.noContent().build();
    }
}
