import { useEffect, useState } from 'react';
import { getCategories, getMenuItems, submitOrder } from '../services/restaurantApi';

export function useRestaurantOrder({
  branch = '',
  username = 'staff1',
  tableName = 'Table 1',
  retryToken = 0,
}) {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError('');

      const [catResult, menuResult] = await Promise.allSettled([
        getCategories({ branch }),
        getMenuItems({ branch }),
      ]);

      if (!active) return;

      const loadedItems = menuResult.status === 'fulfilled' ? menuResult.value : [];
      setItems(loadedItems);

      let resolvedCats = [];
      if (catResult.status === 'fulfilled') {
        resolvedCats = catResult.value;
      }

      if (resolvedCats.length === 0 && loadedItems.length > 0) {
        resolvedCats = loadedItems
          .map((item) => item.category || item.group || item.group_name || '')
          .map((c) => String(c).trim())
          .filter(Boolean);
      }

      setCategories(Array.from(new Set(resolvedCats)));

      if (menuResult.status === 'rejected' && catResult.status === 'rejected') {
        setError(menuResult.reason?.message || catResult.reason?.message || 'Failed to load menu');
      } else if (menuResult.status === 'rejected') {
        setError(menuResult.reason?.message || 'Failed to load dishes');
      } else if (catResult.status === 'rejected' && loadedItems.length === 0) {
        setError(catResult.reason?.message || 'Categories failed (500)');
      }

      setLoading(false);
    }

    loadData();
    return () => {
      active = false;
    };
  }, [branch, retryToken]);

  async function handlePlaceOrder(cartItems, overrides = {}) {
    return submitOrder({
      branch,
      username,
      tableName: overrides.tableName ?? tableName,
      serviceTypeName: overrides.serviceTypeName ?? 'Dine In',
      cartItems,
    });
  }

  return { categories, items, loading, error, handlePlaceOrder };
}