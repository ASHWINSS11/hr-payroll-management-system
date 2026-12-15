
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.EmployeeDocument;
import com.hrpayroll.hr_payroll_system.service.EmployeeDocumentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee-documents")
@CrossOrigin
public class EmployeeDocumentController {

    private final EmployeeDocumentService service;

    public EmployeeDocumentController(EmployeeDocumentService service) {
        this.service = service;
    }

    @GetMapping
    public List<EmployeeDocument> getAllDocuments() {
        return service.getAllDocuments();
    }

    @GetMapping("/employee/{employeeId}")
    public List<EmployeeDocument> getDocumentsByEmployeeId(
            @PathVariable Long employeeId) {
        return service.getDocumentsByEmployeeId(employeeId);
    }

    @PostMapping
    public EmployeeDocument uploadDocument(
            @RequestBody EmployeeDocument document) {
        return service.uploadDocument(document);
    }
}
