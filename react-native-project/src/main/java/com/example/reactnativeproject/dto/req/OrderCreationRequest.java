package com.example.reactnativeproject.dto.req;

import com.example.reactnativeproject.dto.resp.OrderItemDto;
import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

@Data
public class OrderCreationRequest {

    // Giả sử userId được lấy từ JWT/SecurityContext, nhưng vẫn cần để test/debug
    @NotNull(message = "User ID không được để trống")
    private Integer userId;

    @NotBlank(message = "Địa chỉ giao hàng không được để trống")
    private String shippingAddress;

    @NotNull(message = "Chi tiết sản phẩm không được để trống")
    @Size(min = 1, message = "Đơn hàng phải có ít nhất một sản phẩm")
    private List<OrderItemDto> items;
}
