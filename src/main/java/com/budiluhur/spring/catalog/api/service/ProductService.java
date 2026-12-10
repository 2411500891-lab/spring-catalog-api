package com.budiluhur.spring.catalog.api.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.budiluhur.spring.catalog.api.dto.ProductCreateRequest;
import com.budiluhur.spring.catalog.api.exception.ResourceNotFoundException;
import com.budiluhur.spring.catalog.api.model.Product;
import com.budiluhur.spring.catalog.api.repository.ProductRepository;

@Service
public class ProductService {
    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Produk dengan ID '" + id + "' tidak ditemukan!"));
    }

    public Product createProduct(ProductCreateRequest request) {
        Product product = new Product();
        product.setId(request.getId());
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(String id, ProductCreateRequest request) {
        Product existing = getProductById(id);
        String newId = request.getId();

        if (!id.equals(newId)) {
            if (productRepository.existsById(newId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "ID produk '" + newId + "' sudah dipakai");
            }
            productRepository.delete(existing);
            Product moved = new Product();
            moved.setId(newId);
            moved.setName(request.getName());
            moved.setPrice(request.getPrice());
            return productRepository.save(moved);
        }

        existing.setName(request.getName());
        existing.setPrice(request.getPrice());
        return productRepository.save(existing);
    }

    public void deleteProduct(String id) {
        Product existing = getProductById(id);
        productRepository.delete(existing);
    }
}