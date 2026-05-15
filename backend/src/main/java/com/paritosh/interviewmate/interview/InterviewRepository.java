package com.paritosh.interviewmate.interview;

import com.paritosh.interviewmate.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InterviewRepository extends JpaRepository<Interview, UUID> {
    List<Interview> findByUserOrderByCreatedAtDesc(User user);
    Optional<Interview> findByIdAndUser(UUID id, User user);
}
