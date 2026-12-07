package com.mobilemart.controller;
import com.mobilemart.repository.ProductRepository;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api")
public class ProductController { private final ProductRepository repo; public ProductController(ProductRepository repo){this.repo=repo;} @GetMapping("/products") public Object products(){return repo.findAll();} @GetMapping("/brands") public Object brands(){return repo.brands();} }
