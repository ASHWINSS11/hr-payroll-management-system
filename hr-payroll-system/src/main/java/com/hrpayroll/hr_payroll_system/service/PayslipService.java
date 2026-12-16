
package com.hrpayroll.hr_payroll_system.service;

import com.hrpayroll.hr_payroll_system.entity.Employee;
import com.hrpayroll.hr_payroll_system.entity.PayrollRecord;
import com.hrpayroll.hr_payroll_system.entity.Payslip;
import com.hrpayroll.hr_payroll_system.repository.EmployeeRepository;
import com.hrpayroll.hr_payroll_system.repository.PayslipRepository;
import com.hrpayroll.hr_payroll_system.repository.PayrollRecordRepository;

import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;

@Service
public class PayslipService {

    private final PayslipRepository payslipRepository;
    private final PayrollRecordRepository payrollRepository;
    private final EmployeeRepository employeeRepository;

    private final Path payslipDirectory;

    public PayslipService(
            PayslipRepository payslipRepository,
            PayrollRecordRepository payrollRepository,
            EmployeeRepository employeeRepository,
            @Value("${app.payslip.storage-dir}") String storageDirectory) {

        this.payslipRepository = payslipRepository;
        this.payrollRepository = payrollRepository;
        this.employeeRepository = employeeRepository;
        this.payslipDirectory = Paths.get(storageDirectory)
                .toAbsolutePath()
                .normalize();
    }

    public List<Payslip> getAllPayslips() {
        return payslipRepository.findAll();
    }

    public Payslip getPayslipById(Long id) {
        return payslipRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Payslip not found"));
    }

