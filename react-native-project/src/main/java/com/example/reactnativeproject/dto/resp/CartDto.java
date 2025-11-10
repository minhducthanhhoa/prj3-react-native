package com.example.reactnativeproject.dto.resp;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CartDto {
    private Integer cartId;
    private List<CartItemDto> items;
    private BigDecimal totalAmount;
    private int totalItems;
}
