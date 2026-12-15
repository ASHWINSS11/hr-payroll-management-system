
package com.hrpayroll.hr_payroll_system.repository;

import com.hrpayroll.hr_payroll_system.entity.Designation;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DesignationRepository
        extends JpaRepository<Designation, Long> {

    boolean existsByDesignationName(String designationName);
}
