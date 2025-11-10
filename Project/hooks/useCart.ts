import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Alert } from 'react-native';

import { 
    fetchCartDetails, 
    updateCartItem, 
    removeCartItem, 
    clearCart 
} from '@/store/slices/cartSlice';
import { RootState, AppDispatch } from '@/store';
import { CartItemDto } from '@/types/index';

// Định nghĩa interface cho hook trả về
interface UseCartHook {
    cart: RootState['cart']['cartData'];
    loading: boolean;
    error: string | null;
    
    // Các hàm nghiệp vụ
    loadCart: () => void;
    handleUpdateQuantity: (productId: number, currentQuantity: number, change: 1 | -1) => void;
    handleRemoveItem: (cartItemId: number) => void;
    handleClearCart: () => void;
}

export const useCart = (): UseCartHook => {
    const dispatch = useDispatch<AppDispatch>();
    
    // Lấy trạng thái từ Redux
    const { cartData, loading, error } = useSelector((state: RootState) => state.cart);

    // 1. Tải giỏ hàng
    const loadCart = useCallback(() => {
        dispatch(fetchCartDetails());
    }, [dispatch]);

    // 2. Cập nhật số lượng (+/-)
    const handleUpdateQuantity = useCallback(
        (productId: number, currentQuantity: number, change: 1 | -1) => {
            const newQuantity = currentQuantity + change;
            
            if (newQuantity < 0) return; 

            // Dispatch thunk, Redux sẽ xử lý loading và error (kể cả lỗi tồn kho)
            dispatch(updateCartItem({ productId, quantity: newQuantity }))
                .unwrap() // Sử dụng unwrap để bắt lỗi rejectWithValue nếu cần xử lý alert ngay lập tức
                .catch((e) => {
                    // Alert lỗi tồn kho/cập nhật ngay tại đây
                    Alert.alert("Lỗi cập nhật", e || "Không thể cập nhật số lượng.");
                });
        },
        [dispatch]
    );

    // 3. Xóa 1 mục
    const handleRemoveItem = useCallback(
        (cartItemId: number) => {
            Alert.alert(
                "Xác nhận",
                "Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?",
                [
                    { text: "Hủy", style: "cancel" },
                    { 
                        text: "Xóa", 
                        onPress: () => {
                            dispatch(removeCartItem(cartItemId))
                                .unwrap()
                                .catch((e) => {
                                    Alert.alert("Lỗi xóa", e || "Không thể xóa sản phẩm.");
                                });
                        } 
                    }
                ]
            );
        },
        [dispatch]
    );

    // 4. Xóa tất cả
    const handleClearCart = useCallback(() => {
        Alert.alert(
            "Xác nhận",
            "Bạn có chắc chắn muốn xóa toàn bộ giỏ hàng?",
            [
                { text: "Hủy", style: "cancel" },
                { 
                    text: "Xóa tất cả", 
                    onPress: () => {
                        dispatch(clearCart())
                            .unwrap()
                            .catch((e) => {
                                Alert.alert("Lỗi", e || "Không thể làm trống giỏ hàng.");
                            });
                    } 
                }
            ]
        );
    }, [dispatch]);
    
    // Xử lý Alert lỗi toàn cục (nếu có lỗi khác không phải từ unwrap)
    // Bạn có thể giữ lại logic Alert trong CartScreen nếu muốn xử lý lỗi riêng biệt

    return {
        cart: cartData,
        loading,
        error,
        loadCart,
        handleUpdateQuantity,
        handleRemoveItem,
        handleClearCart,
    };
};