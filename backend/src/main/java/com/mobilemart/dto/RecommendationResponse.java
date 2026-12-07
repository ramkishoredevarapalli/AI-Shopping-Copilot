package com.mobilemart.dto;
import com.mobilemart.model.MobilePhone;
import com.mobilemart.model.ProductVariant;
import java.util.List;
public record RecommendationResponse(String interpretation, List<ProductRecommendation> recommendations, List<String> warnings) {}
