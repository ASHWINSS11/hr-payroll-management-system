
package com.hrpayroll.hr_payroll_system.repository;

import com.hrpayroll.hr_payroll_system.entity.Payslip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PayslipRepository extends JpaRepository<Payslip, Long> {

    boolean existsByPayrollId(Long payrollId);

    Optional<Payslip> findByPayrollId(Long payrollId);

}
