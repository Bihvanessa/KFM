import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/common/Badge';

export const GivePage = () => {
  const { processDonation } = useApp();

  const presetAmounts = [5000, 10000, 20000, 50000];
  const [selectedAmount, setSelectedAmount] = useState(10000);
  const [customAmount, setCustomAmount] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    paymentMethod: 'Mobile Money (MTN)',
    purpose: 'Tithe'
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const finalAmount = useCustom ? Number(customAmount) || 0 : selectedAmount;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (finalAmount <= 0) {
      alert('Please enter a valid donation amount.');
      return;
    }

    setIsProcessing(true);

    // Simulate 2-second payment processing delay
    setTimeout(() => {
      const donationResult = processDonation({
        ...formData,
        amount: finalAmount
      });
      setIsProcessing(false);
      setReceipt(donationResult);
    }, 2000);
  };

  const resetForm = () => {
    setReceipt(null);
    setSelectedAmount(10000);
    setCustomAmount('');
    setUseCustom(false);
    setFormData({
      name: '',
      email: '',
      paymentMethod: 'Mobile Money (MTN)',
      purpose: 'Tithe'
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <Badge variant="accent">KINGDOM STEWARDSHIP</Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Online Giving & Tithes
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto font-medium">
          "Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver." (2 Corinthians 9:7)
        </p>
      </div>

      {!receipt ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
          
          <form onSubmit={handleSubmit} className="space-y-6 text-xs font-semibold">
            
            {/* Giving Purpose */}
            <div>
              <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
                1. Select Purpose of Giving
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['Tithe', 'Offering', 'Building Fund', 'Missions & Outreach'].map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFormData({ ...formData, purpose: p })}
                    className={`py-3 px-3 rounded-2xl text-xs font-bold transition-all border ${
                      formData.purpose === p
                        ? 'bg-blue-700 text-white border-blue-700 shadow-md'
                        : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Select Preset Amount */}
            <div>
              <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
                2. Select Amount (XAF)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {presetAmounts.map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => { setSelectedAmount(amt); setUseCustom(false); }}
                    className={`py-3.5 rounded-2xl font-black text-sm transition-all border ${
                      !useCustom && selectedAmount === amt
                        ? 'bg-blue-700 text-white border-blue-700 shadow-md'
                        : 'bg-slate-50 text-slate-900 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    {amt.toLocaleString()} XAF
                  </button>
                ))}
              </div>

              {/* Custom amount */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setUseCustom(!useCustom)}
                  className="text-xs font-bold text-blue-700 underline mb-2 block"
                >
                  {useCustom ? '← Choose preset amount' : 'Or enter custom amount...'}
                </button>
                {useCustom && (
                  <div className="relative">
                    <input
                      type="number"
                      min="500"
                      value={customAmount}
                      onChange={e => setCustomAmount(e.target.value)}
                      placeholder="Enter amount e.g. 75000"
                      className="w-full px-4 py-3 rounded-2xl border-2 border-blue-700 bg-slate-50 text-base font-bold outline-none"
                    />
                    <span className="absolute right-4 top-3.5 text-xs font-black text-slate-600">XAF</span>
                  </div>
                )}
              </div>
            </div>

            {/* Donor Information */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <label className="block text-xs font-black text-slate-900 uppercase tracking-wider">
                3. Donor Information
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="e.g. David Mba"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="david@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={formData.paymentMethod}
                  onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="Mobile Money (MTN)">Mobile Money (MTN MoMo)</option>
                  <option value="Orange Money">Orange Money</option>
                  <option value="Credit/Debit Card">Credit / Debit Card (Visa/Mastercard)</option>
                </select>
              </div>
            </div>

            {/* Summary & Submit Button (Red Prominent CTA) */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-sm font-bold text-slate-900">Total Giving Amount:</span>
                <span className="text-2xl font-black text-red-600">{finalAmount.toLocaleString()} XAF</span>
              </div>

              <button
                type="submit"
                disabled={isProcessing || finalAmount <= 0}
                className="w-full py-4 rounded-full bg-red-600 text-white font-black text-base hover:bg-red-700 shadow-xl transition-all active:scale-95 touch-target flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <span className="material-symbols-outlined animate-spin">progress_activity</span>
                    Processing Mobile Payment Simulation...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">favorite</span>
                    Proceed to Complete Giving ({finalAmount.toLocaleString()} XAF)
                  </>
                )}
              </button>
              
              <p className="text-[11px] text-center text-slate-500 font-medium">
                🔒 Frontend Prototype Mode — Simulated Checkout Flow
              </p>
            </div>

          </form>

        </div>
      ) : (
        /* PROTOTYPE SUCCESS RECEIPT SCREEN */
        <div className="bg-white border-2 border-emerald-500 rounded-3xl p-8 sm:p-12 shadow-2xl text-center space-y-6 animate-fadeIn">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <span className="material-symbols-outlined text-4xl">check_circle</span>
          </div>

          <div className="space-y-2">
            <Badge variant="success" className="px-4 py-1 text-xs">SIMULATED PAYMENT COMPLETED</Badge>
            <h2 className="text-3xl font-black text-slate-900">Thank You for Your Support!</h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto font-medium">
              Your transaction has been processed in prototype mode. A receipt summary is generated below.
            </p>
          </div>

          {/* Receipt Details Box */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 text-left max-w-md mx-auto space-y-3 text-xs font-semibold text-slate-900">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Transaction Ref:</span>
              <span className="font-mono text-blue-700 font-bold">{receipt.id}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Donor Name:</span>
              <span>{receipt.donorName}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Giving Purpose:</span>
              <span>{receipt.purpose}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Payment Method:</span>
              <span>{receipt.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold">
              <span>Amount Paid:</span>
              <span className="text-emerald-700 font-black">{receipt.amount.toLocaleString()} XAF</span>
            </div>
          </div>

          <button
            onClick={resetForm}
            className="px-8 py-3.5 rounded-full bg-blue-700 text-white font-extrabold text-sm hover:bg-blue-800 shadow"
          >
            Make Another Donation
          </button>
        </div>
      )}

    </div>
  );
};
