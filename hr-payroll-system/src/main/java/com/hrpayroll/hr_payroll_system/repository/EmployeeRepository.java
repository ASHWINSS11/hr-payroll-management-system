
package com.hrpayroll.hr_payroll_system.repository;

import com.hrpayroll.hr_payroll_system.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    boolean existsByEmployeeCode(String employeeCode);

    boolean existsByEmail(String email);

    boolean existsByBranchId(Long branchId);

    boolean existsByDepartmentId(Long departmentId);

    boolean existsByDesignationId(Long designationId);
}
