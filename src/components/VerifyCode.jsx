import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function VerifyCode() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleVerify = (e) => {
    e.preventDefault();
    if (code === '1111') {
      navigate('/authority');
    } else {
      setError('Invalid code. Use 1111 for testing.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#B8E3E9' }}>
      <div className="rounded-lg shadow-lg p-8 w-full max-w-md" style={{ backgroundColor: '#93B1B5' }}>
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-2">Verify Authority Access</h1>
        <p className="text-gray-700 text-center mb-6">
          Enter test code: <strong>1111</strong>
        </p>
        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="Enter 4-digit code"
            className="w-full px-4 py-2 rounded-lg border border-gray-400 text-center text-2xl"
            style={{ backgroundColor: '#B8E3E9', color: '#0B2E33' }}
            autoFocus
            required
          />
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded text-sm">{error}</div>}
          <button
            type="submit"
            className="w-full py-2 rounded-lg font-semibold"
            style={{ backgroundColor: '#4F7C82', color: 'white' }}
          >
            Verify & Login
          </button>
        </form>
      </div>
    </div>
  );
}