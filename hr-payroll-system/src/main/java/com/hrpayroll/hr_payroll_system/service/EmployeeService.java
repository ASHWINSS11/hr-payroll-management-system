
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Employee;
import com.hrpayroll.hr_payroll_system.dto.EmployeePayrollOption;
import com.hrpayroll.hr_payroll_system.repository.EmployeeRepository;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import com.hrpayroll.hr_payroll_system.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EmployeeService {

    private final EmployeeRepository repository;
    private final UserRepository userRepository;

    public EmployeeService(EmployeeRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    // Get all employees
    public List<Employee> getAllEmployees() {
        return repository.findAll();
    }

    public List<EmployeePayrollOption> getPayrollOptions() {
        return repository.findAll().stream()
                .map(employee -> new EmployeePayrollOption(
                        employee.getEmployeeId(),
                        employee.getFirstName(),
                        employee.getLastName()))
                .toList();
    }

    // Get employee by ID
    public Employee getEmployeeById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"));
    }

    // Create employee
    public Employee createEmployee(Employee employee) {

        if (repository.existsByEmployeeCode(employee.getEmployeeCode())) {
            throw new IllegalStateException("Employee code already exists");
        }

        if (repository.existsByEmail(employee.getEmail())) {
            throw new IllegalStateException("Email already exists");
        }

        return repository.save(employee);
    }

    @Transactional
    public void deactivateEmployee(Long id, User actor) {
        Employee employee = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"));
        if (!"ACTIVE".equalsIgnoreCase(employee.getEmploymentStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Employee is already inactive");
        }

        userRepository.findByEmployeeId(id).ifPresent(account -> {
            if (isAdministrator(account) &&
                    !isAdministrator(actor)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "HR managers cannot deactivate administrator accounts");
            }
            if (account.getUsername().equalsIgnoreCase(actor.getUsername())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "You cannot deactivate your own employee account");
            }
            if (isAdministrator(account) && Boolean.TRUE.equals(account.getActive())
                    && userRepository.countActiveAdministrators() <= 1) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "The last active administrator cannot be deactivated");
            }
            account.setActive(false);
        });
        employee.setEmploymentStatus("INACTIVE");
        repository.save(employee);
    }

    private boolean isAdministrator(User user) {
        return "ADMIN".equalsIgnoreCase(user.getRole()) ||
                "ROLE_ADMIN".equalsIgnoreCase(user.getRole());
    }
}
