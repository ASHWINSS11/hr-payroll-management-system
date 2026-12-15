
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository repository,
            PasswordEncoder passwordEncoder) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<User> getAllUsers() {
        return repository.findAll();
    }

    public User createUser(User user) {

        if (user.getUsername() == null ||
                user.getUsername().isBlank()) {
            throw new RuntimeException("Username is required");
        }

        if (user.getPasswordHash() == null ||
                user.getPasswordHash().isBlank()) {
            throw new RuntimeException("Password is required");
        }

        if (repository.existsByUsername(user.getUsername())) {
            throw new RuntimeException("Username already exists");
        }

        if (repository.existsByEmployeeId(user.getEmployeeId())) {
            throw new RuntimeException(
                    "User account already exists for this employee"
            );
        }

        user.setPasswordHash(
                passwordEncoder.encode(user.getPasswordHash())
        );

        if (user.getRole() == null || user.getRole().isBlank()) {
            user.setRole("EMPLOYEE");
        }

        if (user.getActive() == null) {
            user.setActive(true);
        }

        return repository.save(user);
    }
}
