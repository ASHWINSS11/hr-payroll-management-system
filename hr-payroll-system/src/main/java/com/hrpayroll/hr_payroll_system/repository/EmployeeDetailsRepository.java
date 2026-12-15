
package com.hrpayroll.hr_payroll_system.repository;

import com.hrpayroll.hr_payroll_system.entity.EmployeeDetails;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmployeeDetailsRepository extends JpaRepository<EmployeeDetails, Long> {

    Optional<EmployeeDetails> findByEmployeeId(Long employeeId);

    boolean existsByEmployeeId(Long employeeId);
}
