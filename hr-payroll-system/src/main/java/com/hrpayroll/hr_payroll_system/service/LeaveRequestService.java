
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.LeaveRequest;
import com.hrpayroll.hr_payroll_system.repository.LeaveRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LeaveRequestService {

    private final LeaveRequestRepository repository;

    public LeaveRequestService(LeaveRequestRepository repository) {
        this.repository = repository;
    }

    public List<LeaveRequest> getAllRequests() {
        return repository.findAll();
    }

    public List<LeaveRequest> getRequestsByEmployee(Long employeeId) {
        return repository.findByEmployeeId(employeeId);
    }

    public LeaveRequest applyLeave(LeaveRequest request) {

        if (request.getEmployeeId() == null ||
                request.getStartDate() == null ||
                request.getEndDate() == null) {
            throw new IllegalArgumentException("Employee ID and leave dates are required");
        }

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }

        long days = ChronoUnit.DAYS.between(
                request.getStartDate(), request.getEndDate()) + 1;

        request.setTotalDays(BigDecimal.valueOf(days));
        request.setApprovalStatus("PENDING");
        request.setApprovedBy(null);
        request.setDecisionAt(null);

        return repository.save(request);
    }

    public LeaveRequest approveLeave(Long id, Long approverId) {
        return updateStatus(id, approverId, "APPROVED");
    }

    public LeaveRequest rejectLeave(Long id, Long approverId) {
        return updateStatus(id, approverId, "REJECTED");
    }

    @Transactional
    public LeaveRequest cancelOwnPendingRequest(Long id, Long employeeId) {
        LeaveRequest request = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Leave request not found"));
        if (!request.getEmployeeId().equals(employeeId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "You can cancel only your own leave requests");
        }
        if (!"PENDING".equalsIgnoreCase(request.getApprovalStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Only pending leave requests can be cancelled");
        }
        request.setApprovalStatus("CANCELLED");
        request.setDecisionAt(LocalDateTime.now());
        return repository.save(request);
    }

    private LeaveRequest updateStatus(
            Long id, Long approverId, String status) {

        LeaveRequest request = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Leave request not found"));

        if (!"PENDING".equals(request.getApprovalStatus())) {
            throw new IllegalStateException("Leave request has already been processed");
        }

        if (approverId == null) {
            throw new IllegalArgumentException("Approver ID is required");
        }

        request.setApprovalStatus(status);
        request.setApprovedBy(approverId);
        request.setDecisionAt(LocalDateTime.now());

        return repository.save(request);
    }
}
