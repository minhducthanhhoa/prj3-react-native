import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import { Feather } from '@expo/vector-icons';

import { useCart } from '@/hooks/useCart'; // Import Custom Hook
import CartItemCard from '@/components/cart/CartItemCard'; // Import component Item

const CartScreen = () => {
    // 🌟 SỬ DỤNG HOOK ĐỂ LẤY LOGIC & DỮ LIỆU 🌟
    const { 
        cart, 
        loading, 
        error, 
        loadCart, 
        handleUpdateQuantity, 
        handleRemoveItem, 
        handleClearCart 
    } = useCart();

    // Tự động tải giỏ hàng khi màn hình được load
    useEffect(() => {
        loadCart();
    }, [loadCart]);

    // Xử lý lỗi toàn cục từ Redux (nếu cần hiển thị ngoài Alert đã có trong hook)
    useEffect(() => {
        if (error) {
            // Alert.alert("Lỗi Giỏ hàng", error); // Thường đã được xử lý trong hook
        }
    }, [error]);
    
    // Kiểm tra trạng thái Loading ban đầu
    if (loading && (!cart || cart.items.length === 0)) { 
        return <View style={styles.center}><ActivityIndicator size="large" color="#5C3E30" /></View>;
    }
    
    // Kiểm tra Giỏ hàng trống
    if (!cart || cart.items.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <Stack.Screen options={{ title: 'Your Cart' }} />
                <View style={styles.center}>
                    <Text style={styles.emptyCartText}>Giỏ hàng của bạn đang trống.</Text>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backToShopButton}>
                        <Text style={styles.backToShopText}>Tiếp tục mua sắm</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }
    
    // Render giao diện chính
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Feather name="chevron-left" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Your Cart ({cart.totalItems})</Text>
                <TouchableOpacity onPress={handleClearCart}>
                    <Feather name="trash-2" size={24} color="#E53935" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {cart.items.map(item => (
                    <CartItemCard 
                        key={item.cartItemId} 
                        item={item} 
                        onUpdateQuantity={handleUpdateQuantity}
                        onRemoveItem={handleRemoveItem} 
                    />
                ))}
                
                {/* Phần Summary - Tóm tắt đơn hàng */}
                <View style={styles.summaryContainer}>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Product price</Text>
                        <Text style={styles.summaryValue}>$ {cart.totalAmount ? cart.totalAmount.toFixed(2) : '0.00'}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Shipping</Text>
                        <Text style={[styles.summaryValue, styles.freeship]}>Freeship</Text>
                    </View>
                    <View style={styles.subtotalRow}>
                        <Text style={styles.subtotalLabel}>Subtotal</Text>
                        <Text style={styles.subtotalValue}>$ {cart.totalAmount ? cart.totalAmount.toFixed(2) : '0.00'}</Text>
                    </View>
                </View>
                
            </ScrollView>

            <View style={styles.checkoutContainer}>
                {loading && <ActivityIndicator color="#5C3E30" style={styles.checkoutLoading} />}
                <TouchableOpacity 
                    style={[styles.checkoutButton, loading && styles.disabledButton]}
                    disabled={loading}
                >
                    <Text style={styles.checkoutText}>Proceed to checkout</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#f8f8f8' 
    },
    center: { 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    scrollContent: {
        paddingTop: 20,
        paddingBottom: 100, // Đủ khoảng trống cho nút checkout
    },
    emptyCartText: {
        fontSize: 18,
        color: '#777',
        marginBottom: 20,
    },
    backToShopButton: {
        backgroundColor: '#5C3E30',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
    },
    backToShopText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    summaryContainer: {
        backgroundColor: '#fff',
        borderRadius: 15,
        marginHorizontal: 15,
        marginTop: 20,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
        elevation: 2,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    summaryLabel: {
        fontSize: 15,
        color: '#777',
    },
    summaryValue: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
    },
    freeship: {
        color: '#5C3E30',
    },
    subtotalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingTop: 15,
        marginTop: 5,
    },
    subtotalLabel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    subtotalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#5C3E30',
    },
    checkoutContainer: {
        padding: 15,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        position: 'absolute', // Đặt ở cuối màn hình
        bottom: 0,
        width: '100%',
    },
    checkoutButton: {
        backgroundColor: '#5C3E30',
        paddingVertical: 15,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    checkoutText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    checkoutLoading: {
        position: 'absolute',
        top: '50%',
        alignSelf: 'center',
        zIndex: 10,
    },
    disabledButton: {
        opacity: 0.7,
    }
});