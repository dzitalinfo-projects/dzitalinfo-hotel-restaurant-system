import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { callApi } from '../services/api';

export default function RoomCalendar() {
    const navigate = useNavigate();
	const isGuestView = window.location.pathname.includes('/guest-calendar');
    const [rooms, setRooms] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [daysCount, setDaysCount] = useState(14); 
    const [startDate, setStartDate] = useState(new Date());

    // Filter states
    const [selectedRoomType, setSelectedRoomType] = useState('all');
    const [appliedRoomType, setAppliedRoomType] = useState('all');

    // Modal state for viewing reservation details when clicking a reserved cell
    const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
	    // Guest online order popup
    const [orderForm, setOrderForm] = useState(null);
    const [placing, setPlacing] = useState(false);
    const [orderError, setOrderError] = useState('');
    const [orderSuccess, setOrderSuccess] = useState('');
	const [company, setCompany] = useState(null);

    useEffect(() => {
        fetchCalendarData();
    }, []);

    const fetchCalendarData = async () => {
        setLoading(true);
        setError('');

        
        let activeClientCode = 'mpdggnaz_dzitalinfo-hotel-rooms-bookings'; 
        try {
    const saved = isGuestView ? localStorage.getItem('hotel_guest') : localStorage.getItem('hotel_user');
    if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.client_code) activeClientCode = parsed.client_code.trim();
    }
} catch (err) {
    console.error("Error reading client_code from localStorage:", err);
}

        console.log("--- TESTING CALENDAR AVAILABILITY API REQUEST ---");
        console.log("Action: get_calendar_availability");

        const res = await callApi('get_calendar_availability', { client_code: activeClientCode });

        console.log("Response received from server:", res);
        console.log("-------------------------------------------------");

        if (res && res.rooms) {
            setRooms(res.rooms);
            setBookings(res.bookings || []);
        } else {
            setError(res?.error || 'Failed to fetch calendar data.');
        }
		        if (isGuestView) {
            const compRes = await callApi('get_company_details', { client_code: activeClientCode });
            if (compRes?.company) setCompany(compRes.company);
        }
        setLoading(false);
    };

    const getDatesArray = () => {
        let dates = [];
        for (let i = 0; i < daysCount; i++) {
            let d = new Date(startDate);
            d.setDate(d.getDate() + i);
            dates.push(d);
        }
        return dates;
    };

    const datesList = getDatesArray();

    // Filter rooms based on applied submit action
    const filteredRooms = rooms.filter(room => {
        if (appliedRoomType === 'all') return true;
        return (room.room_type || '').toLowerCase() === appliedRoomType.toLowerCase();
    });

    const handleFilterSubmit = (e) => {
        e.preventDefault();
        setAppliedRoomType(selectedRoomType);
    };

    // Helper to check booking status for a specific room on a specific date
    const getRoomStatusForDate = (roomId, dateObj) => {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const formattedDate = `${year}-${month}-${day}`;

        const activeBooking = bookings.find(b => {
            if (parseInt(b.room_id) !== parseInt(roomId)) return false;
            
            const checkIn = b.check_in_date ? b.check_in_date.substring(0, 10) : '';
            const checkOut = b.check_out_date ? b.check_out_date.substring(0, 10) : '';

            if (checkIn === checkOut) {
                return formattedDate === checkIn;
            }
            return formattedDate >= checkIn && formattedDate < checkOut;
        });

        if (activeBooking) {
            return {
                status: activeBooking.booking_status,
                guest: activeBooking.full_name,
                bookingId: activeBooking.booking_id,
                checkIn: activeBooking.check_in_date,
                checkOut: activeBooking.check_out_date,
                roomId,
                                date: formattedDate,
                source: activeBooking.source || 'offline'
            };
        }
        return {
            status: 'available', 
            guest: null, 
            roomId,
            date: formattedDate
        };
    };
    
    // Cell Click Handler
        const handleCellClick = (info) => {
        const status = (info.status || '').toLowerCase();
        const isAvailable = status === 'available' || !info.status;

                if (isGuestView) {
            if (!isAvailable) return;
            navigate('/guest-bookings', {
                state: { roomId: info.roomId, checkInDate: info.date }
            });
            return;
        }

                if (isAvailable) {
            navigate('/bookings', { state: { roomId: info.roomId, checkInDate: info.date } });
        } else if (info.source === 'online_pending') {
            navigate('/online-orders');
        } else {
            setSelectedBookingDetails(info);
            setIsModalOpen(true);
        }
    };

    const orderNights = orderForm
        ? Math.round((new Date(orderForm.checkOut) - new Date(orderForm.checkIn)) / 86400000)
        : 0;

    const placeOrder = async (e) => {
        e.preventDefault();
        setOrderError('');

        let guest = {};
        try { guest = JSON.parse(localStorage.getItem('hotel_guest') || '{}'); } catch {}

        if (!guest.mobile || !guest.client_code) {
            setOrderError('Session expired. Please scan the QR code and verify again.');
            return;
        }
        if (!orderForm.guestName.trim()) {
            setOrderError('Please enter your name.');
            return;
        }
        if (orderNights <= 0) {
            setOrderError('Check-out date must be after check-in date.');
            return;
        }

        setPlacing(true);
        const res = await callApi('place_online_order', {
            client_code: guest.client_code,
            mobile: guest.mobile,
            guest_name: orderForm.guestName.trim(),
            room_id: orderForm.roomId,
            check_in: orderForm.checkIn,
            check_out: orderForm.checkOut
        });
        setPlacing(false);

        if (res?.success) {
            setOrderSuccess(`${res.message} Total: ₹${Number(res.amount).toFixed(2)} for ${res.total_nights} night(s).`);
            fetchCalendarData();
        } else {
            setOrderError(res?.error || 'Could not place order. Please try again.');
        }
    };

    return (
        <div style={{ maxWidth: '100%', boxSizing: 'border-box', padding: '10px 20px' }}>
		                        {isGuestView && company && (
                <div style={{
                    background: '#0f172a', color: '#fff', padding: '18px 22px',
                    borderRadius: '12px', marginBottom: '16px'
                }}>
                    <div style={{ fontSize: '26px', fontWeight: '700', lineHeight: 1.2 }}>
                        {company.company_name}
                    </div>
                    {company.phone && (
                        <a
                            href={`tel:${company.phone}`}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '6px', color: '#fff', textDecoration: 'none', fontSize: '14px', fontWeight: '600' }}
                        >
                            📞 Phone: {company.phone}
                        </a>
                    )}
                </div>
           
            )}
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '20px', 
                flexWrap: 'wrap', 
                gap: '15px',
                background: 'var(--card-bg)',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid var(--border-color)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
            }}>
                <div>
                    <h2 style={{ margin: '0 0 5px 0' }}>Rooms Availability Calendar</h2>
                    <p className="subtext" style={{ margin: 0 }}>Visual timeline of room occupancy and reservation schedules.</p>
                </div>
                
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {/* Room Type Filter Form with Submit Button */}
                    <form onSubmit={handleFilterSubmit} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <select 
                            value={selectedRoomType} 
                            onChange={(e) => setSelectedRoomType(e.target.value)}
                            style={{ padding: '8px 12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', color: 'var(--text-color)', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}
                        >
                            <option value="all">All</option>
                            <option value="executive">Executive</option>
                            <option value="premium">Premium</option>
                            <option value="suit">Suit</option>
                        </select>
                        <button 
                            type="submit"
                            style={{ padding: '8px 14px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', fontSize: '13px' }}
                        >
                            Submit
                        </button>
                    </form>

                    <select 
                        value={daysCount} 
                        onChange={(e) => setDaysCount(Number(e.target.value))}
                        style={{ padding: '8px 12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', color: 'var(--text-color)', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}
                    >
                        <option value={7}>7 Days View</option>
                        <option value={14}>14 Days View</option>
                        <option value={30}>30 Days View</option>
                    </select>

                    <div style={{ display: 'flex', gap: '6px' }}>
                        <button 
                            type="button"
                            onClick={() => {
                                let newDate = new Date(startDate);
                                newDate.setDate(newDate.getDate() - 7);
                                setStartDate(newDate);
                            }}
                            style={{ padding: '8px 12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', color: 'var(--text-color)', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', fontSize: '13px' }}
                        >
                            &larr; Prev
                        </button>
                        <button 
                            type="button"
                            onClick={() => setStartDate(new Date())}
                            style={{ padding: '8px 14px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', fontSize: '13px' }}
                        >
                            Today
                        </button>
                        <button 
                            type="button"
                            onClick={() => {
                                let newDate = new Date(startDate);
                                newDate.setDate(newDate.getDate() + 7);
                                setStartDate(newDate);
                            }}
                            style={{ padding: '8px 12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', color: 'var(--text-color)', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', fontSize: '13px' }}
                        >
                            Next &rarr;
                        </button>
                    </div>
                </div>
            </div>

            {error && <p className="error-msg">{error}</p>}

            {/* Legend */}
            <div style={{ display: 'flex', gap: '25px', marginBottom: '15px', fontSize: '13px', flexWrap: 'wrap', padding: '0 5px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '12px', height: '12px', background: '#ef4444', borderRadius: '50%', display: 'inline-block' }}></span>
                    <span style={{ fontWeight: '500' }}>{isGuestView ? 'Booked' : 'Offline Booking'}</span>
                </div>
                {!isGuestView && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '12px', height: '12px', background: '#3b82f6', borderRadius: '50%', display: 'inline-block' }}></span>
                        <span style={{ fontWeight: '500' }}>Online Booking</span>
                    </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '12px', height: '12px', background: '#f59e0b', borderRadius: '50%', display: 'inline-block' }}></span>
                    <span style={{ fontWeight: '500' }}>{isGuestView ? 'Requested (awaiting approval)' : 'Pending Online Order'}</span>
                </div>
                
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', background: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <p style={{ color: 'var(--text-color)', opacity: 0.7 }}>Loading availability matrix...</p>
                </div>
            ) : (
                <div style={{ 
                    width: '100%',
                    overflowX: 'auto', 
                    background: 'var(--card-bg)', 
                    borderRadius: '12px', 
                    border: '1px solid var(--border-color)',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                    paddingBottom: '5px'
                }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '850px', fontSize: '13px' }}>
                        <thead>
                            <tr style={{ background: 'var(--header-bg)', color: 'var(--header-text)' }}>
                                <th style={{ padding: '14px 16px', textAlign: 'left', borderBottom: '1px solid var(--border-color)', position: 'sticky', left: 0, background: 'var(--header-bg)', zIndex: 2, minWidth: '140px', boxShadow: '2px 0 5px rgba(0,0,0,0.1)' }}>
                                    Room / Type
                                </th>
                                {datesList.map((date, idx) => {
                                    const isToday = new Date().toDateString() === date.toDateString();
                                    return (
                                        <th key={idx} style={{ 
                                            padding: '12px 6px', 
                                            textAlign: 'center', 
                                            borderBottom: '1px solid var(--border-color)', 
                                            minWidth: '85px',
                                            background: isToday ? 'rgba(59, 130, 246, 0.2)' : 'transparent'
                                        }}>
                                            <div style={{ fontSize: '10px', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                {date.toLocaleDateString('en-US', { weekday: 'short' })}
                                            </div>
                                            <div style={{ fontSize: '13px', fontWeight: 'bold', marginTop: '2px' }}>
                                                {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </div>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRooms.length === 0 ? (
                                <tr>
                                    <td colSpan={datesList.length + 1} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                        No rooms found matching the selected type.
                                    </td>
                                </tr>
                            ) : (
                                filteredRooms.map(room => (
                                    <tr key={room.room_id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ 
                                            padding: '12px 16px', 
                                            fontWeight: 'bold', 
                                            position: 'sticky', 
                                            left: 0, 
                                            background: 'var(--card-bg)', 
                                            zIndex: 1, 
                                            borderRight: '1px solid var(--border-color)',
                                            boxShadow: '2px 0 5px rgba(0,0,0,0.05)'
                                        }}>
                                            <div style={{ fontSize: '13px' }}>Room #{room.room_number}</div>
                                            <div style={{ fontSize: '11px', fontWeight: 'normal', opacity: 0.7, marginTop: '2px' }}>
                                                {room.room_type} &bull; ₹{room.price_per_night}
                                            </div>
                                        </td>
                                        {datesList.map((date, idx) => {
                                            const info = getRoomStatusForDate(room.room_id, date);
                                            let bgCol = '#ecfdf5'; 
                                            let textCol = '#065f46';
                                            let borderCol = '#a7f3d0';

                                            const status = (info.status || '').toLowerCase();

                                                                                        let cellLabel = '✓ Available';
                                            if (status && status !== 'available') {
                                                if (info.source === 'online_pending') {
                                                    bgCol = '#fef3c7'; textCol = '#92400e'; borderCol = '#fcd34d';
                                                    cellLabel = isGuestView ? '🟡 Requested' : `🟡 ${info.guest || 'Pending'}`;
                                                  } else if (info.source === 'online' && !isGuestView) {
                                                    bgCol = '#dbeafe'; textCol = '#1e40af'; borderCol = '#93c5fd';
                                                    cellLabel = isGuestView ? '🔴 Booked' : `🔵 ${info.guest}`;
                                                } else {
                                                    bgCol = '#fee2e2'; textCol = '#991b1b'; borderCol = '#fca5a5';
                                                    cellLabel = isGuestView ? '🔴 Booked' : `🔴 ${info.guest}`;
                                                }
                                            }

                                            return (
                                                <td key={idx} style={{ padding: '8px 6px', textAlign: 'center' }}>
                                                    <div 
                                                        onClick={() => handleCellClick(info)}
                                                        style={{ 
                                                            background: bgCol, 
                                                            color: textCol, 
                                                            padding: '8px 4px', 
                                                            borderRadius: '6px', 
                                                            fontSize: '11px', 
                                                            fontWeight: '600',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                            cursor: 'pointer',
                                                            border: `1px solid ${borderCol}`,
                                                            boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                                                            transition: 'transform 0.1s ease'
                                                                                                                }} 
                                                        title={status === 'available' || !info.status ? 'Click to book' : (isGuestView ? 'Already booked' : `Reserved by ${info.guest}`)}
                                                    >
                                                            {cellLabel}
                                                    </div>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Booking Details Popup Modal */}
            {isModalOpen && selectedBookingDetails && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div style={{ background: '#ffffff', padding: '25px', borderRadius: '12px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', color: '#000' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#1e293b' }}>Reservation Details</h3>
                        <p style={{ margin: '6px 0', fontSize: '13px' }}><b>Booking ID:</b> #{selectedBookingDetails.bookingId}</p>
                        <p style={{ margin: '6px 0', fontSize: '13px' }}><b>Guest Name:</b> {selectedBookingDetails.guest}</p>
                        <p style={{ margin: '6px 0', fontSize: '13px' }}><b>Status:</b> <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{selectedBookingDetails.status}</span></p>
                        <p style={{ margin: '6px 0', fontSize: '13px' }}><b>Check-In:</b> {selectedBookingDetails.checkIn}</p>
                        <p style={{ margin: '6px 0', fontSize: '13px' }}><b>Check-Out:</b> {selectedBookingDetails.checkOut}</p>

                        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                            <button 
                                type="button" 
                                onClick={() => setIsModalOpen(false)} 
                                style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                            >
                                Close
                            </button>
                            <button 
                                type="button" 
                                onClick={() => {
                                    // లోకల్ స్టోరేజ్ నుండి డైనమిక్‌గా client_code తీసుకుని నావిగేట్ చేయడం
                                    let activeClientCode = 'mpdggnaz_dzitalinfo-hotel-rooms-bookings';
                                    try {
                                        const savedUser = localStorage.getItem('hotel_user');
                                        if (savedUser) {
                                            const parsed = JSON.parse(savedUser);
                                            if (parsed && parsed.client_code) {
                                                activeClientCode = parsed.client_code.trim();
                                            }
                                        }
                                    } catch (err) {
                                        console.error("Error reading client_code from localStorage:", err);
                                    }
                                    navigate(`/${activeClientCode}/viewbooking/${selectedBookingDetails.bookingId}`);
                                }} 
                                style={{ flex: 1, padding: '10px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                            >
                                View Booking
                            </button>
                        </div>
                    </div>
                </div>
            )}
			            {/* Guest Online Order Popup */}
            {orderForm && (
                <div style={{
                    position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '16px'
                }}>
                    <form onSubmit={placeOrder} style={{ background: '#fff', color: '#000', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '6px', color: '#1e293b' }}>Book Room #{orderForm.roomNumber}</h3>
                        <p style={{ marginTop: 0, fontSize: '13px', color: '#64748b' }}>
                            {orderForm.roomType} • ₹{orderForm.price} / night
                        </p>

                        {orderSuccess ? (
                            <>
                                <p style={{ background: '#ecfdf5', color: '#065f46', padding: '10px', borderRadius: '6px', fontSize: '13px' }}>{orderSuccess}</p>
                                <button type="button" onClick={() => setOrderForm(null)} style={{ width: '100%', padding: '10px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                                    Done
                                </button>
                            </>
                        ) : (
                            <>
                                {orderError && <p style={{ background: '#fee2e2', color: '#991b1b', padding: '8px', borderRadius: '6px', fontSize: '13px' }}>{orderError}</p>}

                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Your Name</label>
                                <input
                                    value={orderForm.guestName}
                                    onChange={e => setOrderForm({ ...orderForm, guestName: e.target.value })}
                                    placeholder="Full name"
                                    style={{ width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '6px', marginBottom: '12px' }}
                                />

                                <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Check-in</label>
                                        <input
                                            type="date"
                                            value={orderForm.checkIn}
                                            min={new Date().toLocaleDateString('en-CA')}
                                            onChange={e => setOrderForm({ ...orderForm, checkIn: e.target.value })}
                                            style={{ width: '100%', padding: '9px', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '6px' }}
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Check-out</label>
                                        <input
                                            type="date"
                                            value={orderForm.checkOut}
                                            min={orderForm.checkIn}
                                            onChange={e => setOrderForm({ ...orderForm, checkOut: e.target.value })}
                                            style={{ width: '100%', padding: '9px', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '6px' }}
                                        />
                                    </div>
                                </div>

                                <p style={{ fontSize: '14px', fontWeight: '600', margin: '4px 0 16px' }}>
                                    {orderNights > 0
                                        ? `Total: ₹${(orderNights * orderForm.price).toFixed(2)} (${orderNights} night${orderNights > 1 ? 's' : ''})`
                                        : 'Select valid dates'}
                                </p>

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button type="button" onClick={() => setOrderForm(null)} style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={placing} style={{ flex: 1, padding: '10px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', cursor: placing ? 'not-allowed' : 'pointer', fontWeight: '600', opacity: placing ? 0.6 : 1 }}>
                                        {placing ? 'Placing...' : 'Place Order'}
                                    </button>
                                </div>
                            </>
                        )}
                    </form>
                </div>
            )}
        </div>
    );
}