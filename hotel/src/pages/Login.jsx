import React, { useState, useEffect } from 'react';
import { callApi } from '../services/api';
import { QRCodeSVG } from 'qrcode.react';

const PUBLIC_URL = (import.meta.env.VITE_PUBLIC_URL || window.location.origin).replace(/\/$/, '');

export default function Login({ onLoginSuccess }) {
    const [clientCode, setClientCode] = useState('');
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('1234');
    const [error, setError] = useState('');
    const [linkCopied, setLinkCopied] = useState(false);
    const [showBookingQr, setShowBookingQr] = useState(false);

    const copyGuestLink = async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(guestLink);
            } else {
                // http / LAN IP lo clipboard API pani cheyyadu — fallback
                const ta = document.createElement('textarea');
                ta.value = guestLink;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            }
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
        } catch (err) {
            alert('Copy failed. Please copy the link manually.');
        }
    };
	const trimmedCode = clientCode.trim();
    const guestLink = `${PUBLIC_URL}${import.meta.env.BASE_URL}guest-login?client=${encodeURIComponent(trimmedCode)}`;

    useEffect(() => {
        if (!trimmedCode) {
            setShowBookingQr(false);
            return;
        }
        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                const res = await callApi('get_qr_status', { client_code: trimmedCode });
                if (!cancelled) {
                    setShowBookingQr(Number(res?.show_booking_qr) === 1);
                }
            } catch {
                if (!cancelled) {
                    setShowBookingQr(false);
                }
            }
        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [trimmedCode]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        const payload = { username, password, client_code: clientCode };
        
        console.log("--- TESTING LOGIN API REQUEST ---");
        console.log("Action: login");
        console.log("Payload sent to server:", payload);

        const res = await callApi('login', payload);

        console.log("Response received from server:", res);
        console.log("----------------------------------");

        if (res.user_id) {
            onLoginSuccess(res);
        } else {
            setError(res.error || 'Invalid username, password, or client code.');
        }
    };

    return (
        <div className="login-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-color)' }}>
            <form onSubmit={handleLogin} className="login-form" style={{ background: 'var(--card-bg)', padding: '30px', borderRadius: '12px', border: '1px solid var(--border-color)', width: '100%', maxWidth: '380px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <h2 style={{ marginTop: 0, marginBottom: '5px' }}>Hotel System Login</h2>
                <p className="subtext" style={{ marginBottom: '20px', fontSize: '12px', color: '#64748b' }}>dzitalinfo-hotel-rooms-bookings</p>
                
                {error && <p className="error-msg" style={{ background: '#fee2e2', color: '#991b1b', padding: '8px', borderRadius: '6px', marginBottom: '15px', fontSize: '13px' }}>{error}</p>}
                
                <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '5px' }}>Client Code</label>
                    <input 
                        type="text" 
                        value={clientCode} 
                        onChange={e => setClientCode(e.target.value)} 
                        placeholder="e.g. mpdggnaz_dzitalinfo-hotel-rooms-bookings" 
                        required 
                        style={{ width: '100%', padding: '9px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', fontSize: '13px' }} 
                    />
                </div>

                <div className="form-group" style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '5px' }}>Username</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={e => setUsername(e.target.value)} 
                        required 
                        style={{ width: '100%', padding: '9px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', fontSize: '13px' }} 
                    />
                </div>

                <div className="form-group" style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '5px' }}>Password</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={e => setPassword(e.target.value)} 
                        required 
                        style={{ width: '100%', padding: '9px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', fontSize: '13px' }} 
                    />
                </div>

                <button type="submit" className="login-btn" style={{ width: '100%', padding: '11px', backgroundColor: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>Login</button>
                {trimmedCode && showBookingQr && (
    <div style={{ marginTop: '22px', paddingTop: '18px', borderTop: '1px dashed var(--border-color)', textAlign: 'center' }}>
        <p style={{ margin: '0 0 12px', fontSize: '13px', fontWeight: '600' }}>Scan to check room availability</p>
        <div style={{ display: 'inline-block', padding: '10px', background: '#fff', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <QRCodeSVG value={guestLink} size={160} level="M" />
        </div>
        <p style={{ margin: '10px 0 0', fontSize: '11px', color: '#64748b', wordBreak: 'break-all' }}>{guestLink}</p>
		        <button
            type="button"
            onClick={copyGuestLink}
            style={{
                marginTop: '10px', padding: '8px 16px', fontSize: '13px', fontWeight: '600',
                background: linkCopied ? '#16a34a' : 'var(--primary-color)',
                color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer'
            }}
        >
            {linkCopied ? '✓ Link Copied' : '📋 Copy Link'}
        </button>
    </div>
)}
            </form>
        </div>
    );
}