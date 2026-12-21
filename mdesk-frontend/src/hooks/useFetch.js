import { useCallback, useEffect, useState } from 'react';

/** Runs an async loader on mount and whenever deps change. Returns { data, error, loading, reload }. */
export function useFetch(loader, deps = []) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(() => {
    setState(s => ({ ...s, loading: true }));
    return loader()
      .then(data => setState({ data, error: '', loading: false }))
      .catch(e => setState({ data: null, error: e.message, loading: false }));
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}
