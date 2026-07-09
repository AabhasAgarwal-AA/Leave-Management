export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'employee' | 'admin';
  leave_balance: number;
  created_at: string;
};

export type LeaveRequest = {
  id: string;
  user_id: string;
  start_date: string;
  end_date: string;
  leave_type: 'annual' | 'sick' | 'personal';
  reason: string | null;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  profiles?: Pick<Profile, 'full_name' | 'email'>;
};

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'request_approved' | 'request_rejected' | 'new_request';
  read: boolean;
  created_at: string;
};
