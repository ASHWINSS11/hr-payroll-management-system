
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Department;
import com.hrpayroll.hr_payroll_system.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository repository;

    public DepartmentService(DepartmentRepository repository) {
        this.repository = repository;
    }

    // Get all departments
    public List<Department> getAllDepartments() {
        return repository.findAll();
    }

    // Create department
    public Department createDepartment(Department department) {

        if (repository.existsByDepartmentName(department.getDepartmentName())) {
            throw new IllegalStateException("Department already exists");
        }

        return repository.save(department);
    }
}
