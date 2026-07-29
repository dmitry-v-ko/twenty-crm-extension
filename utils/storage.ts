import { storage } from '#imports';
import type { ExtensionSettings } from '../types';

// Define storage items with proper typing
export const twentyUrlStorage = storage.defineItem<string>('local:twentyUrl', {
  fallback: '',
});

// Keep this secret on this browser only. It must never be sync storage.
export const twentyApiKeyStorage = storage.defineItem<string>('local:twentyApiKey', {
  fallback: '',
});

export const lastCapturedStorage = storage.defineItem<Array<{
  linkedinUrl: string;
  name: string;
  type: 'person' | 'company';
  capturedAt: number;
  twentyId: string;
}>>('local:lastCaptured', {
  fallback: [],
});

// Helper functions
export async function getSettings(): Promise<ExtensionSettings> {
  const [twentyUrl, twentyApiKey] = await Promise.all([
    twentyUrlStorage.getValue(),
    twentyApiKeyStorage.getValue(),
  ]);
  return { twentyUrl, twentyApiKey };
}

export async function saveSettings(settings: Partial<ExtensionSettings>): Promise<void> {
  if (settings.twentyUrl !== undefined) {
    await twentyUrlStorage.setValue(settings.twentyUrl);
  }
  if (settings.twentyApiKey !== undefined) {
    await twentyApiKeyStorage.setValue(settings.twentyApiKey.trim());
  }
}

export async function addToRecentCaptures(capture: {
  linkedinUrl: string;
  name: string;
  type: 'person' | 'company';
  twentyId: string;
}): Promise<void> {
  const current = await lastCapturedStorage.getValue();
  const newCapture = {
    ...capture,
    capturedAt: Date.now(),
  };
  
  // Keep only last 10 captures, remove duplicates
  const filtered = current.filter((c) => c.linkedinUrl !== capture.linkedinUrl);
  const updated = [newCapture, ...filtered].slice(0, 10);
  
  await lastCapturedStorage.setValue(updated);
}

export async function getRecentCaptures() {
  return lastCapturedStorage.getValue();
}
