import { supabase } from '@/db/client';
import { LeaveRequest, Profile } from '@/db/types';

export async function fetchEmployeeRequests(userId: string): Promise<LeaveRequest[]> {
  const { data, error } = await supabase
    .from('leave_requests')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching leave requests:', error);
    return [];
  }
  return data || [];
}

export async function fetchAllRequests(): Promise<(LeaveRequest & { profiles: { full_name: string; email: string } | null })[]> {
  const { data, error } = await supabase
    .from('leave_requests')
    .select('*, profiles!leave_requests_user_id_fkey(full_name, email)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all requests:', error);
    return [];
  }
  return data || [];
}

export async function createLeaveRequest(
  userId: string,
  startDate: string,
  endDate: string,
  leaveType: 'annual' | 'sick' | 'personal',
  reason?: string
): Promise<LeaveRequest | null> {
  const { data, error } = await supabase
    .from('leave_requests')
    .insert({
      user_id: userId,
      start_date: startDate,
      end_date: endDate,
      leave_type: leaveType,
      reason: reason || null
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating leave request:', error);
    return null;
  }
  return data;
}

export async function updateLeaveRequestStatus(
  requestId: string,
  status: 'approved' | 'rejected',
  reviewedBy: string
): Promise<boolean> {
  const { error } = await supabase
    .from('leave_requests')
    .update({
      status,
      reviewed_by: reviewedBy,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', requestId);

  if (error) {
    console.error('Error updating leave request:', error);
    return false;
  }
  return true;
}

export async function updateLeaveBalance(userId: string, newBalance: number): Promise<boolean> {
  const { error } = await supabase
    .from('profiles')
    .update({ leave_balance: newBalance })
    .eq('id', userId);

  if (error) {
    console.error('Error updating leave balance:', error);
    return false;
  }
  return true;
}

export function calculateDays(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
}
