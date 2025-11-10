import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CartItemDto } from '@/types/index'; // Đảm bảo bạn có CartItemDto type

// Giả định component QuantityControl đã tồn tại
// Nếu chưa có, bạn có thể thay thế bằng logic TouchableOpacity trực tiếp.
import QuantityControl from './QuantityControl'; 

// Định nghĩa Props cho CartItemCard
interface CartItemCardProps {
    item: CartItemDto;
    onUpdateQuantity: (productId: number, currentQuantity: number, change: 1 | -1) => void;
    onRemoveItem: (cartItemId: number) => void;
}

const CartItemCard: React.FC<CartItemCardProps> = ({ item, onUpdateQuantity, onRemoveItem }) => {

    const handleIncrease = () => {
        onUpdateQuantity(item.productId, item.quantity, 1);
    };

    const handleDecrease = () => {
        // Ngăn không cho số lượng về 0 nếu người dùng chỉ muốn giảm
        if (item.quantity > 1) {
            onUpdateQuantity(item.productId, item.quantity, -1);
        } else {
            // Nếu số lượng là 1 và người dùng nhấn '-', coi như xóa item
            onRemoveItem(item.cartItemId);
        }
    };
    
    const handleRemove = () => {
        onRemoveItem(item.cartItemId);
    }

    return (
        <View style={styles.card}>
            <Image 
                source={{ uri: item.imageUrl || 'https://via.placeholder.com/100' }} 
                style={styles.image} 
            />
            
            <View style={styles.detailsContainer}>
                <View style={styles.header}>
                    <Text style={styles.productName} numberOfLines={2}>
                        {item.productName}
                    </Text>
                    <TouchableOpacity onPress={handleRemove} style={styles.deleteButton}>
                        <Feather name="x" size={18} color="#E53935" />
                    </TouchableOpacity>
                </View>

                {/* Hiển thị Giá và Tổng tiền của Item */}
                <View style={styles.priceRow}>
                    <Text style={styles.priceText}>
                        $ {item.price.toFixed(2)} 
                        <Text style={styles.unitText}> / unit</Text>
                    </Text>
                    <Text style={styles.totalItemPrice}>
                        $ {(item.price * item.quantity).toFixed(2)}
                    </Text>
                </View>

                {/* Thanh điều khiển số lượng */}
                <View style={styles.quantityControlContainer}>
                    {/* Sử dụng QuantityControl component hoặc logic trực tiếp */}
                    <QuantityControl
                        quantity={item.quantity}
                        onIncrease={handleIncrease}
                        onDecrease={handleDecrease}
                        // isDisabled={isUpdating} // Có thể thêm prop loading/disabled nếu cần
                    />
                </View>

            </View>
        </View>
    );
};

// ----------------------------------------------------------------
// STYLES
// ----------------------------------------------------------------
const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        marginHorizontal: 15,
        marginBottom: 15,
        padding: 10,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    image: {
        width: 80,
        height: 80,
        borderRadius: 8,
        marginRight: 10,
        resizeMode: 'cover',
    },
    detailsContainer: {
        flex: 1,
        justifyContent: 'space-between',
        height: 80, // Chiều cao bằng với image
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    productName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        flexShrink: 1,
        width: '80%', // Đảm bảo không chiếm hết chỗ của nút xóa
    },
    deleteButton: {
        padding: 4,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    priceText: {
        fontSize: 13,
        color: '#777',
        fontWeight: '500',
    },
    unitText: {
        fontSize: 11,
    },
    totalItemPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#5C3E30',
    },
    quantityControlContainer: {
        alignSelf: 'flex-start',
        marginTop: 5,
    }
});

export default CartItemCard;