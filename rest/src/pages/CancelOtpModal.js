import React, { useState, useEffect } from "react";
import { API_BASE } from "../api/config";

const AUTH = "key=dzital_key&pswd=Hibujji@123";

// Asks the customer for a fresh OTP before an order or item is cancelled
function CancelOtpModal({ mobile, clientCode, title, onClose, onVerified }) {
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const sendOtp = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        `${API_BASE}?${AUTH}&transac=send_otp&mobile=${encodeURIComponent(mobile)}&client_code=${encodeURIComponent(clientCode)}&module=rest`
      );
      const data = await res.json();
      if (data.status !== "sms_from_browser" || !data.otp) {
        setError(data.message || "Could not send OTP.");
        return;
      }
      // The SMS is sent from the browser, same as on the order page
      const params = `${AUTH}&transac=check_otp&mobile=${encodeURIComponent(mobile)}&otp=${data.otp}`;
      await fetch(`https://dzitalinfo.com/dzital_restaurant/navy_api?${params}`, { mode: "no-cors" });
      setSent(true);
      setResendIn(30);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const verifyAndCancel = async () => {
    if (otp.length < 4) {
      setError("Enter the OTP.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        `${API_BASE}?${AUTH}&transac=verify_otp&mobile=${encodeURIComponent(mobile)}&otp=${otp}&client_code=${encodeURIComponent(clientCode)}&module=rest`
      );
      const data = await res.json();
      if (data.status !== "verified") {
        setError(data.message || "Invalid OTP");
        return;
      }
      await onVerified(data.token);
      onClose();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4" style={{ zIndex: 100 }}>
      <div className="bg-white rounded-2xl shadow-2xl p-5 w-full max-w-sm">
        <h2 className="text-base font-extrabold text-red-700 mb-1">{title}</h2>
        <p className="text-xs text-gray-500 mb-3">Verify the OTP sent to {mobile} to cancel.</p>

        <button
          onClick={sendOtp}
          disabled={busy || resendIn > 0}
          className="w-full mb-3 border border-gray-300 rounded-lg py-2 text-xs font-bold text-gray-800 disabled:text-gray-400 cursor-pointer"
        >
          {resendIn > 0 ? `Resend in ${resendIn}s` : sent ? "Resend OTP" : "Send OTP"}
        </button>

        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          maxLength={6}
          inputMode="numeric"
          placeholder="Enter OTP"
          className="w-full border border-gray-300 rounded-lg p-2.5 text-center text-sm text-gray-900"
        />

        {error && <p className="text-red-600 text-xs font-semibold mt-2">{error}</p>}

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} disabled={busy} className="px-3.5 py-2 rounded-lg bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer">
            Keep Order
          </button>
          <button onClick={verifyAndCancel} disabled={busy} className="px-3.5 py-2 rounded-lg bg-red-600 disabled:bg-gray-400 text-white text-xs font-extrabold cursor-pointer">
            {busy ? "Please wait..." : "Verify & Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CancelOtpModal;