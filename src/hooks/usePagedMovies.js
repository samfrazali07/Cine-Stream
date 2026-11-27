import { useCallback, useEffect, useRef, useState } from "react";
import { sanitizeMovies, uniqueById } from "../utils/helpers.js";

export function usePagedMovies(fetcher, resetKey) {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const abortRef = useRef(null);
  const busyRef = useRef(false);
  const pageRef = useRef(1);
  const totalRef = useRef(1);
  const requestRef = useRef(0);
  const moviesRef = useRef([]);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(async (pageNum, replace) => {
    if (!replace && busyRef.current) return;
    const requestId = ++requestRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    busyRef.current = true;

    if (replace) {
      setLoading(true);
      setLoadingMore(false);
    } else {
      setLoadingMore(true);
    }
    setError("");

    try {
      const data = await fetcherRef.current(pageNum, controller.signal);
      if (requestId !== requestRef.current) return;
      if (!data || !Array.isArray(data.results)) {
        throw new Error("Received an unexpected response from the movie service.");
      }

      const results = sanitizeMovies(data.results);
      const reportedTotal = Math.max(1, Number(data.total_pages) || 1);
      const base = replace ? [] : moviesRef.current;
      const merged = uniqueById([...base, ...results]);
      const stalled = !replace && results.length > 0 && merged.length === base.length;
      const nextTotal = results.length === 0 || stalled ? pageNum : reportedTotal;

      moviesRef.current = merged;
      setMovies(merged);
      totalRef.current = nextTotal;
      pageRef.current = pageNum;
      setTotalPages(nextTotal);
      setPage(pageNum);
      setLoading(false);
      setLoadingMore(false);
      busyRef.current = false;
    } catch (err) {
      if (requestId !== requestRef.current) return;
      if (err?.name === "AbortError") {
        busyRef.current = false;
        return;
      }
      setError(err?.message || "Unable to load movies right now.");
      setLoading(false);
      setLoadingMore(false);
      busyRef.current = false;
    }
  }, []);

  useEffect(() => {
    moviesRef.current = [];
    setMovies([]);
    pageRef.current = 1;
    totalRef.current = 1;
    setPage(1);
    setTotalPages(1);
    run(1, true);
    return () => {
      requestRef.current += 1;
      abortRef.current?.abort();
      busyRef.current = false;
    };
  }, [resetKey, run]);

  const loadMore = useCallback(() => {
    if (busyRef.current) return;
    if (pageRef.current >= totalRef.current) return;
    run(pageRef.current + 1, false);
  }, [run]);

  const reload = useCallback(() => {
    run(1, true);
  }, [run]);

  const hasMore = !loading && !error && page < totalPages && movies.length > 0;

  return { movies, page, totalPages, loading, loadingMore, error, hasMore, loadMore, reload };
}
