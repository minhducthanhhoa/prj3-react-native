package com.example.reactnativeproject.dto.resp;

import lombok.Data;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

@Data
public class OrderItemDto {
    @NotNull
    private Integer productId;

    @Min(value = 1, message = "Số lượng phải lớn hơn 0")
    private Integer quantity;

    @NotNull
    private BigDecimal price; // Giá bán tại thời điểm đặt hàng
}
