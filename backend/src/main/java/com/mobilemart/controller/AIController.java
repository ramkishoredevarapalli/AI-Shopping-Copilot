package com.mobilemart.controller;
import com.mobilemart.dto.RecommendationResponse;
import com.mobilemart.model.RecommendationRequest;
import com.mobilemart.service.RecommendationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/ai")
public class AIController { private final RecommendationService service; public AIController(RecommendationService service){this.service=service;} @PostMapping({"/recommend","/compare"}) public RecommendationResponse recommend(@Valid @RequestBody RecommendationRequest request){return service.recommend(request);} }
