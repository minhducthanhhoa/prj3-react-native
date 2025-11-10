package com.example.reactnativeproject.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer orderId; // order_id

    @Column(name = "user_id", nullable = false)
    private Integer userId; // user_id (Khóa ngoại đến users)

    @Column(name = "total_price", nullable = false)
    private BigDecimal totalPrice; // total_price

    @Enumerated(EnumType.STRING)
    @Column(name = "order_status", nullable = false)
    private OrderStatus orderStatus = OrderStatus.PENDING; // order_status

    @Column(name = "shipping_address", columnDefinition = "TEXT")
    private String shippingAddress; // shipping_address

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now(); // created_at

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now(); // updated_at

    // Mối quan hệ 1-N với OrderItem
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items;
}
