
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Attendance;
import com.hrpayroll.hr_payroll_system.repository.AttendanceRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository repository;

    public AttendanceService(AttendanceRepository repository) {
        this.repository = repository;
    }

    public List<Attendance> getAllAttendance() {
        return repository.findAll();
    }

    public List<Attendance> getAttendanceByEmployee(Long employeeId) {
        return repository.findByEmployeeId(employeeId);
    }

    public Attendance markAttendance(Attendance attendance) {

        if (attendance.getEmployeeId() == null ||
                attendance.getAttendanceDate() == null) {
            throw new IllegalArgumentException("Employee ID and attendance date are required");
        }

        if (repository.existsByEmployeeIdAndAttendanceDate(
                attendance.getEmployeeId(),
                attendance.getAttendanceDate())) {
            throw new IllegalStateException("Attendance already marked for this date");
        }

        if (attendance.getCheckIn() != null &&
                attendance.getCheckOut() != null &&
                attendance.getCheckOut().isBefore(attendance.getCheckIn())) {
            throw new IllegalArgumentException("Check-out cannot be before check-in");
        }

        return repository.save(attendance);
    }
}
