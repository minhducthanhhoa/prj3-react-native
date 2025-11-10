package com.example.reactnativeproject.controller;

import com.example.reactnativeproject.dto.req.AddToCartRequest;
import com.example.reactnativeproject.dto.resp.CartDto;
import com.example.reactnativeproject.security.principal.UserPrinciple;
import com.example.reactnativeproject.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/carts")
public class CartController {
    @Autowired
    private CartService cartService;

    private Integer getCurrentUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserPrinciple) {
            return ((UserPrinciple) principal).getUserId(); // Lấy ID từ đối tượng Principal
        }
        throw new IllegalStateException("User not authenticated.");
    }

    // --- API 1 & 3: THÊM SẢN PHẨM HOẶC CẬP NHẬT SỐ LƯỢNG ---
    // POST: /api/v1/carts
    @PostMapping
    public ResponseEntity<CartDto> addOrUpdateItem(@Valid @RequestBody AddToCartRequest request) {
        Integer userId = getCurrentUserId();
        CartDto updatedCart = cartService.addOrUpdateProduct(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(updatedCart);
    }

    // --- API 2: XEM DANH SÁCH SẢN PHẨM TRONG GIỎ HÀNG ---
    // GET: /api/v1/carts
    @GetMapping
    public ResponseEntity<CartDto> getCart() {
        Integer userId = getCurrentUserId();
        CartDto cart = cartService.getCartDetails(userId);
        return ResponseEntity.ok(cart);
    }

    // --- API 4 (Xóa một mục): XÓA MỘT SẢN PHẨM KHỎI GIỎ HÀNG ---
    // DELETE: /api/v1/carts/item/{cartItemId}
    @DeleteMapping("/item/{cartItemId}")
    public ResponseEntity<Void> removeCartItem(@PathVariable Integer cartItemId) {
        Integer userId = getCurrentUserId();
        cartService.removeCartItem(userId, cartItemId);
        return ResponseEntity.noContent().build();
    }

    // --- API 4 (Xóa tất cả): XÓA TOÀN BỘ GIỎ HÀNG ---
    // DELETE: /api/v1/carts/clear
    @DeleteMapping("/clear")
    public ResponseEntity<Void> clearCart() {
        Integer userId = getCurrentUserId();
        cartService.clearCart(userId);
        return ResponseEntity.noContent().build();
    }
}
