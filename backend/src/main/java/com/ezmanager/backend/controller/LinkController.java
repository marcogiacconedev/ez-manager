package com.ezmanager.backend.controller;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ezmanager.backend.dto.CreateLinkRequest;
import com.ezmanager.backend.dto.LinkResponse;
import com.ezmanager.backend.service.LinkService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/links")
public class LinkController {

    private final LinkService linkService;

    public LinkController(LinkService linkService) {
        this.linkService = linkService;
    }

    @GetMapping
    public ResponseEntity<Page<LinkResponse>> getLinks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(linkService.getLinks(UUID.fromString(userId), page, size, name, category));
    }

    @GetMapping("/{id}")
    public ResponseEntity<LinkResponse> getLinkById(
            @PathVariable UUID id,
            @AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(linkService.getLinkById(id, UUID.fromString(userId)));
    }

    @PostMapping
    public ResponseEntity<LinkResponse> createLink(
            @Valid @RequestBody CreateLinkRequest dto,
            @AuthenticationPrincipal String userId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(linkService.createLink(dto, UUID.fromString(userId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LinkResponse> updateLink(
            @PathVariable UUID id,
            @Valid @RequestBody CreateLinkRequest dto,
            @AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(linkService.updateLink(id, dto, UUID.fromString(userId)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLink(
            @PathVariable UUID id,
            @AuthenticationPrincipal String userId) {
        linkService.deleteLink(id, UUID.fromString(userId));
        return ResponseEntity.noContent().build();
    }
}