    // GENERATE OR REGENERATE PAYSLIP PDF
    public Payslip generatePayslip(Long payrollId) {

        PayrollRecord payroll = payrollRepository.findById(payrollId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Payroll record not found"));

        Employee employee = employeeRepository.findById(
                payroll.getEmployeeId()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Employee not found"));

        // Reuse existing payslip to prevent duplicates.
        Payslip payslip = payslipRepository.findByPayrollId(payrollId)
                .orElseGet(() -> {
                    Payslip newPayslip = new Payslip();

                    newPayslip.setPayrollId(payrollId);
                    newPayslip.setPayslipNumber(
                            "PAYSLIP-" + payrollId + "-"
                                    + System.currentTimeMillis()
                    );
                    newPayslip.setGeneratedDate(LocalDate.now());

                    return newPayslip;
                });

        String fileName = payslip.getPayslipNumber() + ".pdf";
        Path filePath = resolvePayslipPath(fileName);

        try {
            Files.createDirectories(payslipDirectory);

            // Generate a fresh PDF using the HTML template.
            byte[] pdfBytes = createPayslipPdf(
                    employee, payroll, payslip
            );

            Files.write(filePath, pdfBytes);

            // Store a portable filename key; resolve it beneath the configured
            // storage directory when serving downloads.
            payslip.setFilePath(fileName);

            return payslipRepository.save(payslip);

        } catch (Exception exception) {
            throw new RuntimeException(
                    "Unable to generate payslip PDF: "
                            + exception.getMessage(),
                    exception
            );
        }
    }

    // DOWNLOAD PAYSLIP PDF
    public byte[] downloadPayslip(Long payslipId) {

        Payslip payslip = getPayslipById(payslipId);

        if (payslip.getFilePath() == null ||
                payslip.getFilePath().isBlank()) {

            throw new RuntimeException(
                    "Payslip PDF is not available. Generate it first."
            );
        }

        try {
            Path path = resolvePayslipPath(payslip.getFilePath());

            if (!Files.exists(path) || !Files.isRegularFile(path)) {
                throw new RuntimeException(
                        "Payslip PDF file not found on server."
                );
            }

            return Files.readAllBytes(path);

        } catch (IOException exception) {
            throw new RuntimeException(
                    "Unable to read payslip PDF.",
                    exception
            );
        }
    }

    private Path resolvePayslipPath(String savedPath) {
        if (savedPath == null || savedPath.isBlank()) {
            throw new RuntimeException("Payslip PDF path is invalid.");
        }

        Path storedPath;
        try {
            storedPath = Paths.get(savedPath).normalize();
        } catch (RuntimeException exception) {
            throw new RuntimeException("Payslip PDF path is invalid.", exception);
        }

        Path fileName = storedPath.getFileName();
        if (fileName == null || fileName.toString().isBlank()) {
            throw new RuntimeException("Payslip PDF path is invalid.");
        }

        Path resolvedPath = payslipDirectory.resolve(fileName).normalize();
        if (!resolvedPath.startsWith(payslipDirectory)) {
            throw new RuntimeException("Payslip PDF path is invalid.");
        }
        return resolvedPath;
    }

    // CREATE PDF FROM HTML
    private byte[] createPayslipPdf(
            Employee employee,
            PayrollRecord payroll,
            Payslip payslip
    ) throws Exception {

        String html = createPayslipHtml(employee, payroll, payslip);

        try (ByteArrayOutputStream output =
                     new ByteArrayOutputStream()) {

            PdfRendererBuilder builder = new PdfRendererBuilder();

            builder.useFastMode();
            builder.withHtmlContent(html, null);
            builder.toStream(output);
            builder.run();

            return output.toByteArray();
        }
    }

    // PROFESSIONAL HTML PAYSLIP TEMPLATE
    private String createPayslipHtml(
            Employee employee,
            PayrollRecord payroll,
            Payslip payslip
    ) {

        String fullName = (
                employee.getFirstName() + " " +
                        (employee.getLastName() == null
                                ? "" : employee.getLastName())
        ).trim();

        String monthName = Month.of(payroll.getPayrollMonth())
                .getDisplayName(TextStyle.FULL, Locale.ENGLISH);

        StringBuilder html = new StringBuilder();

        html.append("""
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8"/>
                    <style>
                        @page {
                            size: A4;
                            margin: 28px;
                        }

                        body {
                            font-family: Helvetica, Arial, sans-serif;
                            color: #263247;
                            font-size: 11px;
                            margin: 0;
                        }

                        .header {
                            background-color: #172554;
                            color: white;
                            padding: 25px;
                        }

                        .company {
                            font-size: 22px;
                            font-weight: bold;
                            margin-bottom: 8px;
                        }

                        .subtitle {
                            font-size: 11px;
                            color: #dbeafe;
                        }

                        .document-title {
                            margin-top: 25px;
                            font-size: 18px;
                            font-weight: bold;
                            color: #172554;
                        }

                        .period {
                            color: #64748b;
                            margin-top: 5px;
                        }

                        .section-title {
                            font-size: 12px;
                            font-weight: bold;
                            color: #172554;
                            margin-top: 24px;
                            margin-bottom: 10px;
                        }

                        table {
                            width: 100%;
                            border-collapse: collapse;
                        }

                        .details td {
                            padding: 9px;
                            border: 1px solid #e2e8f0;
                        }

                        .details .label {
                            color: #64748b;
                            width: 25%;
                        }

                        .salary th {
                            background-color: #eff6ff;
                            color: #172554;
                            text-align: left;
                            padding: 12px;
                            border-bottom: 1px solid #cbd5e1;
                        }

                        .salary td {
                            padding: 12px;
                            border-bottom: 1px solid #e2e8f0;
                        }

                        .amount {
                            text-align: right;
                        }

                        .summary td {
                            padding: 10px;
                        }

                        .net {
                            background-color: #172554;
                            color: white;
                            font-weight: bold;
                            font-size: 15px;
                        }

                        .footer {
                            margin-top: 35px;
                            padding-top: 15px;
                            border-top: 1px solid #cbd5e1;
                            text-align: center;
                            color: #64748b;
                            font-size: 9px;
                        }
                    </style>
                </head>
                <body>
                """);

        html.append("""
                <div class="header">
                    <div class="company">HR PAYROLL MANAGEMENT SYSTEM</div>
                    <div class="subtitle">
                        Employee Salary Statement
                    </div>
                </div>

                <div class="document-title">PAYSLIP</div>
                """);

        html.append("<div class='period'>Salary Period: ")
                .append(escapeHtml(monthName))
                .append(" ")
                .append(payroll.getPayrollYear())
                .append("</div>");

        // Payslip details
        html.append("""
                <div class="section-title">PAYSLIP DETAILS</div>
                <table class="details">
                    <tr>
                        <td class="label">Payslip Number</td>
                        <td>
                """)
                .append(escapeHtml(payslip.getPayslipNumber()))
                .append("""
                        </td>
                        <td class="label">Generated Date</td>
                        <td>
                """)
                .append(escapeHtml(String.valueOf(
                        payslip.getGeneratedDate())))
                .append("""
                        </td>
                    </tr>
                </table>
                """);

        // Employee details
        html.append("""
                <div class="section-title">EMPLOYEE INFORMATION</div>
                <table class="details">
                    <tr>
                        <td class="label">Employee Name</td>
                        <td>
                """)
                .append(escapeHtml(fullName))
                .append("""
                        </td>
                        <td class="label">Employee ID</td>
                        <td>
                """)
                .append(escapeHtml(String.valueOf(
                        employee.getEmployeeId())))
                .append("""
                        </td>
                    </tr>
                    <tr>
                        <td class="label">Employee Code</td>
                        <td>
                """)
                .append(escapeHtml(employee.getEmployeeCode()))
                .append("""
                        </td>
                        <td class="label">Email</td>
                        <td>
                """)
                .append(escapeHtml(employee.getEmail()))
                .append("""
                        </td>
                    </tr>
                </table>
                """);

        // Salary breakdown
        html.append("""
                <div class="section-title">SALARY BREAKDOWN</div>

                <table class="salary">
                    <tr>
                        <th>DESCRIPTION</th>
                        <th class="amount">AMOUNT (INR)</th>
                    </tr>
                """);

        appendSalaryRow(html, "Basic Salary",
                payroll.getBasicSalary());

        appendSalaryRow(html, "House Rent Allowance (HRA)",
                payroll.getHra());

        appendSalaryRow(html, "Other Allowances",
                payroll.getAllowances());

        html.append("""
                </table>

                <div class="section-title">SALARY SUMMARY</div>

                <table class="details summary">
                """);

        appendSummaryRow(html, "Gross Salary",
                payroll.getGrossSalary());

        appendSummaryRow(html, "Total Deductions",
                payroll.getDeductions());

        html.append("""
                    <tr class="net">
                        <td>NET SALARY</td>
                        <td class="amount">
                """)
                .append("INR ")
                .append(formatMoney(payroll.getNetSalary()))
                .append("""
                        </td>
                    </tr>
                </table>
                """);

        html.append("""
                <div class="section-title">PAYMENT INFORMATION</div>
                <table class="details">
                    <tr>
                        <td class="label">Payroll Status</td>
                        <td>
                """)
                .append(escapeHtml(String.valueOf(
                        payroll.getPayrollStatus())))
                .append("""
                        </td>
                    </tr>
                </table>

                <div class="footer">
                    This is a computer-generated payslip.
                    <br/>
                    No signature is required.
                    <br/><br/>
                    HR Payroll Management System
                </div>

                </body>
                </html>
                """);

        return html.toString();
    }

    // ADD SALARY TABLE ROW
    private void appendSalaryRow(
            StringBuilder html,
            String label,
            BigDecimal amount
    ) {

        html.append("<tr><td>")
                .append(escapeHtml(label))
                .append("</td><td class='amount'>INR ")
                .append(formatMoney(amount))
                .append("</td></tr>");
    }

    // ADD SUMMARY TABLE ROW
    private void appendSummaryRow(
            StringBuilder html,
            String label,
            BigDecimal amount
    ) {

        html.append("<tr><td>")
                .append(escapeHtml(label))
                .append("</td><td class='amount'>INR ")
                .append(formatMoney(amount))
                .append("</td></tr>");
    }

    // FORMAT MONEY
    private String formatMoney(BigDecimal amount) {

        return String.format(
                Locale.US,
                "%,.2f",
                amount == null ? BigDecimal.ZERO : amount
        );
    }

    // ESCAPE HTML VALUES
    private String escapeHtml(String value) {

        if (value == null) {
            return "";
        }

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
