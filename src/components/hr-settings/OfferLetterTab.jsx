import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  RefreshCw,
  Mail,
  Download,
  Search,
  CheckCircle2,
  X,
  Send,
  FileText,
} from 'lucide-react';
import config from '../../config';

const getToken = () => localStorage.getItem('adminToken');
const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: getToken() || '',
});

const INITIAL_FORM = {
  candidateName: '',
  candidateEmail: '',
  candidatePhone: '',
  candidateAddress: '',
  designation: '',
  department: '',
  employmentType: 'Full-Time',
  workLocation: 'On-site',
  joiningDate: '',
  offerValidTill: '',
  ctcAnnual: '',
  monthlySalary: '',
  workingHours: '9:30 AM - 6:30 PM (Monday to Saturday)',
  probationMonths: 3,
  noticePeriodDays: 30,
  benefits: '',
  customTerms: '',
  hrSignatoryName: 'HR Department',
  hrSignatoryTitle: 'Human Resources Manager',
  ccEmail: '',
  status: 'Draft',
};

const STATUS_STYLES = {
  Draft: 'bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-gray-300',
  Sent: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Accepted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Declined: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

const OfferLetterTab = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sendingId, setSendingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState(null); // { type: 'success' | 'error', text: string }

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [showModal, setShowModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const [mailModalOffer, setMailModalOffer] = useState(null);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [ccEmail, setCcEmail] = useState('');

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  };

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const qs = params.toString();
      const res = await fetch(`${config.apiUrl}/offer-letters${qs ? `?${qs}` : ''}`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setOffers(data.data || []);
      } else {
        setError(data.message || 'Failed to fetch offer letters');
      }
    } catch {
      setError('Network error while fetching offer letters');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchOffers();
    }, 250);
    return () => clearTimeout(t);
  }, [fetchOffers]);

  const openModal = (offer = null) => {
    setEditingOffer(offer);
    if (offer) {
      setFormData({
        candidateName: offer.candidateName || '',
        candidateEmail: offer.candidateEmail || '',
        candidatePhone: offer.candidatePhone || '',
        candidateAddress: offer.candidateAddress || '',
        designation: offer.designation || '',
        department: offer.department || '',
        employmentType: offer.employmentType || 'Full-Time',
        workLocation: offer.workLocation || 'On-site',
        joiningDate: offer.joiningDate ? String(offer.joiningDate).split('T')[0] : '',
        offerValidTill: offer.offerValidTill ? String(offer.offerValidTill).split('T')[0] : '',
        ctcAnnual: offer.ctcAnnual ?? '',
        monthlySalary: offer.monthlySalary ?? '',
        workingHours: offer.workingHours || '9:30 AM - 6:30 PM (Monday to Saturday)',
        probationMonths: offer.probationMonths ?? 3,
        noticePeriodDays: offer.noticePeriodDays ?? 30,
        benefits: offer.benefits || '',
        customTerms: offer.customTerms || '',
        hrSignatoryName: offer.hrSignatoryName || 'HR Department',
        hrSignatoryTitle: offer.hrSignatoryTitle || 'Human Resources Manager',
        ccEmail: '',
        status: offer.status || 'Draft',
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setShowModal(true);
  };

  const handleSave = async (e, sendEmail = false) => {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editingOffer ? 'PUT' : 'POST';
      const url = editingOffer
        ? `${config.apiUrl}/offer-letters/${editingOffer._id}`
        : `${config.apiUrl}/offer-letters`;

      const payload = editingOffer ? formData : { ...formData, sendEmail };

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        setShowModal(false);
        showBanner(data.emailError ? 'error' : 'success', data.message || 'Offer letter saved');
        fetchOffers();
      } else {
        showBanner('error', data.message || 'Failed to save offer letter');
      }
    } catch {
      showBanner('error', 'Network error while saving offer letter');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this offer letter?')) return;
    try {
      const res = await fetch(`${config.apiUrl}/offer-letters/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', 'Offer letter deleted');
        fetchOffers();
      } else {
        showBanner('error', data.message || 'Delete failed');
      }
    } catch {
      showBanner('error', 'Network error while deleting');
    }
  };

  const handleDownloadPdf = async (offer) => {
    setDownloadingId(offer._id);
    try {
      const res = await fetch(`${config.apiUrl}/offer-letters/${offer._id}/pdf`, {
        headers: { Authorization: getToken() || '' },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to download PDF');
      }
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `Offer_Letter_${offer.offerNumber || offer._id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      showBanner('error', err.message || 'PDF download failed');
    } finally {
      setDownloadingId(null);
    }
  };

  const openMailModal = (offer) => {
    setMailModalOffer(offer);
    setRecipientEmail(offer.candidateEmail || '');
    setCcEmail('');
  };

  const handleSendMail = async (e) => {
    e.preventDefault();
    if (!mailModalOffer) return;
    setSendingId(mailModalOffer._id);
    try {
      const res = await fetch(`${config.apiUrl}/offer-letters/${mailModalOffer._id}/send`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          recipientEmail: recipientEmail.trim(),
          ccEmail: ccEmail.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMailModalOffer(null);
        showBanner('success', data.message || 'Offer letter emailed successfully');
        fetchOffers();
      } else {
        showBanner('error', data.message || 'Failed to send offer letter email');
      }
    } catch {
      showBanner('error', 'Network error while sending email');
    } finally {
      setSendingId(null);
    }
  };

  const formatDate = (val) => {
    if (!val) return '—';
    const d = new Date(val);
    return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const updateField = (key, value) => setFormData((prev) => ({ ...prev, [key]: value }));

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText size={20} className="text-blue-600 dark:text-blue-400" />
            New Employee Offer Letters
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Create offer letters, download PDF, and share directly with candidates via email
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, role..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Sent">Sent</option>
            <option value="Accepted">Accepted</option>
            <option value="Declined">Declined</option>
          </select>

          <button
            onClick={fetchOffers}
            title="Refresh"
            className="p-2 rounded-lg border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <Plus size={16} /> Create Offer Letter
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          className={`mb-4 px-4 py-3 rounded-xl text-sm flex items-center justify-between gap-3 ${
            banner.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800'
          }`}
        >
          <span className="flex items-center gap-2">
            {banner.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {banner.text}
          </span>
          <button onClick={() => setBanner(null)} className="opacity-70 hover:opacity-100">
            <X size={15} />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 text-sm text-red-600 flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-slate-800">
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Offer Ref</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Candidate</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Role &amp; Dept</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Joining Date</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Compensation</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="py-10 text-center text-gray-500">
                  Loading offer letters...
                </td>
              </tr>
            ) : offers.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-10 text-center text-gray-500">
                  No offer letters found. Click &ldquo;Create Offer Letter&rdquo; to issue one.
                </td>
              </tr>
            ) : (
              offers.map((offer) => (
                <tr
                  key={offer._id}
                  className="border-b border-gray-100 dark:border-slate-800/50 hover:bg-gray-50 dark:hover:bg-slate-800/50"
                >
                  <td className="py-3 px-4 text-xs font-mono font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                    {offer.offerNumber}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">{offer.candidateName}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{offer.candidateEmail}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-sm font-medium text-gray-800 dark:text-gray-200">{offer.designation}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {[offer.department, offer.employmentType].filter(Boolean).join(' · ')}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">
                    {formatDate(offer.joiningDate)}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
                    {offer.ctcAnnual ? (
                      <span className="font-semibold">₹{Number(offer.ctcAnnual).toLocaleString('en-IN')}/yr</span>
                    ) : offer.monthlySalary ? (
                      <span className="font-semibold">₹{Number(offer.monthlySalary).toLocaleString('en-IN')}/mo</span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        STATUS_STYLES[offer.status] || STATUS_STYLES.Draft
                      }`}
                    >
                      {offer.status}
                    </span>
                    {offer.sentAt && (
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        Sent {offer.sentCount > 1 ? `(${offer.sentCount}x) ` : ''}on {formatDate(offer.sentAt)}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openMailModal(offer)}
                        disabled={sendingId === offer._id}
                        title="Share Offer Letter via Email"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-300 text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        <Mail size={13} />
                        {offer.status === 'Sent' ? 'Resend' : 'Mail'}
                      </button>

                      <button
                        onClick={() => handleDownloadPdf(offer)}
                        disabled={downloadingId === offer._id}
                        title="Download Offer Letter PDF"
                        className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                      >
                        <Download size={15} className={downloadingId === offer._id ? 'animate-pulse' : ''} />
                      </button>

                      <button
                        onClick={() => openModal(offer)}
                        title="Edit"
                        className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Edit2 size={15} />
                      </button>

                      <button
                        onClick={() => handleDelete(offer._id)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900 z-10">
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                {editingOffer ? `Edit Offer Letter (${editingOffer.offerNumber})` : 'Create New Offer Letter'}
              </h4>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={(e) => handleSave(e, false)} className="p-6 space-y-5">
              {/* Candidate Details */}
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-3">
                  Candidate Information
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.candidateName}
                      onChange={(e) => updateField('candidateName', e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.candidateEmail}
                      onChange={(e) => updateField('candidateEmail', e.target.value)}
                      placeholder="e.g. rahul@example.com"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={formData.candidatePhone}
                      onChange={(e) => updateField('candidatePhone', e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Address
                    </label>
                    <input
                      type="text"
                      value={formData.candidateAddress}
                      onChange={(e) => updateField('candidateAddress', e.target.value)}
                      placeholder="City, State"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Role & Compensation */}
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-3">
                  Role, Joining &amp; Compensation
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Designation / Role *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.designation}
                      onChange={(e) => updateField('designation', e.target.value)}
                      placeholder="e.g. Full Stack Developer"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => updateField('department', e.target.value)}
                      placeholder="e.g. Engineering"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Employment Type
                    </label>
                    <select
                      value={formData.employmentType}
                      onChange={(e) => updateField('employmentType', e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    >
                      <option value="Full-Time">Full-Time</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Internship">Internship</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Work Location
                    </label>
                    <input
                      type="text"
                      value={formData.workLocation}
                      onChange={(e) => updateField('workLocation', e.target.value)}
                      placeholder="On-site / Remote / Hybrid"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Joining Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.joiningDate}
                      onChange={(e) => updateField('joiningDate', e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Offer Valid Till
                    </label>
                    <input
                      type="date"
                      value={formData.offerValidTill}
                      onChange={(e) => updateField('offerValidTill', e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Annual CTC (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.ctcAnnual}
                      onChange={(e) => updateField('ctcAnnual', e.target.value)}
                      placeholder="e.g. 600000"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Monthly Salary / Stipend (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.monthlySalary}
                      onChange={(e) => updateField('monthlySalary', e.target.value)}
                      placeholder="e.g. 50000"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Terms & Signatory */}
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-3">
                  Terms &amp; Signatory
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Probation (Months)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.probationMonths}
                      onChange={(e) => updateField('probationMonths', e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Notice Period (Days)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.noticePeriodDays}
                      onChange={(e) => updateField('noticePeriodDays', e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  {editingOffer && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Status
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => updateField('status', e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Sent">Sent</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Declined">Declined</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Working Hours
                    </label>
                    <input
                      type="text"
                      value={formData.workingHours}
                      onChange={(e) => updateField('workingHours', e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      HR Signatory Name
                    </label>
                    <input
                      type="text"
                      value={formData.hrSignatoryName}
                      onChange={(e) => updateField('hrSignatoryName', e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      HR Signatory Title
                    </label>
                    <input
                      type="text"
                      value={formData.hrSignatoryTitle}
                      onChange={(e) => updateField('hrSignatoryTitle', e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Benefits &amp; Perks (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.benefits}
                      onChange={(e) => updateField('benefits', e.target.value)}
                      placeholder="e.g. Health Insurance, Paid Leaves, WFH"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Additional Terms / Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.customTerms}
                    onChange={(e) => updateField('customTerms', e.target.value)}
                    placeholder="Any special clauses or onboarding instructions..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                  />
                </div>

                {!editingOffer && (
                  <div className="mt-4">
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      CC Email(s) — Optional (used when clicking &ldquo;Save &amp; Send via Mail&rdquo;)
                    </label>
                    <input
                      type="text"
                      value={formData.ccEmail}
                      onChange={(e) => updateField('ccEmail', e.target.value)}
                      placeholder="e.g. hr@digitaltechsolution.in, manager@company.com"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                    />
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-gray-800 hover:bg-gray-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingOffer ? 'Update Offer Letter' : 'Save as Draft'}
                </button>
                {!editingOffer && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={(e) => {
                      const form = e.currentTarget.closest('form');
                      if (form && !form.reportValidity()) return;
                      handleSave(e, true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                  >
                    <Send size={15} />
                    {saving ? 'Sending...' : 'Save & Send via Mail'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Share via Email Modal */}
      {mailModalOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 w-full max-w-md shadow-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Mail size={18} className="text-blue-600 dark:text-blue-400" />
                Share Offer Letter via Email
              </h4>
              <button
                onClick={() => setMailModalOffer(null)}
                className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mb-4 p-3 rounded-xl bg-gray-50 dark:bg-slate-800/70 text-xs space-y-1 text-gray-600 dark:text-gray-300">
              <div>
                <span className="font-semibold text-gray-800 dark:text-white">Candidate:</span> {mailModalOffer.candidateName}
              </div>
              <div>
                <span className="font-semibold text-gray-800 dark:text-white">Role:</span> {mailModalOffer.designation}
              </div>
              <div>
                <span className="font-semibold text-gray-800 dark:text-white">Offer Ref:</span> {mailModalOffer.offerNumber}
              </div>
              <div className="text-blue-600 dark:text-blue-400 pt-1">
                PDF offer letter will be attached automatically.
              </div>
            </div>

            <form onSubmit={handleSendMail} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Recipient Email *
                </label>
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="candidate@example.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  CC Email(s) (Optional)
                </label>
                <input
                  type="text"
                  value={ccEmail}
                  onChange={(e) => setCcEmail(e.target.value)}
                  placeholder="e.g. hr@digitaltechsolution.in, manager@company.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                />
                <p className="text-[11px] text-gray-400 mt-1">Separate multiple emails with commas.</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMailModalOffer(null)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingId === mailModalOffer._id}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                >
                  <Send size={14} />
                  {sendingId === mailModalOffer._id ? 'Sending...' : 'Send Offer Letter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfferLetterTab;
