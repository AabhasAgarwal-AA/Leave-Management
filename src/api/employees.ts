import { supabase } from '@/db/client';
import { Profile } from '@/db/types';

export async function fetchAllEmployees(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'employee');

  if (error) {
    console.error('Error fetching employees:', error);
    return [];
  }
  return data || [];
}

export async function fetchEmployeeById(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching employee:', error);
    return null;
  }
  return data;
}
