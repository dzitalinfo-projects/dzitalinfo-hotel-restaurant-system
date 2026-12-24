import React, { useState, useEffect } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { callApi } from '../services/api';

export default function OnlineOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState('');
	const [confirmAction, setConfirmAction] = useState(null); // { order, status }
    const [updating, setUpdating] = useState(false);
	const [company, setCompany] = useState({});
    const [waSendingId, setWaSendingId] = useState(null);
    const [toast, setToast] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const user = JSON.parse(localStorage.getItem('hotel_user') || '{}');
    const clientCode = user.client_code;

        const loadOrders = async () => {
        setLoading(true);
        setApiError('');
        const res = await callApi('get_online_orders', { client_code: clientCode });
        console.log('get_online_orders response:', res);
        if (res?.success) {
            setOrders(res.data || []);
        } else {
            setOrders([]);
            setApiError(res?.error || 'Failed to load online orders.');
        }
        setLoading(false);
    };

    useEffect(() => {
        loadOrders();
        const timer = setInterval(loadOrders, 30000); // prathi 30 sec auto refresh
        return () => clearInterval(timer);
    }, []);

        const updateStatus = (order, status) => {
        setConfirmAction({ order, status });
    };
	    useEffect(() => {
        (async () => {
            const res = await callApi('get_company_details', { client_code: clientCode });
            if (res?.company) setCompany(res.company);
        })();
    }, []);

        const sendWhatsapp = (o) => {
        if (!o.booking_id) {
            setApiError('Booking ID not found for this order.');
            return;
        }

        const companyName = company.company_name || 'Hotel';
        const viewLink = `${window.location.origin}${import.meta.env.BASE_URL}${clientCode}/viewbooking/${o.booking_id}?view=customer`;

        const msg =
            `Hello ${o.guest_name || 'Guest'}, your booking at ${companyName} is CONFIRMED ✅\n\n` +
            `Booking ID: #${o.booking_id}\n` +
            `Room: ${o.room_no}${o.room_type ? ` (${o.room_type})` : ''}\n` +
            `Check-in: ${o.check_in}\n` +
            `Check-out: ${o.check_out}\n` +
            `Amount: ₹${Number(o.amount || 0).toFixed(2)}\n\n` +
            `View details: ${viewLink}`;

        // 10-digit Indian number ki 91 country code add cheyyadam
        const digits = String(o.mobile || '').replace(/\D/g, '');
        const phone = digits.length === 10 ? `91${digits}` : digits;

        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
    };
    const doUpdateStatus = async () => {
        if (!confirmAction) return;
        setUpdating(true);
        const res = await callApi('update_online_order_status', {
            client_code: clientCode,
            order_id: confirmAction.order.id,
            status: confirmAction.status
        });
        setUpdating(false);
        setConfirmAction(null);
        if (!res?.success) {
            setApiError(res?.error || 'Failed to update order.');
        }
        loadOrders();
    };

    const filtered = orders.filter((o) => {
        const q = search.toLowerCase();
        const matchSearch =
            (o.mobile || '').includes(q) ||
            (o.guest_name || '').toLowerCase().includes(q) ||
            (o.room_no || '').toString().toLowerCase().includes(q);
        const matchStatus = statusFilter === 'All' || o.status === statusFilter;
        return matchSearch && matchStatus;
    });

    const badge = (status) => {
        const colors = { Pending: '#f59e0b', Confirmed: '#16a34a', Cancelled: '#dc2626' };
        return {
            background: colors[status] || '#64748b',
            color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '12px'
        };
    };

    const th = { padding: '12px', textAlign: 'left', fontSize: '13px' };
    const td = { padding: '12px', fontSize: '13px', borderBottom: '1px solid #e2e8f0' };

    return (
        <div style={{ padding: '30px 50px' }}>
            <h2 style={{ margin: 0 }}>Online Orders</h2>
            <p style={{ color: '#64748b', marginTop: '6px' }}>
                Guests who scanned the QR code and booked online.
            </p>
			            {apiError && (
                <p style={{ background: '#fee2e2', color: '#991b1b', padding: '10px', borderRadius: '6px', fontSize: '13px' }}>
                    {apiError}
                </p>
            )}
			            {toast && (
                <p style={{ background: '#dcfce7', color: '#166534', padding: '10px', borderRadius: '6px', fontSize: '13px' }}>
                    {toast}
                </p>
            )}

            <div style={{ display: 'flex', gap: '12px', margin: '20px 0' }}>
                <input
                    placeholder="Search mobile / name / room"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '280px' }}
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                >
                    <option>All</option>
                    <option>Pending</option>
                    <option>Confirmed</option>
                    <option>Cancelled</option>
                </select>
                <button onClick={loadOrders} style={{ padding: '8px 14px', borderRadius: '6px', cursor: 'pointer' }}>
                    🔄 Refresh
                </button>
            </div>

            <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: '#0f172a', color: '#fff' }}>
                        <tr>
                            <th style={th}>#</th>
                            <th style={th}>Guest Name</th>
                            <th style={th}>Mobile</th>
                            <th style={th}>Room</th>
                            <th style={th}>Check-in</th>
                            <th style={th}>Check-out</th>
                            <th style={th}>Amount (₹)</th>
                            <th style={th}>Ordered At</th>
                            <th style={th}>Status</th>
                            <th style={th}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="10" style={{ ...td, textAlign: 'center' }}>Loading...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan="10" style={{ ...td, textAlign: 'center', color: '#64748b' }}>No online orders found.</td></tr>
                        ) : (
                            filtered.map((o, i) => (
                                <tr key={o.id}>
                                    <td style={td}>{i + 1}</td>
                                    <td style={td}>{o.guest_name || '-'}</td>
                                    <td style={td}>{o.mobile}</td>
                                    <td style={td}>{o.room_no}</td>
                                    <td style={td}>{o.check_in}</td>
                                    <td style={td}>{o.check_out}</td>
                                    <td style={td}>{Number(o.amount || 0).toFixed(2)}</td>
                                    <td style={td}>{o.created_at}</td>
                                    <td style={td}><span style={badge(o.status)}>{o.status}</span></td>
                                                                        <td style={td}>
                                        {o.status === 'Pending' && (
                                            <>
                                                <button onClick={() => updateStatus(o, 'Confirmed')} style={{ marginRight: '6px', cursor: 'pointer' }}>✅</button>
                                                <button onClick={() => updateStatus(o, 'Cancelled')} style={{ cursor: 'pointer' }}>❌</button>
                                            </>
                                        )}
                                        {o.status === 'Confirmed' && (
                                            <button
                                                onClick={() => sendWhatsapp(o)}
                                                disabled={waSendingId === o.id}
                                                title={`Send confirmation to ${o.mobile} on WhatsApp`}
                                                style={{
                                                    background: '#25D366', color: '#fff', border: 'none', borderRadius: '6px',
                                                    padding: '6px 10px', cursor: waSendingId === o.id ? 'not-allowed' : 'pointer',
                                                    display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '600',
                                                    opacity: waSendingId === o.id ? 0.6 : 1
                                                }}
                                            >
                                                <FaWhatsapp size={16} />
                                                {waSendingId === o.id ? 'Sending...' : 'Share'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
			            {confirmAction && (() => {
                const o = confirmAction.order;
                const isConfirm = confirmAction.status === 'Confirmed';
                return (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '16px' }}>
                        <div style={{ background: '#fff', color: '#000', padding: '26px', borderRadius: '12px', width: '100%', maxWidth: '420px', boxShadow: '0 10px 25px rgba(0,0,0,0.25)' }}>
                            <div style={{ textAlign: 'center', fontSize: '44px', marginBottom: '6px' }}>{isConfirm ? '✅' : '❌'}</div>
                            <h3 style={{ margin: '0 0 6px', textAlign: 'center', color: isConfirm ? '#15803d' : '#b91c1c' }}>
                                {isConfirm ? 'Confirm this Order?' : 'Cancel this Order?'}
                            </h3>
                            <p style={{ margin: '0 0 16px', textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
                                {isConfirm
                                    ? 'A booking will be created and the room will be marked as occupied.'
                                    : 'The guest’s order will be cancelled. This cannot be undone.'}
                            </p>

                            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px 14px', fontSize: '13px' }}>
                                <p style={{ margin: '4px 0' }}><b>Guest:</b> {o.guest_name || '-'}</p>
                                <p style={{ margin: '4px 0' }}><b>Mobile:</b> {o.mobile}</p>
                                <p style={{ margin: '4px 0' }}><b>Room:</b> {o.room_no}{o.room_type ? ` (${o.room_type})` : ''}</p>
                                <p style={{ margin: '4px 0' }}><b>Check-in / out:</b> {o.check_in} → {o.check_out}</p>
                                <p style={{ margin: '4px 0' }}><b>Amount:</b> ₹{Number(o.amount || 0).toFixed(2)}</p>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                                <button
                                    type="button"
                                    onClick={() => setConfirmAction(null)}
                                    disabled={updating}
                                    style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                                >
                                    Close
                                </button>
                                <button
                                    type="button"
                                    onClick={doUpdateStatus}
                                    disabled={updating}
                                    style={{ flex: 1, padding: '10px', background: isConfirm ? '#16a34a' : '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: updating ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: updating ? 0.6 : 1 }}
                                >
                                    {updating ? 'Please wait...' : (isConfirm ? 'Yes, Confirm' : 'Yes, Cancel')}
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}