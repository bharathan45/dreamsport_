import React, { useState, useRef } from 'react';
import { ShopInfo, Estimate, Bill } from '../types';
import { saveShopInfo } from '../services/storage';
import { DEFAULT_SHOP_INFO } from '../data/initialData';
import { dreamSportsLogoBase64 } from '../data/logoData';
import { signatureImageBase64 } from '../data/signatureData';
import { DreamSportsLogo } from './DreamSportsLogo';
import { Signature } from './Signature';
import { exportSingleBillPDF } from '../services/pdfExport';
import {
  Store,
  Upload,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertCircle,
  FileDown,
  Sparkles,
  Eye,
  Info,
} from 'lucide-react';

interface SettingsProps {
  shopInfo: ShopInfo;
  onUpdateShopInfo: (updated: ShopInfo) => void;
}

export const Settings: React.FC<SettingsProps> = ({ shopInfo, onUpdateShopInfo }) => {
  const [formData, setFormData] = useState<ShopInfo>({
    name: shopInfo.name || '',
    tagline: shopInfo.tagline || '',
    systemTitle: shopInfo.systemTitle || '',
    address: shopInfo.address || '',
    phone: shopInfo.phone || '',
    email: shopInfo.email || '',
    instagram: shopInfo.instagram || '',
    logoBase64: shopInfo.logoBase64 || '',
    signatoryName: shopInfo.signatoryName || 'Manojkumar. M',
    signatureBase64: shopInfo.signatureBase64 || '',
    gstin: shopInfo.gstin || '',
    upiId: shopInfo.upiId || '',
    bankDetails: shopInfo.bankDetails || '',
  });

  const [previewBg, setPreviewBg] = useState<'dark' | 'paper'>('dark');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const signatureFileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: keyof ShopInfo, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
    setSuccessMessage(null);
  };

  // Helper to read and compress image file to Base64
  const processImageFile = (
    file: File,
    maxWidth: number,
    maxHeight: number,
    onSuccess: (base64: string) => void
  ) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (PNG, JPG, SVG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Maintain aspect ratio while keeping storage size optimal
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          // Export as clean PNG to preserve alpha transparency
          const compressedBase64 = canvas.toDataURL('image/png', 0.95);
          onSuccess(compressedBase64);
        } else {
          onSuccess(e.target?.result as string);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file, 800, 800, (base64) => {
        setFormData((prev) => ({ ...prev, logoBase64: base64 }));
        setHasUnsavedChanges(true);
        setSuccessMessage('New logo loaded. Remember to click "Save Settings" to apply!');
      });
    }
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file, 600, 300, (base64) => {
        setFormData((prev) => ({ ...prev, signatureBase64: base64 }));
        setHasUnsavedChanges(true);
        setSuccessMessage('New signature loaded. Click "Save Settings" to apply!');
      });
    }
  };

  const handleResetLogoToDefault = () => {
    setFormData((prev) => ({ ...prev, logoBase64: '' }));
    setHasUnsavedChanges(true);
    setSuccessMessage('Logo reset to official default DREAM SPORTS logo.');
  };

  const handleResetSignatureToDefault = () => {
    setFormData((prev) => ({
      ...prev,
      signatureBase64: '',
      signatoryName: 'Manojkumar. M',
    }));
    setHasUnsavedChanges(true);
    setSuccessMessage('Signature reset to official Manojkumar. M signature.');
  };

  const handleResetAllDefaults = () => {
    if (
      window.confirm(
        'Are you sure you want to reset all shop information and logos to factory defaults?'
      )
    ) {
      setFormData({ ...DEFAULT_SHOP_INFO, logoBase64: '', signatureBase64: '' });
      saveShopInfo({ ...DEFAULT_SHOP_INFO, logoBase64: '', signatureBase64: '' });
      onUpdateShopInfo({ ...DEFAULT_SHOP_INFO, logoBase64: '', signatureBase64: '' });
      setHasUnsavedChanges(false);
      setSuccessMessage('All shop details have been reset to factory defaults.');
    }
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);

    try {
      saveShopInfo(formData);
      onUpdateShopInfo(formData);
      setHasUnsavedChanges(false);
      setSuccessMessage('Shop settings, logo, and business details saved successfully!');
      setTimeout(() => {
        setSuccessMessage(null);
      }, 4000);
    } catch (err) {
      setErrorMessage('Failed to save settings to localStorage. Please check storage capacity.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadSamplePDF = () => {
    const sampleBill: Bill = {
      id: 'SAMPLE_TEST',
      billNumber: 'BILL-SAMPLE',
      estimateId: 'EST-SAMPLE',
      estimateNumber: 'EST-SAMPLE',
      date: new Date().toLocaleDateString('en-IN'),
      customerName: 'Sample Customer (Testing)',
      mobileNumber: '9876543210',
      items: [
        {
          id: '1',
          productName: 'Professional Cricket Bat (English Willow)',
          quantity: 1,
          rate: 4500,
          amount: 4500,
        },
        {
          id: '2',
          productName: 'Sports Team Jersey Set',
          quantity: 5,
          rate: 650,
          amount: 3250,
        },
      ],
      totalAmount: 7750,
      receivedAmount: 7750,
      remainingAmount: 0,
      paymentStatus: 'Paid',
      paymentMethod: 'UPI / GPay / PhonePe',
      transactionId: 'UPI-REF-99281',
      createdAt: new Date().toISOString(),
    };

    exportSingleBillPDF(sampleBill, formData);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-blue-600/20 border border-blue-500/30 rounded-2xl text-blue-400">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Shop & Billing Settings</h1>
              <p className="text-xs text-slate-400">
                Update shop logo, address, phone number, authorized signature, and payment configuration.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadSamplePDF}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 transition-all cursor-pointer shadow-sm"
            title="Download a test PDF invoice with current settings"
          >
            <FileDown className="w-4 h-4 text-amber-400" />
            <span>Test PDF Output</span>
          </button>

          <button
            type="button"
            onClick={handleResetAllDefaults}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/80 hover:bg-rose-950/40 text-slate-300 hover:text-rose-300 text-xs font-semibold rounded-xl border border-slate-700 hover:border-rose-500/30 transition-all cursor-pointer"
            title="Reset all fields to factory defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={isSaving}
            className={`flex items-center gap-2 px-5 py-2.5 text-xs font-black rounded-xl shadow-lg transition-all cursor-pointer ${
              hasUnsavedChanges
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white animate-pulse shadow-emerald-900/40'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-900/40'
            }`}
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* Notifications Alert */}
      {successMessage && (
        <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-sm shadow-md animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-sm shadow-md">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          <span className="font-medium">{errorMessage}</span>
        </div>
      )}

      {hasUnsavedChanges && !successMessage && (
        <div className="flex items-center justify-between p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-300 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
            <span>You have unsaved changes. Click <strong>"Save Settings"</strong> to apply across the app and PDFs.</span>
          </div>
          <button
            onClick={() => handleSave()}
            className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 text-xs cursor-pointer"
          >
            Save Now
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: Logo & Signature Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Logo Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Shop Official Logo</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    Transparent PNG
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Displayed on Header, Estimates, Formal Invoices & PDF receipts.
                </p>
              </div>

              {/* Toggle preview background */}
              <div className="flex items-center bg-slate-950 rounded-xl p-1 border border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPreviewBg('dark')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                    previewBg === 'dark'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Dark UI
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewBg('paper')}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                    previewBg === 'paper'
                      ? 'bg-white text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Paper Bill
                </button>
              </div>
            </div>

            {/* Live Logo Preview Box */}
            <div
              className={`rounded-2xl p-6 flex flex-col items-center justify-center min-h-[160px] border transition-all ${
                previewBg === 'dark'
                  ? 'bg-slate-950 border-blue-900/40'
                  : 'bg-white border-slate-300 shadow-inner'
              }`}
            >
              <DreamSportsLogo
                size="md"
                customLogo={formData.logoBase64}
                showTagline={false}
              />
              <span
                className={`text-[11px] font-bold mt-3 tracking-wider uppercase ${
                  previewBg === 'dark' ? 'text-amber-400/80' : 'text-slate-700'
                }`}
              >
                {formData.name || 'DREAM SPORTS'}
              </span>
            </div>

            {/* Logo Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                ref={logoFileInputRef}
                onChange={handleLogoUpload}
                accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                className="hidden"
              />

              <button
                type="button"
                onClick={() => logoFileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-blue-900/30"
              >
                <Upload className="w-4 h-4" />
                <span>Upload New Logo</span>
              </button>

              {formData.logoBase64 && (
                <button
                  type="button"
                  onClick={handleResetLogoToDefault}
                  className="flex items-center gap-1.5 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 text-xs font-medium rounded-xl border border-slate-700 transition-colors cursor-pointer"
                  title="Reset to default DREAM SPORTS emblem"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Use Default</span>
                </button>
              )}
            </div>

            <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <Info className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
              <span>
                Upload any PNG image with a transparent background. The system automatically preserves transparency and optimizes it for crisp PDF printing.
              </span>
            </div>
          </div>

          {/* Signature Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Authorized Signatory & Signature</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Bill Endorsement
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Printed on the bottom-right signatory box of all generated bills.
              </p>
            </div>

            {/* Signatory Name input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Signatory Person / Authority Name
              </label>
              <input
                type="text"
                value={formData.signatoryName || ''}
                onChange={(e) => handleChange('signatoryName', e.target.value)}
                placeholder="e.g. Manojkumar. M"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-500 font-medium"
              />
            </div>

            {/* Live Signature Preview on paper card */}
            <div className="bg-white rounded-2xl p-5 border border-slate-300 shadow-inner flex flex-col items-center justify-center min-h-[120px]">
              <p className="text-[10px] font-bold text-slate-500 uppercase">
                For {formData.name || 'DREAM SPORTS'}
              </p>
              <div className="h-12 flex items-center justify-center my-1">
                <Signature
                  width={150}
                  height={44}
                  customSignature={formData.signatureBase64}
                  signatoryName={formData.signatoryName}
                />
              </div>
              <div className="border-b border-slate-800 w-44"></div>
              <p className="text-[11px] font-semibold text-slate-700 mt-1">
                {formData.signatoryName ? `${formData.signatoryName} (Authorized Signatory)` : 'Authorized Signatory'}
              </p>
            </div>

            {/* Signature Upload Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                ref={signatureFileInputRef}
                onChange={handleSignatureUpload}
                accept="image/png,image/jpeg,image/jpg,image/webp"
                className="hidden"
              />

              <button
                type="button"
                onClick={() => signatureFileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-900/30"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Custom Signature</span>
              </button>

              {formData.signatureBase64 && (
                <button
                  type="button"
                  onClick={handleResetSignatureToDefault}
                  className="flex items-center gap-1.5 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 text-xs font-medium rounded-xl border border-slate-700 transition-colors cursor-pointer"
                  title="Reset to default Manojkumar signature"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Default Signature</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Store Identity & Contact Details */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Store className="w-5 h-5 text-amber-400" />
              <span>Business & Contact Information</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              These details appear on invoice headers, estimate slips, and contact banners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Shop Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Store / Enterprise Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="e.g. DREAM SPORTS"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-semibold"
              />
            </div>

            {/* Tagline */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Brand Tagline / Slogan
              </label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => handleChange('tagline', e.target.value)}
                placeholder="e.g. DREAM IT..! BELIEVE IT..! ACHIEVE IT..!"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all italic text-amber-300"
              />
            </div>

            {/* System Title */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Portal / System Title
              </label>
              <input
                type="text"
                value={formData.systemTitle}
                onChange={(e) => handleChange('systemTitle', e.target.value)}
                placeholder="e.g. Estimate Bill Processing System (Admin Only)"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Store Full Physical Address <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={2}
                required
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="e.g. 259/1. MAIN BAZAR, OPP.GOAT MARKET, ETTAYAPURAM, TUTICORIN (DISTRICT) - 628902."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all leading-relaxed"
              />
            </div>

            {/* Phone Numbers */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Contact Phone Number(s) <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="e.g. 82201 16428 / 90436 36428"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
              />
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Official Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="e.g. dreamsportstn69@gmail.com"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
              />
            </div>

            {/* Instagram */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Instagram Profile / Handle
              </label>
              <input
                type="text"
                value={formData.instagram}
                onChange={(e) => handleChange('instagram', e.target.value)}
                placeholder="e.g. dreamsports_tn69"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* GSTIN / Tax ID */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                GSTIN / Tax ID (Optional)
              </label>
              <input
                type="text"
                value={formData.gstin || ''}
                onChange={(e) => handleChange('gstin', e.target.value)}
                placeholder="e.g. 33AAAAA0000A1Z5"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all uppercase"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Payment Details (UPI & Bank) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <span>Payment & Banking Details (Optional)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Optionally print UPI ID or bank account details on generated tax invoices for smooth customer transactions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Store UPI ID / VPA
              </label>
              <input
                type="text"
                value={formData.upiId || ''}
                onChange={(e) => handleChange('upiId', e.target.value)}
                placeholder="e.g. 8220116428@upi or dreamsports@okhdfcbank"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono text-emerald-300"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Bank Account & IFSC
              </label>
              <input
                type="text"
                value={formData.bankDetails || ''}
                onChange={(e) => handleChange('bankDetails', e.target.value)}
                placeholder="e.g. HDFC Bank - A/C: 502000..., IFSC: HDFC0001234"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Live Invoice Header Preview */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-bold text-white">Live Invoice Header Preview</h2>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              Real-time representation of printed documents
            </span>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-300 shadow-md font-sans space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between border-b-2 border-slate-900 pb-4 gap-4 text-center sm:text-left">
              <div className="flex items-center gap-4">
                <DreamSportsLogo size="sm" customLogo={formData.logoBase64} />
              </div>

              <div className="text-right space-y-1">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  {formData.name || 'DREAM SPORTS'}
                </h3>
                <p className="text-xs font-bold text-blue-900 uppercase tracking-widest">
                  {formData.tagline || 'DREAM IT..! BELIEVE IT..! ACHIEVE IT..!'}
                </p>
                <p className="text-[11px] text-slate-600 max-w-sm leading-tight">
                  {formData.address || 'Address goes here'}
                </p>
                <p className="text-[11px] text-slate-700 font-medium">
                  Ph: {formData.phone || 'Phone'} | Email: {formData.email || 'Email'}
                </p>
                {formData.gstin && (
                  <p className="text-[11px] text-slate-800 font-bold">
                    GSTIN: {formData.gstin}
                  </p>
                )}
                {formData.upiId && (
                  <p className="text-[11px] text-blue-900 font-semibold">
                    UPI ID: {formData.upiId}
                  </p>
                )}
              </div>
            </div>

            <div className="text-center py-1.5 bg-slate-900 text-white rounded-lg">
              <span className="text-xs font-black tracking-widest uppercase text-amber-400">
                SAMPLE TAX INVOICE HEADER
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Save Action Bar */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={handleDownloadSamplePDF}
            className="flex items-center gap-2 px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold rounded-2xl border border-slate-700 transition-all cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-amber-400" />
            <span>Download Sample PDF</span>
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 hover:opacity-95 text-white text-sm font-black rounded-2xl shadow-xl shadow-blue-900/40 transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            <span>{isSaving ? 'Saving Settings...' : 'Save All Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
