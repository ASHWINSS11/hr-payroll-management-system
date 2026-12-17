
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.LeaveRequest;
import com.hrpayroll.hr_payroll_system.entity.User;
import com.hrpayroll.hr_payroll_system.repository.UserRepository;
import com.hrpayroll.hr_payroll_system.service.LeaveRequestService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
@CrossOrigin
public class LeaveRequestController {

    private final LeaveRequestService service;
    private final UserRepository userRepository;

    public LeaveRequestController(
            LeaveRequestService service,
            UserRepository userRepository) {

        this.service = service;
        this.userRepository = userRepository;
    }

    // ADMIN and HR_MANAGER can view all leave requests
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<LeaveRequest> getAllRequests() {
        return service.getAllRequests();
    }

    // ADMIN and HR_MANAGER can view leave requests by employee ID
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public List<LeaveRequest> getRequestsByEmployee(
            @PathVariable Long employeeId) {

        return service.getRequestsByEmployee(employeeId);
    }

    // EMPLOYEE can view only their own leave requests
    @GetMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<LeaveRequest> getMyRequests(
            Authentication authentication) {

        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Authenticated account not found"));

        return service.getRequestsByEmployee(user.getEmployeeId());
    }

    // ADMIN and HR_MANAGER can apply leave on behalf of an employee
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public LeaveRequest applyLeave(
            @RequestBody LeaveRequest request) {

        return service.applyLeave(request);
    }

    // EMPLOYEE can apply leave only for themselves
    @PostMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public LeaveRequest applyMyLeave(
            @RequestBody LeaveRequest request,
            Authentication authentication) {

        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User account not found"));

        LeaveRequest employeeRequest = new LeaveRequest();

        employeeRequest.setEmployeeId(user.getEmployeeId());
        employeeRequest.setStartDate(request.getStartDate());
        employeeRequest.setEndDate(request.getEndDate());
        employeeRequest.setReason(request.getReason());

        return service.applyLeave(employeeRequest);
    }

    // ADMIN and HR_MANAGER can approve leave
    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public LeaveRequest approveLeave(@PathVariable Long id,
            Authentication authentication) {
        return service.approveLeave(id, getAuthenticatedUserId(authentication));
    }

    // ADMIN and HR_MANAGER can reject leave
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public LeaveRequest rejectLeave(@PathVariable Long id,
            Authentication authentication) {
        return service.rejectLeave(id, getAuthenticatedUserId(authentication));
    }

    @PutMapping("/me/{id}/cancel")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public LeaveRequest cancelMyPendingRequest(@PathVariable Long id,
            Authentication authentication) {
        return service.cancelOwnPendingRequest(id,
                getAuthenticatedEmployeeId(authentication));
    }

    private Long getAuthenticatedEmployeeId(Authentication authentication) {
        return userRepository.findByUsername(authentication.getName())
                .map(User::getEmployeeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Authenticated account not found"));
    }

    private Long getAuthenticatedUserId(Authentication authentication) {
        return userRepository.findByUsername(authentication.getName())
                .map(User::getUserId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Authenticated account not found"));
    }
}
