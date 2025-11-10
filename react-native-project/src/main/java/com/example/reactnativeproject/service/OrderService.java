package com.example.reactnativeproject.service;

import com.example.reactnativeproject.dto.req.OrderCreationRequest;
import com.example.reactnativeproject.dto.resp.OrderDetailsResponse;
import com.example.reactnativeproject.dto.resp.OrderItemDto;
import com.example.reactnativeproject.entity.Order;
import com.example.reactnativeproject.entity.OrderItem;
import com.example.reactnativeproject.entity.OrderStatus;
import com.example.reactnativeproject.repository.OrderRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductService productService; // Giả định có ProductService để kiểm tra sản phẩm

    /**
     * API 1: Tạo Đơn hàng từ Request (Giả định thông tin giá và sản phẩm là hợp lệ)
     */
    @Transactional
    public Order createOrder(OrderCreationRequest request) {
        // 1. Tính tổng giá trị đơn hàng
        BigDecimal total = request.getItems().stream()
                .map(item -> item.getPrice().multiply(new BigDecimal(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 2. Tạo đối tượng Order
        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setShippingAddress(request.getShippingAddress());
        order.setTotalPrice(total);
        order.setOrderStatus(OrderStatus.PENDING); // Mặc định là PENDING

        // 3. Chuyển đổi OrderItemDto sang OrderItem Entity
        List<OrderItem> orderItems = request.getItems().stream()
                .map(itemDto -> {
                    OrderItem item = new OrderItem();
                    item.setOrder(order); // Liên kết ngược
                    item.setProductId(itemDto.getProductId());
                    item.setQuantity(itemDto.getQuantity());
                    item.setPrice(itemDto.getPrice());
                    return item;
                })
                .collect(Collectors.toList());

        order.setItems(orderItems);

        return orderRepository.save(order);
    }

    /**
     * API 2 & 3: Hiển thị danh sách và Chi tiết Đơn hàng
     */
    public List<Order> getOrdersByStatus(Integer userId, String status) {
        if (status != null) {
            try {
                OrderStatus orderStatus = OrderStatus.valueOf(status.toUpperCase());
                return orderRepository.findByUserIdAndOrderStatus(userId, orderStatus);
            } catch (IllegalArgumentException e) {
                // Xử lý nếu trạng thái không hợp lệ
                throw new IllegalArgumentException("Trạng thái đơn hàng không hợp lệ: " + status);
            }
        }
        // Nếu không có trạng thái, trả về tất cả đơn hàng của user
        return orderRepository.findByUserId(userId);
    }

    public Order getOrderById(Integer orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy đơn hàng với ID: " + orderId));
    }

    /**
     * API 4: Hiển thị tiến độ đơn hàng (Mô phỏng)
     */
    public OrderDetailsResponse getOrderProgress(Integer orderId) {
        Order order = getOrderById(orderId);

        OrderDetailsResponse response = convertToDetailsResponse(order);

        // Logic mô phỏng tiến độ dựa trên trạng thái (Sẽ phức tạp hơn trong thực tế)
        List<String> progress;

        switch (order.getOrderStatus()) {
            case DELIVERED:
                progress = Arrays.asList(
                        "Đã tạo đơn hàng (1 giờ trước)",
                        "Đã xác nhận thanh toán (45 phút trước)",
                        "Đã đóng gói hàng (30 phút trước)",
                        "Đang trên đường giao (15 phút trước)",
                        "Đã giao hàng thành công (Vừa xong)"
                );
                break;
            case PENDING:
                progress = Arrays.asList(
                        "Đã tạo đơn hàng (1 giờ trước)",
                        "Đang chờ xác nhận thanh toán"
                );
                break;
            case CANCELLED:
                progress = Arrays.asList(
                        "Đã tạo đơn hàng",
                        "Đơn hàng đã bị hủy bởi hệ thống/khách hàng"
                );
                break;
            default:
                progress = Arrays.asList("Đang cập nhật tiến độ...");
        }

        response.setProgressHistory(progress);
        return response;
    }

    // Hàm chuyển đổi Entity sang DTO (Cần thiết cho clean code)
    private OrderDetailsResponse convertToDetailsResponse(Order order) {
        OrderDetailsResponse response = new OrderDetailsResponse();
        response.setOrderId(order.getOrderId());
        response.setUserId(order.getUserId());
        response.setTotalPrice(order.getTotalPrice());
        response.setOrderStatus(order.getOrderStatus());
        response.setShippingAddress(order.getShippingAddress());
        response.setCreatedAt(order.getCreatedAt());

        List<OrderItemDto> itemDtos = order.getItems().stream()
                .map(item -> {
                    OrderItemDto dto = new OrderItemDto();
                    dto.setProductId(item.getProductId());
                    dto.setQuantity(item.getQuantity());
                    dto.setPrice(item.getPrice());
                    return dto;
                })
                .collect(Collectors.toList());

        response.setItems(itemDtos);
        return response;
    }
}
