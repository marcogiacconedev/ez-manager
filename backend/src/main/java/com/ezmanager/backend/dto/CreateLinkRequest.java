package com.ezmanager.backend.dto;

import jakarta.validation.constraints.NotBlank;

public class CreateLinkRequest {

    @NotBlank(message = "Il nome del link è obbligatorio")
    private String name;

    @NotBlank(message = "L'url è obbligatorio")
    private String url;

    private String category;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}
