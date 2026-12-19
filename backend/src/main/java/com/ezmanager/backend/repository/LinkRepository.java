package com.ezmanager.backend.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.ezmanager.backend.model.Link;

public interface LinkRepository extends JpaRepository<Link, UUID> {

    Page<Link> findByUserId(UUID userId, Pageable pageable);

    Page<Link> findByUserIdAndNameContainingIgnoreCase(
        UUID userId, String name, Pageable pageable);

    Page<Link> findByUserIdAndCategoryContainingIgnoreCase(
        UUID userId, String category, Pageable pageable);

    Page<Link> findByUserIdAndNameContainingIgnoreCaseAndCategoryContainingIgnoreCase(
        UUID userId, String name, String category, Pageable pageable);
}
