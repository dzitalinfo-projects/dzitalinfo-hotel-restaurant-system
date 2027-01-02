import React, { useState, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useAuth } from "../context/AuthContext";

function LoginQrButton({ name, password }) {
  const { clientCode } = useAuth();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const qrRef = useRef(null);

  const basePath = window.location.hostname.endsWith(".app.github.dev")
    ? ""
    : "/dzitalinfo-hotel-restaurant-system/rest";

  const link = `${window.location.origin}${basePath}/login#${new URLSearchParams({
    client: clientCode,
    u: name,
    p: password,
  })}`;

  const download = () => {
    const a = document.createElement("a");
    a.href = qrRef.current.querySelector("canvas").toDataURL("image/png");
    a.download = `login-qr-${name}.png`;
    a.click();
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="px-2 py-1 bg-blue-500 text-white rounded">
        Login QR
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded text-black text-center w-80" ref={qrRef}>
            <h2 className="font-bold mb-3">{name}</h2>
            <QRCodeCanvas value={link} size={220} includeMargin />
                        <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-2 text-blue-600 underline break-all text-xs"
            >
              {link}
            </a>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))}
              className="mt-2 px-3 py-1 bg-indigo-600 text-white rounded"
            >
              Copy Link
            </button>
            <div className="flex justify-center gap-2 mt-4">
              <button type="button" onClick={download} className="px-3 py-1 bg-green-600 text-white rounded">Download</button>
              <button type="button" onClick={() => setOpen(false)} className="px-3 py-1 bg-gray-400 text-white rounded">Close</button>
            </div>
          </div>
        </div>
      )}

            {copied && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]">
          <div className="bg-white p-6 rounded shadow-lg text-black text-center w-72">
            <h3 className="text-lg font-bold text-green-600 mb-2">Link copied!</h3>
            <p className="text-sm text-gray-600 mb-4">Login link for {name} is copied.</p>
            <button
              type="button"
              onClick={() => setCopied(false)}
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              OK
            </button>
          </div>
        </div>
      )}
      
    </>
  );
}

export default LoginQrButton;