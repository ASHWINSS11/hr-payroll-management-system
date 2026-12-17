
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.Attendance;
import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import com.hrpayroll.hr_payroll_system.service.AttendanceService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin
public class AttendanceController {

    private final AttendanceService service;
    private final UserRepository userRepository;

    public AttendanceController(
            AttendanceService service,
            UserRepository userRepository) {

        this.service = service;
        this.userRepository = userRepository;
    }

    // ADMIN and HR_MANAGER can view all attendance
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<Attendance> getAllAttendance() {
        return service.getAllAttendance();
    }

    // ADMIN and HR_MANAGER can view attendance by employee ID
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<Attendance> getAttendanceByEmployee(
            @PathVariable Long employeeId) {

        return service.getAttendanceByEmployee(employeeId);
    }

    // EMPLOYEE can view only their own attendance
    @GetMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<Attendance> getMyAttendance(
            Authentication authentication) {

        String username = authentication.getName();

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User account not found"
                ));

        return service.getAttendanceByEmployee(user.getEmployeeId());
    }

    // ADMIN and HR_MANAGER can mark attendance
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public Attendance markAttendance(
            @RequestBody Attendance attendance) {

        return service.markAttendance(attendance);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<Void> deleteAttendance(@PathVariable Long id) {
        service.deleteAttendance(id);
        return ResponseEntity.noContent().build();
    }
}
