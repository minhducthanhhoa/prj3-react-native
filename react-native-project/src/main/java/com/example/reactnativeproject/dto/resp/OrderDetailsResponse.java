package com.example.reactnativeproject.dto.resp;

import com.example.reactnativeproject.entity.OrderStatus;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderDetailsResponse {
    private Integer orderId;
    private Integer userId;
    private BigDecimal totalPrice;
    private OrderStatus orderStatus;
    private String shippingAddress;
    private LocalDateTime createdAt;
    private List<OrderItemDto> items;

    // Thêm trường để mô phỏng tiến độ (dùng cho API hiển thị tiến độ)
    private List<String> progressHistory;
}
