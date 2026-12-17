
package com.hrpayroll.hr_payroll_system.repository;

import com.hrpayroll.hr_payroll_system.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByUsername(String username);

    boolean existsByEmployeeId(Long employeeId);

    Optional<User> findByUsername(String username);

    Optional<User> findByEmployeeId(Long employeeId);

    @Query("select count(u) from User u where u.active = true and " +
            "upper(u.role) in ('ADMIN', 'ROLE_ADMIN')")
    long countActiveAdministrators();
}
