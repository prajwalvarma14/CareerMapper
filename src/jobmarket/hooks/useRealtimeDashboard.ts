import { useEffect } from 'react';
import { supabase } from '@/jobmarket/lib/supabase';

export function useRealtimeDashboard(onRefresh: () => void) {
  useEffect(() => {
    const channel = supabase
      .channel('dashboard-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'applications' },
        () => onRefresh(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'verification_requests' },
        () => onRefresh(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => onRefresh(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'jobs' },
        () => onRefresh(),
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [onRefresh]);
}
