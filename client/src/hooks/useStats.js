import { useCallback, useEffect, useState } from 'react';
import { getStats } from '../api/applicationService';

export default function useStats() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getStats();
      setData(response.data);
      return response.data;
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load your dashboard stats.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}
