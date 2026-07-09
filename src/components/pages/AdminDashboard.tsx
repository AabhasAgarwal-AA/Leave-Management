'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { fetchAllRequests, updateLeaveRequestStatus, updateLeaveBalance, calculateDays } from '@/api/leave';
import { fetchAllEmployees } from '@/api/employees';
import { notifyEmployeeOfDecision } from '@/api/notifications';
import { NotificationBell, ThemeToggle } from '@/components/ui';
import { LeaveRequest, Profile } from '@/db/types';
import { Calendar, Clock, CheckCircle, XCircle, LogOut, ChevronDown, LayoutDashboard, FileText, Sparkles } from 'lucide-react';

export function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState<(LeaveRequest & { profiles: { full_name: string; email: string } | null })[]>([]);
  const [employees, setEmployees] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [profile]);

  async function fetchData() {
    if (!profile) return;

    const [requests, employeeList] = await Promise.all([
      fetchAllRequests(),
      fetchAllEmployees()
    ]);

    setLeaveRequests(requests);
    setEmployees(employeeList);
    setLoading(false);
  }

  const handleAction = async (requestId: string, action: 'approved' | 'rejected') => {
    if (!profile) return;

    setProcessingId(requestId);

    const request = leaveRequests.find(r => r.id === requestId);
    if (!request) {
      setProcessingId(null);
      return;
    }

    const days = calculateDays(request.start_date, request.end_date);

    if (action === 'approved') {
      const employee = employees.find(e => e.id === request.user_id);
      if (employee) {
        const newBalance = Math.max(0, employee.leave_balance - days);
        await updateLeaveBalance(request.user_id, newBalance);
      }
    }

    const success = await updateLeaveRequestStatus(requestId, action, profile.id);

    if (success) {
      await notifyEmployeeOfDecision(
        request.user_id,
        action,
        request.leave_type,
        new Date(request.start_date).toLocaleDateString(),
        new Date(request.end_date).toLocaleDateString()
      );
      fetchData();
    }
    setProcessingId(null);
  };

  const statusConfig = {
    pending: { icon: Clock, label: 'Pending', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', dot: 'bg-amber-500' },
    approved: { icon: CheckCircle, label: 'Approved', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500' },
    rejected: { icon: XCircle, label: 'Rejected', color: 'text-red-500 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', dot: 'bg-red-500' }
  };

  const leaveTypeConfig = {
    annual: { label: 'Annual', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300' },
    sick: { label: 'Sick', bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-700 dark:text-rose-300' },
    personal: { label: 'Personal', bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-300' }
  };

  const filteredRequests = statusFilter === 'all'
    ? leaveRequests
    : leaveRequests.filter(r => r.status === statusFilter);

  const stats = {
    pending: leaveRequests.filter(r => r.status === 'pending').length,
    approved: leaveRequests.filter(r => r.status === 'approved').length,
    rejected: leaveRequests.filter(r => r.status === 'rejected').length,
    total: leaveRequests.length
  };

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-zinc-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <LayoutDashboard className="w-5 h-5 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-sm font-semibold text-slate-900 dark:text-white">Admin Portal</h1>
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
        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 hover:border-slate-300 dark:hover:border-zinc-700 transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-slate-600 dark:text-zinc-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-zinc-500 uppercase tracking-wider font-medium">Total</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-amber-200 dark:border-amber-900/50 p-5 hover:border-amber-300 dark:hover:border-amber-800 transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-zinc-500 uppercase tracking-wider font-medium">Pending</p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.pending}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 p-5 hover:border-emerald-300 dark:hover:border-emerald-800 transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-zinc-500 uppercase tracking-wider font-medium">Approved</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.approved}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-red-200 dark:border-red-900/50 p-5 hover:border-red-300 dark:hover:border-red-800 transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-500 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-zinc-500 uppercase tracking-wider font-medium">Rejected</p>
                <p className="text-2xl font-bold text-red-500 dark:text-red-400">{stats.rejected}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="xl:col-span-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Leave Requests</h2>
                <p className="text-sm text-slate-500 dark:text-zinc-500">Review and manage employee time-off requests</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'approved' | 'rejected')}
                    className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                  >
                    <option value="all">All Requests</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800">
                <div className="w-8 h-8 border-2 border-slate-200 dark:border-zinc-700 border-t-blue-500 rounded-full animate-spin" />
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-12 text-center">
                <div className="w-16 h-16 bg-slate-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-slate-300 dark:text-zinc-600" />
                </div>
                <p className="text-slate-600 dark:text-zinc-400 font-medium">No requests found</p>
                <p className="text-sm text-slate-400 dark:text-zinc-500 mt-1">Try adjusting your filter</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRequests.map((request, index) => {
                  const config = statusConfig[request.status];
                  const leaveConfig = leaveTypeConfig[request.leave_type];
                  const days = calculateDays(request.start_date, request.end_date);
                  const StatusIcon = config.icon;

                  return (
                    <div
                      key={request.id}
                      className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 hover:border-slate-300 dark:hover:border-zinc-700 transition-all duration-200 animate-fade-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                            <StatusIcon className={`w-6 h-6 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${leaveConfig.bg} ${leaveConfig.text}`}>
                                {leaveConfig.label}
                              </span>
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${config.bg} ${config.color}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                                {config.label}
                              </span>
                            </div>
                            <p className="text-base font-semibold text-slate-900 dark:text-white truncate">{request.profiles?.full_name || 'Unknown'}</p>
                            <p className="text-sm text-slate-500 dark:text-zinc-500">{request.profiles?.email}</p>
                            <div className="flex items-center gap-2 mt-3 text-sm text-slate-600 dark:text-zinc-400">
                              <Calendar className="w-4 h-4 text-slate-400" />
                              <span>
                                {new Date(request.start_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} - {new Date(request.end_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                              </span>
                              <span className="px-2 py-0.5 bg-slate-100 dark:bg-zinc-800 rounded-md text-xs font-medium text-slate-600 dark:text-zinc-400">
                                {days} day{days > 1 ? 's' : ''}
                              </span>
                            </div>
                            {request.reason && (
                              <div className="mt-3 p-3 bg-slate-50 dark:bg-zinc-800 rounded-xl border border-slate-100 dark:border-zinc-700">
                                <p className="text-sm text-slate-600 dark:text-zinc-400 italic">"{request.reason}"</p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 lg:flex-shrink-0">
                          {request.status === 'pending' ? (
                            <>
                              <button
                                onClick={() => handleAction(request.id, 'approved')}
                                disabled={processingId === request.id}
                                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-all duration-200 disabled:opacity-50 shadow-lg shadow-emerald-500/20"
                              >
                                {processingId === request.id ? (
                                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                  <>
                                    <CheckCircle className="w-4 h-4" />
                                    Approve
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => handleAction(request.id, 'rejected')}
                                disabled={processingId === request.id}
                                className="flex items-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-medium transition-all duration-200 disabled:opacity-50 shadow-lg shadow-red-500/20"
                              >
                                <XCircle className="w-4 h-4" />
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-zinc-500 font-medium px-3 py-1.5 bg-slate-50 dark:bg-zinc-800 rounded-lg">
                              {new Date(request.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar - Employees */}
          <div className="xl:col-span-1">
            <div className="sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Team</h2>
                  <p className="text-sm text-slate-500 dark:text-zinc-500">{employees.length} employees</p>
                </div>
              </div>
              <div className="space-y-3">
                {employees.map((employee) => (
                  <div
                    key={employee.id}
                    className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-4 hover:border-slate-300 dark:hover:border-zinc-700 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center text-white font-semibold text-sm shadow-lg shadow-blue-500/20">
                        {employee.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{employee.full_name}</p>
                        <p className="text-xs text-slate-500 dark:text-zinc-500 truncate">{employee.email}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
                      <Calendar className="w-4 h-4 text-emerald-500" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{employee.leave_balance}</span>
                          <span className="text-xs text-slate-400 dark:text-zinc-500">days left</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full mt-1.5 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, (employee.leave_balance / 20) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
