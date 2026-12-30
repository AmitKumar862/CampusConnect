import { useEffect, useState } from 'react';
import { api, errorMessage } from '../services/api';
export function useResource(url) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState(s => ({ ...s, loading: true, error: '' }));
    api.get(url, { signal: controller.signal }).then(({ data }) => setState({ data, loading: false, error: '' }))
      .catch(err => { if (!controller.signal.aborted) setState({ data: null, loading: false, error: errorMessage(err) }); });
    return () => controller.abort();
  }, [url, version]);
  return { ...state, refresh: () => setVersion(v => v + 1) };
}