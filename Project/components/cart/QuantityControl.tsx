import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';

// Định nghĩa Props cho QuantityControl
interface QuantityControlProps {
    quantity: number;
    onIncrease: () => void;
    onDecrease: () => void;
    isDisabled?: boolean; // Tùy chọn: Để vô hiệu hóa khi đang loading/updating
}

const QuantityControl: React.FC<QuantityControlProps> = ({
    quantity,
    onIncrease,
    onDecrease,
    isDisabled = false,
}) => {
    
    // Tùy chọn: Vô hiệu hóa nút giảm khi số lượng là 1
    const isDecreaseDisabled = isDisabled || quantity <= 1;

    return (
        <View style={styles.container}>
            {/* Nút Giảm (-) */}
            <TouchableOpacity
                onPress={onDecrease}
                disabled={isDecreaseDisabled}
                style={[
                    styles.button, 
                    isDecreaseDisabled && styles.disabledButton // Sử dụng style mờ khi disabled
                ]}
            >
                <Feather name="minus" size={16} color={isDecreaseDisabled ? '#aaa' : '#5C3E30'} />
            </TouchableOpacity>

            {/* Hiển thị Số lượng */}
            <View style={styles.quantityDisplay}>
                <Text style={styles.quantityText}>{quantity}</Text>
            </View>

            {/* Nút Tăng (+) */}
            <TouchableOpacity
                onPress={onIncrease}
                disabled={isDisabled}
                style={[
                    styles.button,
                    isDisabled && styles.disabledButton
                ]}
            >
                <Feather name="plus" size={16} color={isDisabled ? '#aaa' : '#5C3E30'} />
            </TouchableOpacity>
        </View>
    );
};

// --- Styles ---
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
        overflow: 'hidden', // Đảm bảo mọi thứ nằm trong border
        borderWidth: 1,
        borderColor: '#ddd',
    },
    button: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    disabledButton: {
        opacity: 0.5,
    },
    quantityDisplay: {
        paddingHorizontal: 10,
        backgroundColor: '#fff',
        minWidth: 35,
        alignItems: 'center',
        justifyContent: 'center',
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: '#ddd',
        height: '100%',
    },
    quantityText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
    },
});

export default QuantityControl;