import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { callApi } from '../services/api';

const RESEND_SECONDS = 30;
const CALENDAR_ROUTE = '/guest-calendar'; // App.jsx lo RoomCalendar route idhi

export default function GuestOtpLogin() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const clientCode = (searchParams.get('client') || '').trim();

    const [step, setStep] = useState('mobile');   // 'mobile' | 'otp'
    const [mobile, setMobile] = useState('');
    const [otpInput, setOtpInput] = useState('');
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const [sending, setSending] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [resendIn, setResendIn] = useState(0);

    // Resend countdown
    useEffect(() => {
        if (resendIn <= 0) return;
        const t = setTimeout(() => setResendIn(s => s - 1), 1000);
        return () => clearTimeout(t);
    }, [resendIn]);

    const sendOtp = async () => {
        setError('');
        setInfo('');

        if (!/^[6-9]\d{9}$/.test(mobile)) {
            setError('Enter a valid 10-digit mobile number.');
            return;
        }

        setSending(true);
        const res = await callApi('send_otp', { client_code: clientCode, mobile });
        setSending(false);

        if (res?.success) {
            setStep('otp');
            setOtpInput('');
            setResendIn(RESEND_SECONDS);
            setInfo(res.message || `OTP sent to ${mobile}`);
        } else {
            setError(res?.error || 'Could not send OTP. Please try again.');
        }
    };

    const verifyOtp = async (e) => {
        e.preventDefault();
        setError('');

        setVerifying(true);
        const res = await callApi('verify_otp', { client_code: clientCode, mobile, otp: otpInput });
        setVerifying(false);

        if (res?.success) {
            localStorage.setItem('hotel_guest', JSON.stringify({
                client_code: clientCode,
                mobile,
                verified_at: new Date().toISOString()
            }));
            navigate(CALENDAR_ROUTE, { replace: true });
        } else {
            setError(res?.error || 'Invalid OTP.');
        }
    };

    const inputStyle = { width: '100%', padding: '11px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-color)', fontSize: '15px' };
    const btnStyle = (disabled) => ({ width: '100%', padding: '12px', backgroundColor: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: '14px', opacity: disabled ? 0.6 : 1 });
    const linkBtn = (muted) => ({ background: 'none', border: 'none', color: muted ? '#94a3b8' : 'var(--primary-color)', cursor: muted ? 'default' : 'pointer', padding: 0 });

    if (!clientCode) {
        return (
            <div style={{ padding: '40px 16px', textAlign: 'center' }}>
                <h3>Invalid link</h3>
                <p style={{ color: '#64748b' }}>Please scan the QR code again.</p>
            </div>
        );
    }

    const verifyDisabled = otpInput.length !== 4 || verifying;

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '16px', boxSizing: 'border-box', background: 'var(--bg-color)' }}>
            <div style={{ background: 'var(--card-bg)', padding: '26px', borderRadius: '12px', border: '1px solid var(--border-color)', width: '100%', maxWidth: '380px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <h2 style={{ marginTop: 0, marginBottom: '5px' }}>Check Room Availability</h2>
                <p style={{ marginTop: 0, marginBottom: '20px', fontSize: '12px', color: '#64748b' }}>Verify your mobile number to continue</p>

                {error && <p style={{ background: '#fee2e2', color: '#991b1b', padding: '8px', borderRadius: '6px', marginBottom: '15px', fontSize: '13px' }}>{error}</p>}
                {info && !error && <p style={{ background: '#ecfdf5', color: '#065f46', padding: '8px', borderRadius: '6px', marginBottom: '15px', fontSize: '13px' }}>{info}</p>}

                {step === 'mobile' ? (
                    <>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '5px' }}>Mobile Number</label>
                        <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={mobile}
                            onChange={e => setMobile(e.target.value.replace(/\D/g, ''))}
                            placeholder="10-digit mobile number"
                            style={{ ...inputStyle, marginBottom: '18px' }}
                        />
                        <button type="button" onClick={sendOtp} disabled={sending} style={btnStyle(sending)}>
                            {sending ? 'Sending...' : 'Send OTP'}
                        </button>
                    </>
                ) : (
                    <form onSubmit={verifyOtp}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '5px' }}>Enter OTP</label>
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            autoFocus
                            value={otpInput}
                            onChange={e => setOtpInput(e.target.value.replace(/\D/g, ''))}
                            placeholder="4-digit OTP"
                            style={{ ...inputStyle, letterSpacing: '6px', textAlign: 'center', marginBottom: '18px' }}
                        />
                        <button type="submit" disabled={verifyDisabled} style={btnStyle(verifyDisabled)}>
                            {verifying ? 'Verifying...' : 'Verify & Continue'}
                        </button>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px', fontSize: '13px' }}>
                            <button type="button" onClick={() => { setStep('mobile'); setError(''); setInfo(''); }} style={linkBtn(false)}>
                                Change number
                            </button>
                            <button type="button" onClick={sendOtp} disabled={resendIn > 0 || sending} style={linkBtn(resendIn > 0 || sending)}>
                                {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}