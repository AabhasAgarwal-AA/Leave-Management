'use client';
import { useAuth } from '@/context/AuthContext';
import { AuthPage, EmployeeDashboard, AdminDashboard } from '@/components/pages';
import { Calendar } from 'lucide-react';

export default function Home() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-500/25 animate-pulse">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <div className="w-8 h-8 border-2 border-slate-200 dark:border-zinc-700 border-t-blue-500 rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return <AuthPage />;
  }

  if (profile.role === 'admin') {
    return <AdminDashboard />;
  }

  return <EmployeeDashboard />;
}
