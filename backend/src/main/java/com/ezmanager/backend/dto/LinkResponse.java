package com.ezmanager.backend.dto;

import java.time.LocalDateTime;
import java.util.UUID;

import com.ezmanager.backend.model.Link;

public class LinkResponse {

    private UUID id;
    private String name;
    private String url;
    private String category;
    private LocalDateTime createdAt;

    public LinkResponse(Link link) {
        this.id = link.getId();
        this.name = link.getName();
        this.url = link.getUrl();
        this.category = link.getCategory();
        this.createdAt = link.getCreatedAt();
    }

    public UUID getId() { return id; }
    public String getName() { return name; }
    public String getUrl() { return url; }
    public String getCategory() { return category; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
