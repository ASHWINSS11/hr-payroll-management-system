
package com.hrpayroll.hr_payroll_system.repository;

import com.hrpayroll.hr_payroll_system.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByEmployeeId(Long employeeId);

    boolean existsByEmployeeIdAndAttendanceDate(
            Long employeeId,
            java.time.LocalDate attendanceDate
    );
}
