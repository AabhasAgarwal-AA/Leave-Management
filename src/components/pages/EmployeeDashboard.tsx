'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { fetchEmployeeRequests, createLeaveRequest, calculateDays } from '@/api/leave';
import { notifyAdminsOfNewRequest } from '@/api/notifications';
import { NotificationBell, ThemeToggle } from '@/components/ui';
import { LeaveRequest } from '@/db/types';
import { Calendar, Plus, LogOut, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle, Sparkles, User, ChevronRight } from 'lucide-react';

export function EmployeeDashboard() {
  const { profile, signOut } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    leave_type: 'annual' as 'annual' | 'sick' | 'personal',
    reason: ''
  });

  useEffect(() => {
    loadRequests();
  }, [profile]);

  async function loadRequests() {
    if (!profile) return;
    const requests = await fetchEmployeeRequests(profile.id);
    setLeaveRequests(requests);
    setLoading(false);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setSubmitting(true);
    const leaveTypeLabel = formData.leave_type.charAt(0).toUpperCase() + formData.leave_type.slice(1);

    const request = await createLeaveRequest(
      profile.id,
      formData.start_date,
      formData.end_date,
      formData.leave_type,
      formData.reason || undefined
    );

    if (request) {
      await notifyAdminsOfNewRequest(
        profile.full_name,
        leaveTypeLabel,
        new Date(formData.start_date).toLocaleDateString(),
        new Date(formData.end_date).toLocaleDateString()
      );
      setFormData({ start_date: '', end_date: '', leave_type: 'annual', reason: '' });
      setShowForm(false);
      loadRequests();
    }
    setSubmitting(false);
  };

  const statusConfig = {
    pending: { icon: Clock, label: 'Pending', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', dot: 'bg-amber-500' },
    approved: { icon: CheckCircle, label: 'Approved', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500' },
    rejected: { icon: XCircle, label: 'Rejected', color: 'text-red-500 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', dot: 'bg-red-500' }
  };

  const leaveTypeConfig = {
    annual: { label: 'Annual Leave', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300', icon: Calendar },
    sick: { label: 'Sick Leave', bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-700 dark:text-rose-300', icon: AlertCircle },
    personal: { label: 'Personal Leave', bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-300', icon: User }
  };

  const leavePercentage = ((profile?.leave_balance || 0) / 20) * 100;

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-zinc-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-sm font-semibold text-slate-900 dark:text-white">Employee Portal</h1>
                  <p className="text-xs text-slate-500 dark:text-zinc-500">{profile?.full_name}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />
              <div className="w-px h-6 bg-slate-200 dark:bg-zinc-700 mx-1" />
              <button
                onClick={signOut}
                className="flex items-center gap-2 pl-2 pr-3 py-2 text-sm text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-xl transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline font-medium">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 rounded-3xl p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-20" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />

          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <p className="text-blue-200 text-sm font-medium uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Leave Balance
                </p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-5xl sm:text-6xl font-bold text-white">{profile?.leave_balance || 0}</span>
                  <span className="text-xl text-blue-200">days available</span>
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex-1 max-w-xs h-2 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-500"
                      style={{ width: `${leavePercentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-blue-200 font-medium">{Math.round(leavePercentage)}%</span>
                </div>
              </div>

              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 px-5 py-3 bg-white text-blue-700 font-semibold rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-lg shadow-blue-900/30"
              >
                <Plus className="w-5 h-5" />
                New Request
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-amber-200 dark:border-amber-900/50 p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-zinc-500">Pending Requests</p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{leaveRequests.filter(r => r.status === 'pending').length}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-zinc-500">Approved This Year</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{leaveRequests.filter(r => r.status === 'approved').length}</p>
            </div>
          </div>
        </div>

        {/* Requests */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">My Requests</h2>
            <p className="text-sm text-slate-500 dark:text-zinc-500">Track and manage your time-off requests</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800">
            <div className="w-8 h-8 border-2 border-slate-200 dark:border-zinc-700 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : leaveRequests.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-slate-300 dark:text-zinc-600" />
            </div>
            <p className="text-slate-600 dark:text-zinc-400 font-medium">No leave requests yet</p>
            <p className="text-sm text-slate-400 dark:text-zinc-500 mt-1 max-w-xs mx-auto">Click "New Request" to submit your first time-off request</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaveRequests.map((request, index) => {
              const config = statusConfig[request.status];
              const leaveConfig = leaveTypeConfig[request.leave_type];
              const days = calculateDays(request.start_date, request.end_date);
              const StatusIcon = config.icon;
              const LeaveIcon = leaveConfig.icon;

              return (
                <div
                  key={request.id}
                  className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 hover:border-slate-300 dark:hover:border-zinc-700 transition-all duration-200 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                        <StatusIcon className={`w-6 h-6 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${leaveConfig.bg} ${leaveConfig.text}`}>
                            <LeaveIcon className="w-3.5 h-3.5" />
                            {leaveConfig.label}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${config.bg} ${config.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                            {config.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-base text-slate-900 dark:text-white font-medium">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          {new Date(request.start_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} - {new Date(request.end_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </div>
                        <p className="text-sm text-slate-500 dark:text-zinc-500 mt-1">
                          {days} day{days > 1 ? 's' : ''} requested
                        </p>
                        {request.reason && (
                          <div className="mt-3 p-3 bg-slate-50 dark:bg-zinc-800 rounded-xl border border-slate-100 dark:border-zinc-700">
                            <p className="text-sm text-slate-600 dark:text-zinc-400 italic">"{request.reason}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 sm:pt-0 pt-3 border-t sm:border-t-0 border-slate-100 dark:border-zinc-800">
                      <p className="text-xs text-slate-400 dark:text-zinc-500 font-medium">
                        Submitted {new Date(request.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 w-full max-w-lg animate-scale-in">
            <div className="p-6 border-b border-slate-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">New Leave Request</h3>
                  <p className="text-sm text-slate-500 dark:text-zinc-500">Submit your time-off request</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-2">End Date</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                    min={formData.start_date}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-2">Leave Type</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['annual', 'sick', 'personal'] as const).map((type) => {
                    const cfg = leaveTypeConfig[type];
                    const Icon = cfg.icon;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, leave_type: type })}
                        className={`p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-2 ${
                          formData.leave_type === type
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-600 bg-white dark:bg-zinc-800'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${formData.leave_type === type ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                        <span className={`text-xs font-medium ${formData.leave_type === type ? 'text-blue-700 dark:text-blue-300' : 'text-slate-600 dark:text-zinc-400'}`}>
                          {cfg.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-zinc-300 mb-2">
                  Note <span className="text-slate-400 dark:text-zinc-500 font-normal">(optional)</span>
                </label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                  placeholder="Add any details..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-3 text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-700 transition-all text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
                >
                  {submitting && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
