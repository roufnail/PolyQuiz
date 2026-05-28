import { useState, useEffect } from "react";

/**
 * Custom Hook : useFetch
 * Abstrait la logique réseau et expose { data, loading, error }.
 * @param {string} url - L'URL à fetcher
 */
function useFetch(url) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!url) return;

    let cancelled = false; // évite les mises à jour sur composant démonté

    setLoading(true);
    setError(null);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} : ${res.statusText}`);
        return res.json();
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; }; // cleanup
  }, [url]);

  return { data, loading, error };
}

export default useFetch;
