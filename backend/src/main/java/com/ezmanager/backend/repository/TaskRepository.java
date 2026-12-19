package com.ezmanager.backend.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ezmanager.backend.model.Task;

public interface TaskRepository extends JpaRepository<Task, UUID>{
    Page<Task> findByUserId(UUID userId, Pageable pageable);
    Page<Task> findByUserIdAndDate(UUID userId, LocalDate date, Pageable pageable);

    Page<Task> findByUserIdAndDateBetween(UUID userId, LocalDate startDate, LocalDate endDate, Pageable pageable);

    @Query("SELECT DISTINCT t.date FROM Task t WHERE t.userId = :userId AND t.date >= :start AND t.date <= :end")
    List<LocalDate> findActiveDatesByUserIdBetween(
        @Param("userId") UUID userId,
        @Param("start") LocalDate start,
        @Param("end") LocalDate end
    );
}
