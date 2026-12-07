package com.mobilemart.model;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
public record RecommendationRequest(@NotBlank @Size(max=1200) String prompt, String currency, Integer maxResults) {}
