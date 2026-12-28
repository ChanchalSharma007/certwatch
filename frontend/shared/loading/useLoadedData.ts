"use client";

import { useCallback, useEffect, useState } from "react";
import { detailFromUnknown } from "@/shared/api/api-error";
import { CHECK_CONNECTION } from "@/shared/loading/load-messages";

type LoadState<T> = {
  data: T | null;
  error: string;
  isLoading: boolean;
  reload: () => Promise<void>;
  markLoading: () => void;
  clearError: () => void;
};

export function useLoadedData<T>(loader: () => Promise<T>): LoadState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const applyResult = useCallback((result: T) => {
    setData(result);
    setError("");
    setIsLoading(false);
  }, []);

  const applyError = useCallback((caught: unknown) => {
    setError(detailFromUnknown(caught, CHECK_CONNECTION));
    setIsLoading(false);
  }, []);

  const markLoading = useCallback(() => {
    setIsLoading(true);
  }, []);

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const reload = useCallback(async () => {
    markLoading();
    try {
      applyResult(await loader());
    } catch (caught: unknown) {
      applyError(caught);
    }
  }, [applyError, applyResult, loader, markLoading]);

  useEffect(() => {
    let isActive = true;
    loader()
      .then((result) => {
        if (isActive) {
          applyResult(result);
        }
      })
      .catch((caught: unknown) => {
        if (isActive) {
          applyError(caught);
        }
      });
    return () => {
      isActive = false;
    };
  }, [applyError, applyResult, loader]);

  return { data, error, isLoading, reload, markLoading, clearError };
}
