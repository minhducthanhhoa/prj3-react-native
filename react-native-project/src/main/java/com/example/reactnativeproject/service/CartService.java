package com.example.reactnativeproject.service;

import com.example.reactnativeproject.dto.req.AddToCartRequest;
import com.example.reactnativeproject.dto.resp.CartDto;
import com.example.reactnativeproject.dto.resp.CartItemDto;
import com.example.reactnativeproject.entity.Cart;
import com.example.reactnativeproject.entity.CartItem;
import com.example.reactnativeproject.entity.Product;
import com.example.reactnativeproject.exception.CustomException;
import com.example.reactnativeproject.repository.CartItemRepository;
import com.example.reactnativeproject.repository.CartRepository;
import com.example.reactnativeproject.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired; // Thay thế @RequiredArgsConstructor
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional; // Giữ lại cho những phương thức thay đổi DB

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CartService {
    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    // --- Phương thức tìm/tạo Giỏ hàng (Internal) ---
    private Cart getOrCreateCart(Integer userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUserId(userId);
                    return cartRepository.save(newCart);
                });
    }

    // --- API 1: THÊM SẢN PHẨM VÀO GIỎ HÀNG / CẬP NHẬT SỐ LƯỢNG ---
    @Transactional
    public CartDto addOrUpdateProduct(Integer userId, AddToCartRequest request) {

        // 1. Lấy hoặc tạo Giỏ hàng cho người dùng
        Cart cart = getOrCreateCart(userId);

        // 2. Tìm Product và lấy giá hiện tại
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new CustomException("Sản phẩm không tồn tại.")); // Dùng CustomException cho lỗi nghiệp vụ

        // =========================================================================
        // 🌟 BƯỚC MỚI: KIỂM TRA TỒN KHO (STOCK)
        // =========================================================================
        int requestedQuantity = request.getQuantity();
        int availableStock = product.getStockQuantity(); // Giả định trường này tồn tại

        // Chỉ kiểm tra khi số lượng yêu cầu > 0
        if (requestedQuantity > 0 && requestedQuantity > availableStock) {
            throw new CustomException(
                    "Số lượng yêu cầu (" + requestedQuantity + ") vượt quá số lượng tồn kho hiện tại (" + availableStock + ") cho sản phẩm: " + product.getProductName()
            );
        }
        // =========================================================================


        // 3. Kiểm tra CartItem đã tồn tại chưa
        Optional<CartItem> existingItemOpt = cartItemRepository.findByCartIdAndProductId(cart.getId(), request.getProductId());

        if (existingItemOpt.isPresent()) {
            // CẬP NHẬT SỐ LƯỢNG
            CartItem existingItem = existingItemOpt.get();

            if (requestedQuantity > 0) {
                // Đã kiểm tra requestedQuantity <= availableStock ở bước trên
                existingItem.setQuantity(requestedQuantity);
                cartItemRepository.save(existingItem);
            } else {
                // Xóa khi requestedQuantity = 0
                cartItemRepository.delete(existingItem);
            }

        } else if (requestedQuantity > 0) {
            // THÊM MỚI (chỉ thêm khi số lượng > 0)
            // Đã kiểm tra requestedQuantity <= availableStock ở bước trên
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(requestedQuantity);
            newItem.setPrice(product.getPrice());

            cartItemRepository.save(newItem);
        }
        // Trạng thái: Nếu existingItemOpt không có và requestedQuantity <= 0, không làm gì cả.

        // 4. Trả về thông tin Giỏ hàng mới nhất
        return getCartDetails(userId);
    }

    // --- API 2: XEM DANH SÁCH SẢN PHẨM TRONG GIỎ HÀNG ---
// Đã điều chỉnh tham số userId về Long (tiêu chuẩn cho ID trong Entity)
    public CartDto getCartDetails(Integer userId) {
        // 1. Tìm Cart theo userId
        Cart cart = cartRepository.findByUserId(userId)
                .orElse(null);

        // 2. Xử lý trường hợp Giỏ hàng không tồn tại hoặc rỗng
        if (cart == null || cart.getItems() == null || cart.getItems().isEmpty()) {
            return CartDto.builder()
                    // Nếu cart == null, cartId cũng null, ngược lại lấy id
                    .cartId(cart != null ? cart.getId() : null)
                    .items(List.of())
                    .totalAmount(BigDecimal.ZERO)
                    .totalItems(0)
                    .build();
        }

        // 3. Chuyển đổi CartItem Entity sang CartItem DTO và tính toán Subtotal
        List<CartItemDto> itemDtos = cart.getItems().stream()
                // Đảm bảo Product không null khi truy cập
                .filter(item -> item.getProduct() != null)
                .map(item -> {
                    // Tính toán tổng phụ (giá * số lượng) cho từng mục
                    BigDecimal subtotal = item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));

                    return CartItemDto.builder()
                            .cartItemId(item.getId())
                            .productId(item.getProduct().getProductId())
                            .productName(item.getProduct().getProductName())
                            .imageUrl(item.getProduct().getImageUrl())
                            .quantity(item.getQuantity())
                            .price(item.getPrice())
                            .subtotal(subtotal)
                            .build();
                })
                .collect(Collectors.toList());

        // 4. Tính toán Tổng tiền và Tổng số lượng chính xác bằng Stream

        // Tính tổng tiền (totalAmount)
        BigDecimal totalAmount = itemDtos.stream()
                .map(CartItemDto::getSubtotal)
                // Sử dụng reduce để cộng dồn các BigDecimal
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Tính tổng số lượng (totalItems)
        int totalItems = itemDtos.stream()
                // Chuyển Stream<Integer> thành IntStream để dùng sum()
                .mapToInt(CartItemDto::getQuantity)
                .sum();

        // 5. Trả về CartDto cuối cùng
        return CartDto.builder()
                .cartId(cart.getId())
                .items(itemDtos)
                .totalAmount(totalAmount)
                .totalItems(totalItems)
                .build();
    }

    // --- API 4 (Một phần): XÓA MỘT MỤC KHỎI GIỎ HÀNG ---
    @Transactional
    public void removeCartItem(Integer userId, Integer cartItemId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Cart not found."));

        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found."));

        // Đảm bảo item thuộc về giỏ hàng của người dùng này
        if (!item.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException("Unauthorized: Cart item does not belong to this user's cart.");
        }

        cartItemRepository.delete(item);
    }

    // --- API 4 (Một phần): XÓA TẤT CẢ SẢN PHẨM KHỎI GIỎ HÀNG ---
    @Transactional
    public void clearCart(Integer userId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Cart not found."));

        cartItemRepository.deleteAllByCartId(cart.getId());
        // Hoặc cách khác: cart.getItems().clear(); cartRepository.save(cart);
    }
}
