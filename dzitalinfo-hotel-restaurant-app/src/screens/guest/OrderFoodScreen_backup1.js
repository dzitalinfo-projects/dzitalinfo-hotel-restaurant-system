import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { spacing } from '../../theme/theme';

const MENU_ITEMS = [
  { id: '1', name: 'Classic Club Sandwich', time: '15–20 min', price: 14.5, category: 'Fast Food' },
  { id: '2', name: 'Grilled Salmon Fillet', time: '15–20 min', price: 24.0, category: 'Main Courses' },
  { id: '3', name: 'Penne Arrabbiata', time: '15–20 min', price: 16.5, category: 'Main Courses' },
  { id: '4', name: 'Iced Caramel Latte', time: '5–10 min', price: 5.5, category: 'Beverages' },
];

const CATEGORIES = ['All', 'Fast Food', 'Main Courses', 'Beverages'];

export default function OrderFoodScreen({ theme }) {
  const [serviceMode, setServiceMode] = useState('room');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([{ id: '1', name: 'Classic Club Sandwich', price: 14.5 }]);

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesQuery = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const addToCart = (item) => setCart([...cart, item]);
  const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <View style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="🔍 Search dishes, drinks..."
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.searchInput,
            { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
          ]}
        />

        {/* Service Mode Switch */}
        <View
          style={[
            styles.modeSwitch,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <TouchableOpacity
            onPress={() => setServiceMode('room')}
            style={[
              styles.modeTab,
              serviceMode === 'room' && { backgroundColor: theme.surface },
            ]}
          >
            <Text style={[styles.modeTitle, { color: theme.text }]}>Room Delivery</Text>
            <Text style={[styles.modeSub, { color: theme.textSecondary }]}>(Room 304)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setServiceMode('table')}
            style={[
              styles.modeTab,
              serviceMode === 'table' && { backgroundColor: theme.surface },
            ]}
          >
            <Text style={[styles.modeTitle, { color: theme.text }]}>Restaurant</Text>
            <Text style={[styles.modeSub, { color: theme.textSecondary }]}>Table Service</Text>
          </TouchableOpacity>
        </View>

        {/* Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? theme.primaryText : theme.text,
                    fontSize: 12,
                    fontWeight: '600',
                  }}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Food Cards */}
        {filteredItems.map((item) => (
          <View
            key={item.id}
            style={[
              styles.foodCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.foodInfo}>
              <Text style={[styles.foodName, { color: theme.text }]}>{item.name}</Text>
              <Text style={[styles.foodTime, { color: theme.textSecondary }]}>
                🕒 {item.time}
              </Text>
              <Text style={[styles.foodPrice, { color: theme.text }]}>
                ${item.price.toFixed(2)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => addToCart(item)}
              style={[styles.addCartBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.addCartText}>Add to Cart</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Sticky Checkout Bar */}
      {cart.length > 0 && (
        <View style={styles.cartBar}>
          <Text style={styles.cartSummary}>
            🛒 {cart.length} {cart.length === 1 ? 'Item' : 'Items'} • ${totalAmount.toFixed(2)}
          </Text>
          <TouchableOpacity onPress={() => alert(`Order placed: $${totalAmount.toFixed(2)}`)}>
            <Text style={styles.checkoutText}>View Cart & Checkout →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  container: { padding: spacing.md, paddingBottom: 80 },
  searchInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: spacing.sm + 4,
    fontSize: 14,
  },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 4,
    borderWidth: 1,
    marginBottom: spacing.sm + 4,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  modeTitle: { fontSize: 13, fontWeight: '700' },
  modeSub: { fontSize: 11 },
  catRow: { marginBottom: spacing.md },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  foodCard: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm + 2,
  },
  foodInfo: { flex: 1, paddingRight: 10 },
  foodName: { fontSize: 15, fontWeight: '700' },
  foodTime: { fontSize: 12, marginTop: 2 },
  foodPrice: { fontSize: 14, fontWeight: '700', marginTop: 6 },
  addCartBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addCartText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  cartBar: {
    position: 'absolute',
    bottom: 10,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartSummary: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  checkoutText: { color: '#93C5FD', fontSize: 13, fontWeight: '700' },
});