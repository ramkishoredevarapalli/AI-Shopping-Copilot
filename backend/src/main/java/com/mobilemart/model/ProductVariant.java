package com.mobilemart.model;
import java.math.BigDecimal;
import java.time.Instant;
public record ProductVariant(Long id, Long productId, Integer ramGb, Integer storageGb, BigDecimal currentPrice, BigDecimal originalPrice, String currency, String availability, String priceSourceUrl, Instant priceVerifiedAt) {}
