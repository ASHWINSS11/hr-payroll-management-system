
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.EmployeeSalary;
import com.hrpayroll.hr_payroll_system.repository.EmployeeSalaryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeSalaryService {

    private final EmployeeSalaryRepository repository;

    public EmployeeSalaryService(EmployeeSalaryRepository repository) {
        this.repository = repository;
    }

    public List<EmployeeSalary> getAllSalaries() {
        return repository.findAll();
    }

    public List<EmployeeSalary> getSalaryByEmployee(Long employeeId) {
        return repository.findByEmployeeId(employeeId);
    }

    public EmployeeSalary assignSalary(EmployeeSalary salary) {

        if (salary.getEmployeeId() == null ||
                salary.getBasicSalary() == null ||
                salary.getEffectiveFrom() == null) {
            throw new IllegalArgumentException("Employee ID, salary and effective date are required");
        }

        if (salary.getBasicSalary().signum() <= 0) {
            throw new IllegalArgumentException("Salary must be greater than zero");
        }

        if (salary.getEffectiveTo() != null &&
                salary.getEffectiveTo().isBefore(salary.getEffectiveFrom())) {
            throw new IllegalArgumentException("Effective end date cannot be before start date");
        }

        salary.setPaymentFrequency("MONTHLY");

        return repository.save(salary);
    }
}
