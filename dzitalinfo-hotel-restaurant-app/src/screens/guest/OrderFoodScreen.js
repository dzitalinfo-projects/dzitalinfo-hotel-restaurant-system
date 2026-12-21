import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { spacing } from '../../theme/theme';
import { useRestaurantOrder } from '../../hooks/useRestaurantOrder';

export default function OrderFoodScreen({
  theme,
  branch = '',
  username = 'staff1',
  defaultTable = 'Room 304',
  customerName = '',
  mobile = '',
  clientCode = '',
  onOrderPlaced,
}) {
  const [retryToken, setRetryToken] = useState(0);

  const {
    resolvedBranch,
    tables,
    tablesLoading,
    refreshTables,
    categories,
    items,
    loading,
    error,
    handlePlaceOrder,
  } = useRestaurantOrder({
    branch,
    username,
    tableName: defaultTable,
    mobile,
    customerName,
    clientCode,
    retryToken,
  });

  const [serviceMode, setServiceMode] = useState('room');
  const [tableOrRoom, setTableOrRoom] = useState(defaultTable);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [cartVisible, setCartVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    setTableOrRoom(defaultTable);
  }, [defaultTable]);

  const categoryTabs = useMemo(() => {
    const clean = (categories || []).filter((cat) => cat && cat !== 'All');
    return ['All', ...Array.from(new Set(clean))];
  }, [categories]);

  const filteredItems = useMemo(() => {
    return (items || []).filter((item) => {
      const itemCat = item.category || item.group || item.group_name || 'General';
      const itemName = item.name || item.item_name || '';
      const matchesCat = selectedCategory === 'All' || itemCat === selectedCategory;
      const matchesQuery = itemName.toLowerCase().includes(search.toLowerCase().trim());
      return matchesCat && matchesQuery;
    });
  }, [items, selectedCategory, search]);

  const addToCart = (item) => {
    setStatusMessage('');
    setCheckoutError('');
    const id = String(item.id ?? item.item_id ?? item.name ?? item.item_name);
    const price = Number(item.price ?? item.item_price ?? 0);
    const name = item.name || item.item_name || 'Item';
    const category = item.category || item.group || item.group_name || 'General';
    const serviceTypeName = serviceMode === 'room' ? 'Room Service' : 'Dine In';
    const targetName = tableOrRoom.trim() || defaultTable;

    setCart((prev) => {
      const idx = prev.findIndex((entry) => entry.cartKey === `${id}-${serviceTypeName}`);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          qty: next[idx].qty + 1,
          table_name: targetName,
        };
        return next;
      }
      return [
        ...prev,
        {
          ...item,
          id,
          cartKey: `${id}-${serviceTypeName}`,
          name,
          category,
          price,
          qty: 1,
          remark: '',
          table_name: targetName,
          service_type_name: serviceTypeName,
        },
      ];
    });
  };

  const updateCartQty = (cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.cartKey === cartKey ? { ...entry, qty: entry.qty + delta } : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  };

  const updateItemRemark = (cartKey, text) => {
    setCart((prev) =>
      prev.map((entry) =>
        entry.cartKey === cartKey ? { ...entry, remark: text, remark_prod: text } : entry
      )
    );
  };

  const removeFromCart = (cartKey) => {
    setCart((prev) => prev.filter((entry) => entry.cartKey !== cartKey));
  };

  const totalItemsCount = cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
    0
  );

  const onConfirmOrder = async () => {
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);
    setStatusMessage('');
    setCheckoutError('');

    const targetName = selectedTable?.name || tableOrRoom.trim() || defaultTable;
    const serviceTypeName =
      selectedTable?.service_type_name ||
      (serviceMode === 'room' ? 'Room Service' : 'Dine In');
    const cleanMobile = String(mobile || '').replace(/\D/g, '');
    const cleanName = String(customerName || username || '').trim();

    const enrichedCart = cart.map((entry) => ({
      ...entry,
      table_name: targetName,
      service_type_name: serviceTypeName,
      remark_prod: entry.remark_prod ?? entry.remark ?? '',
      mobile: cleanMobile,
      customer_name: cleanName,
    }));

    try {
      const activeBranch = resolvedBranch || branch;
      const res = await handlePlaceOrder(enrichedCart, {
        branch: activeBranch,
        tableName: targetName,
        serviceTypeName,
        mobile: cleanMobile,
        customerName: cleanName,
        clientCode,
      });
      setCart([]);
      setCartVisible(false);
      refreshTables();
      setStatusMessage(
        res?.orderRef
          ? `Order placed (${res.orderRef}) • $${totalAmount.toFixed(2)}`
          : `Order placed ($${totalAmount.toFixed(2)})`
      );
      onOrderPlaced?.({
        orderRef: res?.orderRef || `ORD-${Date.now()}`,
        branch,
        mobile: cleanMobile,
        customerName: cleanName,
        tableName: targetName,
        serviceTypeName,
        totalAmount,
        items: enrichedCart,
        status: 'PENDING',
        createdAt: Date.now(),
      });
    } catch (err) {
      setCheckoutError(err?.message || 'Could not place order');
    } finally {
      setSubmitting(false);
    }
  };

  const onRetryLoad = () => {
    setStatusMessage('');
    setRetryToken((prev) => prev + 1);
  };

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

        {!selectedTable ? (
          <View style={{ marginBottom: spacing.md }}>
            <Text style={[styles.modeTitle, { color: theme.text, marginBottom: 8 }]}>
              Select Table ({tables.length})
            </Text>

            {tablesLoading ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : tables.length === 0 ? (
              <View style={[styles.errorBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.statusText, { color: theme.textSecondary, marginBottom: 0 }]}>
                  No online tables found for branch "{resolvedBranch || branch || 'default'}". Using {tableOrRoom || defaultTable}.
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    setSelectedTable({
                      id: 'fallback',
                      name: tableOrRoom.trim() || defaultTable,
                      status: 'Available',
                      service_type_name: serviceMode === 'room' ? 'Room Service' : 'Dine In',
                    })
                  }
                  style={[styles.retryBtn, { backgroundColor: theme.primary, marginTop: 8 }]}
                >
                  <Text style={[styles.retryBtnText, { color: theme.primaryText || '#FFF' }]}>
                    Continue with {tableOrRoom.trim() || defaultTable}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              tables.map((tbl) => {
                const occupied = tbl.status === 'Occupied';
                return (
                  <TouchableOpacity
                    key={`${tbl.service_type_name}-${tbl.name}`}
                    disabled={occupied}
                    onPress={() => {
                      setSelectedTable(tbl);
                      setTableOrRoom(tbl.name);
                      setServiceMode(
                        /room/i.test(tbl.service_type_name) ? 'room' : 'table'
                      );
                    }}
                    style={[
                      styles.foodCard,
                      {
                        backgroundColor: occupied ? '#FEF2F2' : theme.surface,
                        borderColor: occupied ? '#FCA5A5' : theme.border,
                        opacity: occupied ? 0.65 : 1,
                      },
                    ]}
                  >
                    <View style={styles.foodInfo}>
                      <Text style={[styles.foodName, { color: theme.text }]}>{tbl.name}</Text>
                      <Text style={[styles.foodTime, { color: theme.textSecondary }]}>
                        {tbl.service_type_name} • {tbl.status}
                      </Text>
                    </View>
                    <Text style={[styles.checkoutText, { color: theme.primary }]}>
                      {occupied ? 'Occupied' : 'Select →'}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => {
              setSelectedTable(null);
              setCart([]);
            }}
            style={[
              styles.deliveryInfo,
              { backgroundColor: theme.surfaceAlt, borderColor: theme.border, borderWidth: 1 },
            ]}
          >
            <Text style={[styles.deliveryLabel, { color: theme.textSecondary }]}>
              ← Change Table
            </Text>
            <Text style={[styles.deliveryTarget, { color: theme.text }]}>
              {selectedTable.name} ({selectedTable.service_type_name})
            </Text>
          </TouchableOpacity>
        )}

        {/* Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          {categoryTabs.map((cat) => {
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

        {error ? (
          <View
            style={[
              styles.errorBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.statusText, { color: '#DC2626', marginBottom: 6 }]}>
              {error}
            </Text>
            <TouchableOpacity
              onPress={onRetryLoad}
              disabled={loading}
              style={[styles.retryBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.retryBtnText, { color: theme.primaryText }]}>
                {loading ? 'Retrying...' : 'Retry Loading Menu'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {statusMessage ? (
          <View
            style={[
              styles.successBox,
              { backgroundColor: theme.surface, borderColor: theme.primary },
            ]}
          >
            <Text style={[styles.statusText, { color: theme.text, marginBottom: 0 }]}>
              ✅ {statusMessage}
            </Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator size="large" color={theme.primary} />
        ) : filteredItems.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No dishes available.
          </Text>
        ) : (
          filteredItems.map((item, index) => {
            const itemName = item.name || item.item_name || 'Dish';
            const price = Number(item.price ?? item.item_price ?? 0);
            const prepTime = item.time || item.prep_time || '15–20 min';
            return (
              <View
                key={String(item.id ?? item.item_id ?? index)}
                style={[
                  styles.foodCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={styles.foodInfo}>
                  <Text style={[styles.foodName, { color: theme.text }]}>{itemName}</Text>
                  <Text style={[styles.foodTime, { color: theme.textSecondary }]}>
                    🕒 {prepTime}
                  </Text>
                  <Text style={[styles.foodPrice, { color: theme.text }]}>
                    ${price.toFixed(2)}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => addToCart(item)}
                  style={[styles.addCartBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.addCartText}>Add to Cart</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Sticky Cart Bar */}
      {cart.length > 0 && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            setCheckoutError('');
            setCartVisible(true);
          }}
          style={styles.cartBar}
        >
          <Text style={styles.cartSummary}>
            🛒 {totalItemsCount} {totalItemsCount === 1 ? 'Item' : 'Items'} • $
            {totalAmount.toFixed(2)}
          </Text>
          <Text style={styles.checkoutText}>View Cart & Checkout →</Text>
        </TouchableOpacity>
      )}

      {/* Cart & Finalize Order Modal */}
      <Modal
        visible={cartVisible}
        animationType="slide"
        transparent
        onRequestClose={() => !submitting && setCartVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {/* Header */}
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Your Cart ({totalItemsCount})
              </Text>
              <TouchableOpacity
                onPress={() => !submitting && setCartVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={[styles.closeText, { color: theme.textSecondary }]}>Close</Text>
              </TouchableOpacity>
            </View>

            {/* Cart Items List */}
            <ScrollView style={styles.modalList}>
              <View style={[styles.deliveryInfo, { backgroundColor: theme.surfaceAlt }]}>
                <Text style={[styles.deliveryLabel, { color: theme.textSecondary }]}>
                  {serviceMode === 'room' ? 'Room Delivery' : 'Table Service'}
                </Text>
                <Text style={[styles.deliveryTarget, { color: theme.text }]}>
                  {tableOrRoom.trim() || defaultTable}
                </Text>
              </View>

              {cart.length === 0 ? (
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  Your cart is empty.
                </Text>
              ) : (
                cart.map((entry) => (
                  <View
                    key={entry.cartKey}
                    style={[styles.cartItemCard, { borderColor: theme.border }]}
                  >
                    <View style={styles.cartItemTop}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={[styles.foodName, { color: theme.text }]}>
                          {entry.name}
                        </Text>
                        <Text style={[styles.foodTime, { color: theme.textSecondary }]}>
                          ${Number(entry.price || 0).toFixed(2)} each
                        </Text>
                      </View>

                      <Text style={[styles.itemLineTotal, { color: theme.text }]}>
                        ${(Number(entry.price || 0) * Number(entry.qty || 1)).toFixed(2)}
                      </Text>
                    </View>

                    <View style={styles.cartItemControls}>
                      <View style={styles.qtyRow}>
                        <TouchableOpacity
                          onPress={() => updateCartQty(entry.cartKey, -1)}
                          style={[styles.qtyBtn, { borderColor: theme.border }]}
                        >
                          <Text style={[styles.qtyBtnText, { color: theme.text }]}>−</Text>
                        </TouchableOpacity>
                        <Text style={[styles.qtyValue, { color: theme.text }]}>{entry.qty}</Text>
                        <TouchableOpacity
                          onPress={() => updateCartQty(entry.cartKey, 1)}
                          style={[styles.qtyBtn, { borderColor: theme.border }]}
                        >
                          <Text style={[styles.qtyBtnText, { color: theme.text }]}>+</Text>
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity onPress={() => removeFromCart(entry.cartKey)}>
                        <Text style={styles.removeText}>Remove</Text>
                      </TouchableOpacity>
                    </View>

                    <TextInput
                      value={entry.remark || ''}
                      onChangeText={(text) => updateItemRemark(entry.cartKey, text)}
                      placeholder="Add note (e.g. less spicy, no onions)"
                      placeholderTextColor={theme.textSecondary}
                      style={[
                        styles.remarkInput,
                        { color: theme.text, borderColor: theme.border },
                      ]}
                    />
                  </View>
                ))
              )}

              {checkoutError ? (
                <Text style={[styles.statusText, { color: '#DC2626', marginTop: 8 }]}>
                  {checkoutError}
                </Text>
              ) : null}
            </ScrollView>

            {/* Footer Summary & Confirm Button */}
            <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>
                  Total Amount
                </Text>
                <Text style={[styles.totalValue, { color: theme.text }]}>
                  ${totalAmount.toFixed(2)}
                </Text>
              </View>

              <TouchableOpacity
                onPress={onConfirmOrder}
                disabled={submitting || cart.length === 0}
                style={[
                  styles.confirmBtn,
                  {
                    backgroundColor: theme.primary,
                    opacity: submitting || cart.length === 0 ? 0.6 : 1,
                  },
                ]}
              >
                <Text style={[styles.confirmBtnText, { color: theme.primaryText || '#FFFFFF' }]}>
                  {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  errorBox: {
    padding: spacing.sm + 4,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: spacing.sm + 2,
  },
  successBox: {
    padding: spacing.sm + 4,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: spacing.sm + 2,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  retryBtnText: { fontSize: 12, fontWeight: '700' },
  statusText: { fontSize: 13, fontWeight: '700', marginBottom: spacing.sm },
  emptyText: { fontSize: 14, textAlign: 'center', marginTop: spacing.lg },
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '85%',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  closeText: { fontSize: 14, fontWeight: '600' },
  modalList: {
    padding: spacing.md,
  },
  deliveryInfo: {
    padding: 10,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm + 4,
  },
  deliveryLabel: { fontSize: 12, fontWeight: '600' },
  deliveryTarget: { fontSize: 13, fontWeight: '700' },
  cartItemCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: spacing.sm + 2,
  },
  cartItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemLineTotal: { fontSize: 14, fontWeight: '700' },
  cartItemControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: { fontSize: 16, fontWeight: '700' },
  qtyValue: { marginHorizontal: 12, fontSize: 14, fontWeight: '700' },
  removeText: { color: '#DC2626', fontSize: 12, fontWeight: '600' },
  remarkInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12,
    marginTop: 10,
  },
  modalFooter: {
    padding: spacing.md,
    borderTopWidth: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: { fontSize: 14, fontWeight: '600' },
  totalValue: { fontSize: 18, fontWeight: '700' },
  confirmBtn: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmBtnText: { fontSize: 15, fontWeight: '700' },
});