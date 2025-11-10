import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, FlatList, Dimensions, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { ProductListDto } from '../../types/index'; 
import { productApi } from '@/services/api/productApi';

const { width } = Dimensions.get('window');
const PRODUCT_CARD_WIDTH = (width - 60) / 2; 

interface ProductCardProps {
    product: ProductListDto;
    onPress: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onPress }) => (
    <TouchableOpacity style={styles.card} onPress={onPress}>
        <Image 
            source={{ uri: product.image_url }} 
            style={styles.cardImage} 
        />
        <Text style={styles.cardName} numberOfLines={2}>{product.product_name}</Text>
        <Text style={styles.cardPrice}>$ {product.price.toFixed(2)}</Text>
    </TouchableOpacity>
);

export default function HomeScreen() {
    const [products, setProducts] = useState<ProductListDto[]>([]); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await productApi.getAllProducts();
            setProducts(data);
        } catch (error) {
            console.error("Lỗi khi tải sản phẩm:", error);
            Alert.alert("Lỗi", "Không thể tải danh sách sản phẩm. Hãy kiểm tra kết nối và token.");
        } finally {
            setLoading(false);
        }
    };

    const handleProductPress = (id: number) => {
        router.push({
            pathname: "/products", 
            params: { id: id.toString() },
        }); 
    };

    const renderProduct = ({ item }: { item: ProductListDto }) => (
        <ProductCard product={item} onPress={() => handleProductPress(item.product_id)} />
    );

    if (loading) {
        return <View style={styles.center}><ActivityIndicator size="large" color="#5C3E30" /></View>;
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                <View style={styles.header}>
                    <TouchableOpacity><Feather name="menu" size={24} color="#333" /></TouchableOpacity>
                    <Text style={styles.logoText}>Gemstore</Text>
                    <TouchableOpacity><Feather name="bell" size={24} color="#333" /></TouchableOpacity>
                </View>

                <Image 
                    source={require('../../assets/images/banner1')} 
                    style={styles.banner}
                />
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Feature Products</Text>
                    <TouchableOpacity><Text style={styles.showAllText}>Show all</Text></TouchableOpacity>
                </View>

                <FlatList
                    data={products}
                    renderItem={renderProduct}
                    keyExtractor={item => item.product_id.toString()}
                    numColumns={2}
                    scrollEnabled={false} 
                    columnWrapperStyle={styles.columnWrapper}
                />

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Top Collection</Text>
                    <TouchableOpacity><Text style={styles.showAllText}>Show all</Text></TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.largeCollectionImageContainer}>
                    {/* 👈 Ảnh Lớn 1: Bạn thay thế source={} bằng ảnh thật */}
                    <Image source={{ uri: 'https://via.placeholder.com/400x180/F7C6C5/FFFFFF?text=Collection+1' }} style={styles.largeCollectionImage} /> 
                </TouchableOpacity>

                {/* THẺ LỚN 2: Toàn bộ là Image */}
                <TouchableOpacity style={[styles.largeCollectionImageContainer, styles.cardMarginTop]}>
                    {/* 👈 Ảnh Lớn 2: Bạn thay thế source={} bằng ảnh thật */}
                    <Image source={{ uri: 'https://via.placeholder.com/400x180/DBC7BD/FFFFFF?text=Collection+2' }} style={styles.largeCollectionImage} /> 
                </TouchableOpacity>
                
                {/* THẺ NHỎ: Row of Images */}
                <View style={styles.smallCardRow}>
                    {/* Thẻ Nhỏ 1: T-Shirts */}
                    <TouchableOpacity style={styles.smallCollectionImageContainer}>
                        {/* 👈 Ảnh Nhỏ 1: Bạn thay thế source={} bằng ảnh thật */}
                        <Image source={{ uri: 'https://via.placeholder.com/200x200/E8E8E8/333333?text=T-Shirts' }} style={styles.smallCollectionImage} /> 
                    </TouchableOpacity>

                    {/* Thẻ Nhỏ 2: Dresses */}
                    <TouchableOpacity style={styles.smallCollectionImageContainer}>
                         {/* 👈 Ảnh Nhỏ 2: Bạn thay thế source={} bằng ảnh thật */}
                        <Image source={{ uri: 'https://via.placeholder.com/200x200/E8E8E8/333333?text=Dresses' }} style={styles.smallCollectionImage} />
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 80 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15 },
    logoText: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    banner: { width: '100%', height: 150, borderRadius: 15, resizeMode: 'cover', marginVertical: 10 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    showAllText: { fontSize: 14, color: '#999' },
    columnWrapper: { justifyContent: 'space-between', marginBottom: 10 },
    card: { width: PRODUCT_CARD_WIDTH, backgroundColor: '#fff', borderRadius: 10, paddingBottom: 10, marginVertical: 5 },
    cardImage: { width: '100%', height: PRODUCT_CARD_WIDTH * 1.3, borderRadius: 10, marginBottom: 5, backgroundColor: '#eee' },
    cardName: { fontSize: 14, color: '#555', marginHorizontal: 5, minHeight: 35 },
    cardPrice: { fontSize: 16, fontWeight: 'bold', color: '#333', marginTop: 5, marginHorizontal: 5 },
    // 🌟 STYLES MỚI CHO TOP COLLECTION (Toàn bộ là Image) 🌟
    largeCollectionImageContainer: {
        width: '100%',
        height: 180, // Chiều cao cố định như ảnh mẫu
        borderRadius: 15,
        overflow: 'hidden',
        // Thêm shadow để giống card
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    largeCollectionImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover', // Đảm bảo ảnh bao phủ toàn bộ vùng
    },

    cardMarginTop: {
        marginTop: 15, // Khoảng cách giữa các thẻ lớn
    },

    smallCardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 15,
        marginBottom: 20,
    },
    smallCollectionImageContainer: {
        width: PRODUCT_CARD_WIDTH, // Sử dụng lại chiều rộng của ProductCard
        height: 200, // Chiều cao cố định
        borderRadius: 15,
        overflow: 'hidden',
        // Thêm shadow để giống card
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    smallCollectionImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover', // Đảm bảo ảnh bao phủ toàn bộ vùng
    },
});