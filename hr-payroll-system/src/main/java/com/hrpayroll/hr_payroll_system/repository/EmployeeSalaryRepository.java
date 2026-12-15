
package com.hrpayroll.hr_payroll_system.repository;

import com.hrpayroll.hr_payroll_system.entity.EmployeeSalary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmployeeSalaryRepository
        extends JpaRepository<EmployeeSalary, Long> {

    List<EmployeeSalary> findByEmployeeId(Long employeeId);
}
