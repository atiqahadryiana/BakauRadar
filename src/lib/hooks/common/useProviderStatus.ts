import { useEffect, useState } from "react";

export interface ProviderStatus {
  gemini: boolean;
  openai: boolean;
  offline_deterministic: boolean;
}

export function useProviderStatus() {
  const [providerStatus, setProviderStatus] = useState<ProviderStatus>({
    gemini: false,
    openai: false,
    offline_deterministic: true,
  });

  useEffect(() => {
    fetch("/api/assess")
      .then((res) => res.json())
      .then((data) => {
        if (data?.configured_providers) {
          setProviderStatus(data.configured_providers);
        }
      })
      .catch(() => {
        // Ignore error
      });
  }, []);

  return providerStatus;
}
