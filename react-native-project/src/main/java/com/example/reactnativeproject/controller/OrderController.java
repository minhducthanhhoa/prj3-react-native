package com.example.reactnativeproject.controller;

import com.example.reactnativeproject.dto.req.OrderCreationRequest;
import com.example.reactnativeproject.dto.resp.OrderDetailsResponse;
import com.example.reactnativeproject.entity.Order;
import com.example.reactnativeproject.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // --- API 1: Tạo Đơn hàng ---
    // POST /api/v1/orders
    @PostMapping
    public ResponseEntity<Order> createOrder(@Valid @RequestBody OrderCreationRequest request) {
        // NOTE: Trong môi trường thực tế, userId sẽ được lấy từ SecurityContext
        // Long authenticatedUserId = getAuthenticatedUserId();
        // request.setUserId(authenticatedUserId);

        Order newOrder = orderService.createOrder(request);
        return new ResponseEntity<>(newOrder, HttpStatus.CREATED);
    }

    // --- API 2: Hiển thị và Lọc Danh sách Đơn hàng ---
    // GET /api/v1/orders?userId=1&status=PENDING
    @GetMapping
    public ResponseEntity<List<Order>> getOrders(
            @RequestParam Integer userId, // Giả định userId được truyền vào, hoặc lấy từ Security
            @RequestParam(required = false) String status) {

        List<Order> orders = orderService.getOrdersByStatus(userId, status);
        return ResponseEntity.ok(orders);
    }

    // --- API 3: Hiển thị Chi tiết Đơn hàng ---
    // GET /api/v1/orders/{orderId}
    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderDetails(@PathVariable Integer orderId) {
        Order order = orderService.getOrderById(orderId);
        return ResponseEntity.ok(order);
    }

    // --- API 4: Hiển thị Tiến độ Đơn hàng ---
    // GET /api/v1/orders/{orderId}/progress
    @GetMapping("/{orderId}/progress")
    public ResponseEntity<OrderDetailsResponse> getOrderProgress(@PathVariable Integer orderId) {
        OrderDetailsResponse response = orderService.getOrderProgress(orderId);
        return ResponseEntity.ok(response);
    }
}
