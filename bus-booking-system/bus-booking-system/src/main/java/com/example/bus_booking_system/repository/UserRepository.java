
package com.example.bus_booking_system.repository;

import com.example.bus_booking_system.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import com.example.bus_booking_system.model.Role;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
    
    boolean existsByRole(Role role);

}
