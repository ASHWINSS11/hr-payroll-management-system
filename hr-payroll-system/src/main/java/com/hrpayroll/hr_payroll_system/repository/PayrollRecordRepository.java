
package com.hrpayroll.hr_payroll_system.repository;

import com.hrpayroll.hr_payroll_system.entity.PayrollRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PayrollRecordRepository extends JpaRepository<PayrollRecord, Long> {

    List<PayrollRecord> findByEmployeeId(Long employeeId);

    boolean existsByEmployeeIdAndPayrollMonthAndPayrollYear(
            Long employeeId, Integer payrollMonth, Integer payrollYear);
}
