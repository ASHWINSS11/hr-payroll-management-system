
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.PayrollRecord;
import com.hrpayroll.hr_payroll_system.entity.EmployeeSalary;
import com.hrpayroll.hr_payroll_system.repository.PayrollRecordRepository;
import com.hrpayroll.hr_payroll_system.repository.EmployeeSalaryRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;

@Service
public class PayrollRecordService {

    private final PayrollRecordRepository repository;
    private final EmployeeSalaryRepository salaryRepository;

    public PayrollRecordService(
            PayrollRecordRepository repository,
            EmployeeSalaryRepository salaryRepository) {
        this.repository = repository;
        this.salaryRepository = salaryRepository;
    }

    public List<PayrollRecord> getAllPayrolls() {
        return repository.findAll();
    }

    public List<PayrollRecord> getPayrollByEmployee(Long employeeId) {
        return repository.findByEmployeeId(employeeId);
    }

    public PayrollRecord generatePayroll(PayrollRecord payroll) {

        if (payroll.getEmployeeId() == null ||
                payroll.getPayrollMonth() == null ||
                payroll.getPayrollYear() == null) {
            throw new IllegalArgumentException("Employee ID, month and year are required");
        }

        int month = payroll.getPayrollMonth();
        int year = payroll.getPayrollYear();

        if (month < 1 || month > 12) {
            throw new IllegalArgumentException("Payroll month must be between 1 and 12");
        }

        YearMonth period = YearMonth.of(year, month);
        LocalDate monthStart = period.atDay(1);
        LocalDate monthEnd = period.atEndOfMonth();

        if (repository.existsByEmployeeIdAndPayrollMonthAndPayrollYear(
                payroll.getEmployeeId(), month, year)) {
            throw new IllegalStateException("Payroll already generated for this employee and month");
        }

        EmployeeSalary assignedSalary = salaryRepository
                .findByEmployeeId(payroll.getEmployeeId())
                .stream()
                .filter(s -> !s.getEffectiveFrom().isAfter(monthEnd))
                .filter(s -> s.getEffectiveTo() == null ||
                        !s.getEffectiveTo().isBefore(monthStart))
                .max(Comparator.comparing(EmployeeSalary::getEffectiveFrom))
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "No applicable salary found for this employee"));

        BigDecimal basic = assignedSalary.getBasicSalary();

        BigDecimal hra = payroll.getHra() == null
                ? BigDecimal.ZERO : payroll.getHra();

        BigDecimal allowances = payroll.getAllowances() == null
                ? BigDecimal.ZERO : payroll.getAllowances();

        BigDecimal deductions = payroll.getDeductions() == null
                ? BigDecimal.ZERO : payroll.getDeductions();

        if (hra.signum() < 0 || allowances.signum() < 0 ||
                deductions.signum() < 0) {
            throw new IllegalArgumentException("HRA, allowances and deductions cannot be negative");
        }

        BigDecimal gross = basic.add(hra).add(allowances)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal net = gross.subtract(deductions)
                .setScale(2, RoundingMode.HALF_UP);

        if (net.signum() < 0) {
            throw new IllegalArgumentException("Deductions cannot exceed gross salary");
        }

        payroll.setBasicSalary(basic);
        payroll.setHra(hra);
        payroll.setAllowances(allowances);
        payroll.setDeductions(deductions);
        payroll.setGrossSalary(gross);
        payroll.setNetSalary(net);
        payroll.setPayrollStatus("GENERATED");

        return repository.save(payroll);
    }
}
