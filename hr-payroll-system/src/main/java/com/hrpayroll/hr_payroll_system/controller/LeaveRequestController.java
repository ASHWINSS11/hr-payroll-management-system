
package com.hrpayroll.hr_payroll_system.controller;

import com.hrpayroll.hr_payroll_system.entity.LeaveRequest;
import com.hrpayroll.hr_payroll_system.service.LeaveRequestService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
@CrossOrigin
public class LeaveRequestController {

    private final LeaveRequestService service;

    public LeaveRequestController(LeaveRequestService service) {
        this.service = service;
    }

    @GetMapping
    public List<LeaveRequest> getAllRequests() {
        return service.getAllRequests();
    }

    @GetMapping("/employee/{employeeId}")
    public List<LeaveRequest> getRequestsByEmployee(
            @PathVariable Long employeeId) {
        return service.getRequestsByEmployee(employeeId);
    }

    @PostMapping
    public LeaveRequest applyLeave(@RequestBody LeaveRequest request) {
        return service.applyLeave(request);
    }

    @PutMapping("/{id}/approve")
    public LeaveRequest approveLeave(
            @PathVariable Long id,
            @RequestParam Long approverId) {
        return service.approveLeave(id, approverId);
    }

    @PutMapping("/{id}/reject")
    public LeaveRequest rejectLeave(
            @PathVariable Long id,
            @RequestParam Long approverId) {
        return service.rejectLeave(id, approverId);
    }
}
