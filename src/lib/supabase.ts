import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface RouteStatusLog {
  id?: string;
  status: 'CLEAR' | 'BLOCKED';
  distance: number;
  timestamp: string;
  created_at?: string;
}

export async function logRouteStatus(status: 'CLEAR' | 'BLOCKED', distance: number) {
  const { data, error } = await supabase
    .from('route_status_logs')
    .insert([
      {
        status,
        distance,
        timestamp: new Date().toISOString()
      }
    ])
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error logging route status:', error);
    return null;
  }

  return data;
}

export async function getRecentLogs(limit: number = 50) {
  const { data, error } = await supabase
    .from('route_status_logs')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching logs:', error);
    return [];
  }

  return data as RouteStatusLog[];
}
