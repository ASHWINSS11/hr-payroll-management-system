
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Department;
import com.hrpayroll.hr_payroll_system.repository.DepartmentRepository;
import com.hrpayroll.hr_payroll_system.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository repository;
    private final EmployeeRepository employeeRepository;

    public DepartmentService(DepartmentRepository repository, EmployeeRepository employeeRepository) {
        this.repository = repository;
        this.employeeRepository = employeeRepository;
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

    @Transactional
    public void deleteDepartment(Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found");
        }
        if (employeeRepository.existsByDepartmentId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Department is assigned to employees and cannot be deleted");
        }
        repository.deleteById(id);
    }
}
