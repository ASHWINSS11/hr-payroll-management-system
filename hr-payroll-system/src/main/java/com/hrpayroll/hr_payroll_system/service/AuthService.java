
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.dto.LoginRequest;
import com.hrpayroll.hr_payroll_system.dto.LoginResponse;
import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import com.hrpayroll.hr_payroll_system.security.JwtService;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            JwtService jwtService) {

        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByUsername(
                request.getUsername()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"));

        String role = user.getRole() == null
                ? "EMPLOYEE"
                : user.getRole().toUpperCase();

        if (role.startsWith("ROLE_")) {
            role = role.substring(5);
        }

        String token = jwtService.generateToken(
                user.getUsername(),
                role
        );

        return new LoginResponse(
                token,
                user.getUsername(),
                role,
                user.getEmployeeId()
        );
    }
}
