import { useCallback, useEffect, useState } from 'react';

import { APP_CONFIG } from '@/config';
import { storage } from '@/lib/storage';

const KEY = APP_CONFIG.storageKeys.onboardingComplete;

/**
 * Hook to track whether onboarding has been completed.
 */
export function useOnboarding() {
  const [hasCompletedOnboarding, setHasCompleted] = useState<boolean | null>(null);

  useEffect(() => {
    storage.getBoolean(KEY).then(setHasCompleted);
  }, []);

  const completeOnboarding = useCallback(async () => {
    await storage.setBoolean(KEY, true);
    setHasCompleted(true);
  }, []);

  return { hasCompletedOnboarding, completeOnboarding };
}
