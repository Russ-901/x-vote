import { useState, useEffect } from "react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";

export function useVoterId() {
  const [voterId, setVoterId] = useState<string | null>(null);
  const getVoterId = useAction(api.rateLimit.getOrCreateVoterId);

  useEffect(() => {
    const generateFingerprint = async () => {
      const signals = [
        navigator.userAgent,
        screen.width + "x" + screen.height,
        navigator.language,
        new Date().getTimezoneOffset(),
      ].join("|");

      return btoa(signals).substring(0, 50);
    };

    generateFingerprint().then(async (fingerprint) => {
      try {
        const result = await getVoterId({ fingerprint });
        setVoterId(result.voterId);
      } catch (error) {
        console.error("Rate limited:", error);
        // Show toast to user
      }
    });
  }, [getVoterId]);

  return { voterId };
}
