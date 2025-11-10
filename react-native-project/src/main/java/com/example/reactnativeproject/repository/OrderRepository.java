package com.example.reactnativeproject.repository;

import com.example.reactnativeproject.entity.Order;
import com.example.reactnativeproject.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Integer> {

    // API lọc đơn hàng theo trạng thái
    List<Order> findByOrderStatus(OrderStatus status);

    // Tìm đơn hàng của một người dùng theo trạng thái
    List<Order> findByUserIdAndOrderStatus(Integer userId, OrderStatus status);

    // Tìm tất cả đơn hàng của một người dùng
    List<Order> findByUserId(Integer userId);
}
