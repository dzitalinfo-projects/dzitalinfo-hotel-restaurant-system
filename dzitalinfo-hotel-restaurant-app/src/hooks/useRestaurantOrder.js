import { useCallback, useEffect, useState } from 'react';
import { buildRestUrl } from '../config/apiConfig';
import {
  getActiveTables,
  getCategories,
  getMenuItems,
  submitOrder,
} from '../services/restaurantApi';

export function useRestaurantOrder({
  branch = '',
  username = 'staff1',
  tableName = 'Table 1',
  mobile = '',
  customerName = '',
  clientCode = '',
  retryToken = 0,
}) {
  const [resolvedBranch, setResolvedBranch] = useState(String(branch || '').trim());
  const [tables, setTables] = useState([]);
  const [tablesLoading, setTablesLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshTables = useCallback(async () => {
    setTablesLoading(true);
    try {
      let activeBranch = String(branch || '').trim();

      if (!activeBranch) {
        const res = await fetch(
          buildRestUrl({
            transac: 'get',
            table: 'branches',
            ...(clientCode ? { client_code: String(clientCode).trim() } : {}),
          })
        );
        const branchRows = await res.json().catch(() => []);
        const list = Array.isArray(branchRows) ? branchRows : branchRows?.data || [];
        activeBranch = String(list[0]?.name || list[0]?.branch_name || '').trim();
      }

      setResolvedBranch(activeBranch);

      if (!activeBranch) {
        setTables([]);
        return [];
      }

      const list = await getActiveTables({ branch: activeBranch, clientCode });
      setTables(list);
      return list;
    } catch {
      setTables([]);
      return [];
    } finally {
      setTablesLoading(false);
    }
  }, [branch, clientCode]);

  useEffect(() => {
    refreshTables();
  }, [refreshTables, retryToken]);

  useEffect(() => {
    let active = true;
    const targetBranch = resolvedBranch || String(branch || '').trim();

    async function loadData() {
      setLoading(true);
      setError('');

      const [catResult, menuResult] = await Promise.allSettled([
        getCategories({ branch: targetBranch }),
        getMenuItems({ branch: targetBranch }),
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
  }, [branch, resolvedBranch, retryToken]);

  async function handlePlaceOrder(cartItems, overrides = {}) {
    const resolvedMobile = String(overrides.mobile ?? mobile ?? '').replace(/\D/g, '');
    const resolvedCustomerName = String(overrides.customerName ?? customerName ?? '').trim();
    const resolvedClientCode = String(overrides.clientCode ?? clientCode ?? '').trim();
    const targetBranch = String(
      overrides.branch ?? resolvedBranch ?? branch ?? ''
    ).trim();

    return submitOrder({
      branch: targetBranch,
      username,
      tableName: overrides.tableName ?? tableName,
      serviceTypeName: overrides.serviceTypeName ?? 'Dine In',
      mobile: resolvedMobile,
      customerName: resolvedCustomerName,
      clientCode: resolvedClientCode,
      cartItems,
    });
  }

  return {
    resolvedBranch,
    tables,
    tablesLoading,
    refreshTables,
    categories,
    items,
    loading,
    error,
    handlePlaceOrder,
  };
}