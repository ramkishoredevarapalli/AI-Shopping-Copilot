package com.mobilemart.dto;
import com.mobilemart.model.MobilePhone;
import com.mobilemart.model.ProductVariant;
import java.util.List;
public record ProductRecommendation(MobilePhone product, ProductVariant variant, double matchScore, String explanation, List<String> evidence, List<String> pros, List<String> cons) {}
