import { supabase } from '@/db/client';
import { Notification } from '@/db/types';

export type NotificationType = 'request_approved' | 'request_rejected' | 'new_request';

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: NotificationType
): Promise<boolean> {
  const { error } = await supabase.from('notifications').insert({
    user_id: userId,
    title,
    message,
    type
  });

  if (error) {
    console.error('Failed to create notification:', error);
    return false;
  }
  return true;
}

export async function fetchNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
  return data || [];
}

export async function markNotificationAsRead(notificationId: string): Promise<boolean> {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId);

  if (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
  return true;
}

export async function markAllNotificationsAsRead(notificationIds: string[]): Promise<boolean> {
  if (notificationIds.length === 0) return true;

  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .in('id', notificationIds);

  if (error) {
    console.error('Error marking all notifications as read:', error);
    return false;
  }
  return true;
}

export async function deleteNotification(notificationId: string): Promise<boolean> {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notificationId);

  if (error) {
    console.error('Error deleting notification:', error);
    return false;
  }
  return true;
}

export async function notifyAdminsOfNewRequest(
  employeeName: string,
  leaveType: string,
  startDate: string,
  endDate: string
): Promise<void> {
  const { data: admins, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'admin');

  if (!error && admins) {
    const title = 'New Leave Request';
    const message = `${employeeName} submitted a ${leaveType.toLowerCase()} leave request from ${startDate} to ${endDate}.`;

    await Promise.all(
      admins.map((admin) => createNotification(admin.id, title, message, 'new_request'))
    );
  }
}

export async function notifyEmployeeOfDecision(
  employeeId: string,
  status: 'approved' | 'rejected',
  leaveType: string,
  startDate: string,
  endDate: string
): Promise<void> {
  const title = status === 'approved' ? 'Leave Request Approved' : 'Leave Request Rejected';
  const message =
    status === 'approved'
      ? `Your ${leaveType.toLowerCase()} leave request from ${startDate} to ${endDate} has been approved.`
      : `Your ${leaveType.toLowerCase()} leave request from ${startDate} to ${endDate} has been rejected.`;

  await createNotification(
    employeeId,
    title,
    message,
    status === 'approved' ? 'request_approved' : 'request_rejected'
  );
}

export function subscribeToNotifications(
  userId: string,
  callback: () => void
) {
  return supabase
    .channel('notifications')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      },
      callback
    )
    .subscribe();
}

export function unsubscribeFromChannel(channel: ReturnType<typeof supabase.channel>) {
  supabase.removeChannel(channel);
}
