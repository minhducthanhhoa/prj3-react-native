package com.example.reactnativeproject.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "order_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer orderItemId; // order_item_id

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order; // order_id (Khóa ngoại đến orders)

    @Column(name = "product_id", nullable = false)
    private Integer productId; // product_id (Khóa ngoại đến products)

    @Column(name = "quantity", nullable = false)
    private Integer quantity; // quantity

    @Column(name = "price", nullable = false)
    private BigDecimal price; // price (Giá tại thời điểm đặt hàng)
}
