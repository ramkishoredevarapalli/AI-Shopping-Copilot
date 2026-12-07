package com.mobilemart.model;
import java.math.BigDecimal;
import java.time.LocalDate;
public record MobilePhone(Long id, String brand, String modelName, String description, String processor, String gpu, String displayType, BigDecimal displaySize, Integer refreshRate, String rearCamera, String frontCamera, Integer batteryMah, Integer chargingWatts, String operatingSystem, String softwareSupport, String imageUrl, String specSourceUrl, LocalDate lastVerifiedDate, Double gamingBenchmark, Double cameraBenchmark, Double batteryBenchmark) {}
