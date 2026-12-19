package com.ezmanager.backend.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.ezmanager.backend.dto.CreateLinkRequest;
import com.ezmanager.backend.dto.LinkResponse;
import com.ezmanager.backend.model.Link;
import com.ezmanager.backend.repository.LinkRepository;

@Service
public class LinkService {

    private final LinkRepository linkRepository;

    public LinkService(LinkRepository linkRepository) {
        this.linkRepository = linkRepository;
    }

    public Page<LinkResponse> getLinks(UUID userId, int page, int size, String name, String category) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        boolean hasName = name != null && !name.isBlank();
        boolean hasCat  = category != null && !category.isBlank();
        if (hasName && hasCat) {
            return linkRepository
                .findByUserIdAndNameContainingIgnoreCaseAndCategoryContainingIgnoreCase(userId, name, category, pageable)
                .map(LinkResponse::new);
        } else if (hasName) {
            return linkRepository
                .findByUserIdAndNameContainingIgnoreCase(userId, name, pageable)
                .map(LinkResponse::new);
        } else if (hasCat) {
            return linkRepository
                .findByUserIdAndCategoryContainingIgnoreCase(userId, category, pageable)
                .map(LinkResponse::new);
        } else {
            return linkRepository.findByUserId(userId, pageable).map(LinkResponse::new);
        }
    }

    public LinkResponse getLinkById(UUID id, UUID userId) {
        Link link = linkRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Link non trovato"));
        if (!link.getUserId().equals(userId)) throw new RuntimeException("Non autorizzato");
        return new LinkResponse(link);
    }

    public LinkResponse createLink(CreateLinkRequest dto, UUID userId) {
        Link link = new Link();
        link.setUserId(userId);
        link.setName(dto.getName());
        link.setUrl(dto.getUrl());
        link.setCategory(dto.getCategory());
        link.setCreatedAt(LocalDateTime.now());
        return new LinkResponse(linkRepository.save(link));
    }

    public LinkResponse updateLink(UUID id, CreateLinkRequest dto, UUID userId) {
        Link link = linkRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Link non trovato"));
        if (!link.getUserId().equals(userId)) throw new RuntimeException("Non autorizzato");
        link.setName(dto.getName());
        link.setUrl(dto.getUrl());
        link.setCategory(dto.getCategory());
        return new LinkResponse(linkRepository.save(link));
    }

    public void deleteLink(UUID id, UUID userId) {
        Link link = linkRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Link non trovato"));
        if (!link.getUserId().equals(userId)) throw new RuntimeException("Non autorizzato");
        linkRepository.deleteById(id);
    }
}
