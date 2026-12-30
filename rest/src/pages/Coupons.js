import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { API_BASE } from "../api/config";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  id: null,
  code: "",
  discount_type: "percentage", // "percentage" | "amount"
  discount_value: "",
  eligibility: "all", // "all" | "members"
  members: "",
  has_expiry: "0", // "1" (yes) | "0" (no)
  from_date: "",
  to_date: "",
  status: "1", // "1" (active) | "0" (inactive)
  repeats: "1",
};

export default function Coupons() {
  const auth = useAuth();
  const branch = auth?.branch || "";

  const roleStr = String(
    auth?.user?.role ?? auth?.role ?? auth?.loginType ?? auth?.login_type ?? ""
  ).toLowerCase();
  const canManageCoupons =
    roleStr === "super_admin" ||
    roleStr === "superadmin" ||
    roleStr === "admin" ||
    roleStr === "1" ||
    roleStr === "2";

  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState("");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}?key=dzital_key&pswd=Hibujji@123&transac=get&table=coupons&branch=${encodeURIComponent(
          branch
        )}`
      );
      const data = await res.json();
      const rows = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
      setCoupons(rows);
    } catch (err) {
      console.error("Failed to load coupons:", err);
      notify("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (canManageCoupons) fetchCoupons();
  }, [canManageCoupons, branch]);

  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return coupons;
    return coupons.filter(
      (c) =>
        String(c.code || "").toLowerCase().includes(q) ||
        String(c.eligibility || "").toLowerCase().includes(q) ||
        String(c.members || "").toLowerCase().includes(q)
    );
  }, [coupons, search]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (row) => {
    setForm({
      id: row.id,
      code: row.code || "",
      discount_type: row.discount_type === "amount" ? "amount" : "percentage",
      discount_value: row.discount_value ?? "",
      eligibility: row.eligibility === "members" ? "members" : "all",
      members: row.members || "",
      has_expiry: String(row.has_expiry ?? "0") === "1" ? "1" : "0",
      from_date: row.from_date ? String(row.from_date).slice(0, 10) : "",
      to_date: row.to_date ? String(row.to_date).slice(0, 10) : "",
      status: String(row.status ?? "1") === "1" ? "1" : "0",
      repeats: String(row.repeats ?? "1"),
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!code) return notify("Coupon code is required");
    if (Number(form.discount_value) <= 0)
      return notify("Value must be greater than 0");
    if (form.has_expiry === "1" && (!form.from_date || !form.to_date)) {
      return notify("Select From Date and To Date when Expiry is Yes");
    }

    const isEdit = form.id !== null && form.id !== undefined;
    const payload = {
      ...(isEdit ? { id: form.id } : {}),
      code,
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value),
      eligibility: form.eligibility,
      members: form.eligibility === "members" ? form.members.trim() : "",
      has_expiry: Number(form.has_expiry),
      from_date: form.has_expiry === "1" ? form.from_date : null,
      to_date: form.has_expiry === "1" ? form.to_date : null,
      status: Number(form.status),
      repeats: Math.max(0, Number(form.repeats || 0)),
      branch,
    };

    setSaving(true);
    try {
      const transac = isEdit ? "update" : "insert";
      const res = await fetch(
        `${API_BASE}?key=dzital_key&pswd=Hibujji@123&transac=${transac}&table=coupons`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (data?.status === "error") {
        notify(data.message || "Save failed");
      } else {
        notify(isEdit ? "Coupon updated" : "Coupon created");
        setShowForm(false);
        setForm(EMPTY_FORM);
        fetchCoupons();
      }
    } catch (err) {
      console.error("Save coupon error:", err);
      notify("Network error while saving coupon");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete coupon "${row.code}"?`)) return;
    try {
      const res = await fetch(
        `${API_BASE}?key=dzital_key&pswd=Hibujji@123&transac=delete&table=coupons&id=${encodeURIComponent(
          row.id
        )}`,
        { method: "POST" }
      );
      const data = await res.json();
      if (data?.status === "error") {
        notify(data.message || "Delete failed");
      } else {
        notify("Coupon deleted");
        setCoupons((prev) => prev.filter((c) => c.id !== row.id));
      }
    } catch (err) {
      console.error("Delete coupon error:", err);
      notify("Network error while deleting coupon");
    }
  };

  if (!canManageCoupons) {
    return (
      <Layout>
        <div className="p-6 max-w-3xl mx-auto">
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-5 font-semibold">
            Access denied: Coupons management is available for Admin and Super Admin only.
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-100 text-gray-900 p-4 md:p-6">
        <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-md border border-gray-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h1 className="text-xl font-bold text-blue-950">Coupons</h1>
              <p className="text-xs text-gray-500">
                Manage discount coupons (Admin &amp; Super Admin)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code or member..."
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={fetchCoupons}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-2 rounded-lg text-sm font-semibold border border-gray-300"
              >
                Refresh
              </button>
              <button
                onClick={openCreate}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
              >
                + Add Coupon
              </button>
            </div>
          </div>

          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="mb-6 bg-blue-50/50 border border-blue-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3"
            >
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Code
                </label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="WELCOME100"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Percentage / Amount
                </label>
                <select
                  value={form.discount_type}
                  onChange={(e) =>
                    setForm({ ...form, discount_type: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="amount">Amount (₹)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Value
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.discount_value}
                  onChange={(e) =>
                    setForm({ ...form, discount_value: e.target.value })
                  }
                  placeholder={form.discount_type === "percentage" ? "10" : "100"}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Eligibility
                </label>
                <select
                  value={form.eligibility}
                  onChange={(e) =>
                    setForm({ ...form, eligibility: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="all">All</option>
                  <option value="members">Members</option>
                </select>
              </div>

              {form.eligibility === "members" && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Members (IDs or mobiles)
                  </label>
                  <input
                    type="text"
                    value={form.members}
                    onChange={(e) =>
                      setForm({ ...form, members: e.target.value })
                    }
                    placeholder="9876543210, 9123456780"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Expiry
                </label>
                <select
                  value={form.has_expiry}
                  onChange={(e) =>
                    setForm({ ...form, has_expiry: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="0">No</option>
                  <option value="1">Yes</option>
                </select>
              </div>

              {form.has_expiry === "1" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      From Date
                    </label>
                    <input
                      type="date"
                      required
                      value={form.from_date}
                      onChange={(e) =>
                        setForm({ ...form, from_date: e.target.value })
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      To Date
                    </label>
                    <input
                      type="date"
                      required
                      value={form.to_date}
                      onChange={(e) =>
                        setForm({ ...form, to_date: e.target.value })
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Repeats (0 = Unlimited)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.repeats}
                  onChange={(e) =>
                    setForm({ ...form, repeats: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                />
              </div>

              <div className="col-span-full flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm(EMPTY_FORM);
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-gray-200 hover:bg-gray-300 text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg text-sm font-semibold bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : form.id
                    ? "Update Coupon"
                    : "Save Coupon"}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-blue-50 text-blue-950 border-b border-gray-200">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Code</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Value</th>
                  <th className="p-3">Eligibility</th>
                  <th className="p-3">Members</th>
                  <th className="p-3">Expiry</th>
                  <th className="p-3">From Date</th>
                  <th className="p-3">To Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Repeats</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan="12" className="p-6 text-center text-gray-500">
                      Loading coupons...
                    </td>
                  </tr>
                ) : filteredCoupons.length === 0 ? (
                  <tr>
                    <td colSpan="12" className="p-6 text-center text-gray-500">
                      No coupons found.
                    </td>
                  </tr>
                ) : (
                  filteredCoupons.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="p-3">{row.id}</td>
                      <td className="p-3 font-bold text-blue-900">
                        {row.code}
                      </td>
                      <td className="p-3 capitalize">{row.discount_type}</td>
                      <td className="p-3 font-semibold">
                        {row.discount_type === "percentage"
                          ? `${row.discount_value}%`
                          : `₹${Number(row.discount_value || 0).toFixed(2)}`}
                      </td>
                      <td className="p-3 capitalize">{row.eligibility}</td>
                      <td className="p-3 max-w-[180px] truncate">
                        {row.members || "—"}
                      </td>
                      <td className="p-3">
                        {String(row.has_expiry) === "1" ? "Yes" : "No"}
                      </td>
                      <td className="p-3">{row.from_date || "—"}</td>
                      <td className="p-3">{row.to_date || "—"}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            String(row.status) === "1"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-200 text-gray-700"
                          }`}
                        >
                          {String(row.status) === "1" ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="p-3">
                        {Number(row.repeats) === 0 ? "Unlimited" : row.repeats}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => openEdit(row)}
                          className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}