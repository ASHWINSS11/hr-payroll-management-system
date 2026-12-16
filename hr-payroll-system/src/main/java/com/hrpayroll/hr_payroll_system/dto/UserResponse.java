
package com.hrpayroll.hr_payroll_system.dto;

public class UserResponse {

    private Long userId;
    private Long employeeId;
    private String username;
    private String role;
    private Boolean active;

    public UserResponse(Long userId, Long employeeId,
                        String username, String role,
                        Boolean active) {
        this.userId = userId;
        this.employeeId = employeeId;
        this.username = username;
        this.role = role;
        this.active = active;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }

    public Boolean getActive() {
        return active;
    }
}
