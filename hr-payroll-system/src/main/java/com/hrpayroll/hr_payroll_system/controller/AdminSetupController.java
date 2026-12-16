
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.dto.AdminSetupRequest;
import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.repository.EmployeeRepository;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AdminSetupController {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminSetupController(
            UserRepository userRepository,
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/setup-admin")
    @Transactional
    public ResponseEntity<?> setupAdmin(
            @Valid @RequestBody AdminSetupRequest request) {

        // Prevent creating another account after initial setup
        if (userRepository.count() > 0) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message",
                            "Admin setup is already completed"
                    ));
        }

        // Check whether employee exists
        if (!employeeRepository.existsById(request.getEmployeeId())) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Employee ID does not exist"
                    ));
        }

        String username = request.getUsername().trim();

        // Check duplicate username
        if (userRepository.existsByUsername(username)) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Username already exists"
                    ));
        }

        // Create admin account
        User admin = new User();

        admin.setEmployeeId(request.getEmployeeId());
        admin.setUsername(username);
        admin.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );
        admin.setRole("ADMIN");
        admin.setActive(true);

        userRepository.save(admin);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "Admin account created successfully",
                        "username", username,
                        "role", "ADMIN",
                        "employeeId", request.getEmployeeId()
                ));
    }
}
