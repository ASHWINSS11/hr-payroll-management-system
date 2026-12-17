
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.dto.UserCreateRequest;
import com.hrpayroll.hr_payroll_system.dto.UserResponse;
import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import com.hrpayroll.hr_payroll_system.repository.EmployeeRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class UserService {

    private final UserRepository repository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    private static final Set<String> VALID_ROLES = Set.of(
            "ADMIN",
            "HR_MANAGER",
            "PAYROLL_MANAGER",
            "EMPLOYEE"
    );

    public UserService(
            UserRepository repository,
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder) {

        this.repository = repository;
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserResponse> getAllUsers() {
        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public UserResponse createUser(UserCreateRequest request) {

        String username = request.getUsername().trim();

        if (repository.existsByUsername(username)) {
            throw new IllegalStateException("Username already exists");
        }

        if (!employeeRepository.existsById(request.getEmployeeId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Employee does not exist");
        }

        if (repository.existsByEmployeeId(request.getEmployeeId())) {
            throw new IllegalStateException(
                    "User account already exists for this employee"
            );
        }

        String role = request.getRole();

        if (role == null || role.isBlank()) {
            role = "EMPLOYEE";
        }

        role = role.trim().toUpperCase();

        if (!VALID_ROLES.contains(role)) {
            throw new IllegalArgumentException("Invalid user role");
        }

        User user = new User();
        user.setEmployeeId(request.getEmployeeId());
        user.setUsername(username);
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );
        user.setRole(role);
        user.setActive(true);

        User savedUser = repository.save(user);

        return toResponse(savedUser);
    }

    @Transactional
    public void deactivateUser(Long id, String authenticatedUsername) {
        User user = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User account not found"));
        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "User account is already inactive");
        }
        if (user.getUsername().equalsIgnoreCase(authenticatedUsername)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "You cannot deactivate your own account");
        }
        if (isAdministrator(user) && repository.countActiveAdministrators() <= 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "The last active administrator cannot be deactivated");
        }
        user.setActive(false);
        repository.save(user);
    }

    private boolean isAdministrator(User user) {
        return "ADMIN".equalsIgnoreCase(user.getRole()) ||
                "ROLE_ADMIN".equalsIgnoreCase(user.getRole());
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getUserId(),
                user.getEmployeeId(),
                user.getUsername(),
                user.getRole(),
                user.getActive()
        );
    }
}
