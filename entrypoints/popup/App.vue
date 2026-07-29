<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue';
import type { ExtensionResponse } from '../../types';

// State
const twentyUrl = ref('');
const twentyApiKey = ref('');
const hasToken = ref(false);
const hasApiKey = ref(false);
const isConnected = ref(false);
const isLoading = ref(true);
const isSaving = ref(false);
const isTesting = ref(false);
const error = ref<string | null>(null);
const success = ref<string | null>(null);
const recentCaptures = ref<Array<{
  linkedinUrl: string;
  name: string;
  type: 'person' | 'company';
  capturedAt: number;
  twentyId: string;
}>>([]);

// Computed
const isConfigured = computed(() => !!twentyUrl.value);
const connectionStatus = computed(() => {
  if (!isConfigured.value) return 'not-configured';
  if (!hasToken.value) return 'no-session';
  if (isConnected.value) return 'connected';
  return 'disconnected';
});

const statusText = computed(() => {
  switch (connectionStatus.value) {
    case 'not-configured': return 'Not configured';
    case 'no-session': return 'Not logged in';
    case 'connected': return 'Connected';
    case 'disconnected': return 'Connection failed';
    default: return 'Unknown';
  }
});

const statusClass = computed(() => {
  switch (connectionStatus.value) {
    case 'connected': return 'status--connected';
    case 'no-session': return 'status--warning';
    default: return 'status--error';
  }
});

// Load settings on mount
onMounted(async () => {
  await loadSettings();
  await loadRecentCaptures();
});

async function loadSettings() {
  isLoading.value = true;
  try {
    const response = await browser.runtime.sendMessage({
      type: 'GET_SETTINGS',
    }) as ExtensionResponse<{ twentyUrl: string; hasToken: boolean; hasApiKey: boolean }>;
    
    if (response.success && response.data) {
      twentyUrl.value = response.data.twentyUrl || '';
      hasToken.value = response.data.hasToken || false;
      hasApiKey.value = response.data.hasApiKey || false;
      
      if (hasToken.value) {
        await testConnection();
      }
    }
  } catch (err) {
    console.error('Error loading settings:', err);
    error.value = 'Failed to load settings';
  } finally {
    isLoading.value = false;
  }
}

async function loadRecentCaptures() {
  try {
    const response = await browser.runtime.sendMessage({
      type: 'GET_RECENT_CAPTURES',
    }) as ExtensionResponse<typeof recentCaptures.value>;
    
    if (response.success && response.data) {
      recentCaptures.value = response.data;
    }
  } catch (err) {
    console.error('Error loading recent captures:', err);
  }
}

async function saveSettings() {
  if (!twentyUrl.value) {
    error.value = 'Please enter your Twenty URL';
    return;
  }
  
  // Normalize URL
  let url = twentyUrl.value.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  url = url.replace(/\/$/, ''); // Remove trailing slash
  twentyUrl.value = url;
  
  isSaving.value = true;
  error.value = null;
  success.value = null;
  
  try {
    const response = await browser.runtime.sendMessage({
      type: 'SAVE_SETTINGS',
      payload: {
        twentyUrl: url,
        // Blank means "keep the saved key", so changing a URL cannot erase it.
        ...(twentyApiKey.value.trim() ? { twentyApiKey: twentyApiKey.value.trim() } : {}),
      },
    }) as ExtensionResponse;
    
    if (response.success) {
      twentyApiKey.value = '';
      success.value = 'Settings saved!';
      // Reload to check token
      await loadSettings();
    } else {
      error.value = response.error || 'Failed to save settings';
    }
  } catch (err) {
    console.error('Error saving settings:', err);
    error.value = 'Failed to save settings';
  } finally {
    isSaving.value = false;
    setTimeout(() => { success.value = null; }, 3000);
  }
}

async function removeApiKey() {
  isSaving.value = true;
  error.value = null;
  try {
    const response = await browser.runtime.sendMessage({
      type: 'REMOVE_API_KEY',
    }) as ExtensionResponse;
    if (!response.success) throw new Error(response.error || 'Failed to remove API key');
    hasApiKey.value = false;
    success.value = 'API key removed.';
    await loadSettings();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to remove API key';
  } finally {
    isSaving.value = false;
  }
}

async function testConnection() {
  isTesting.value = true;
  error.value = null;

  try {
    const response = await browser.runtime.sendMessage({
      type: 'TEST_CONNECTION',
    }) as ExtensionResponse<{ connected: boolean; reason?: string }>;

    isConnected.value = response.success && response.data?.connected === true;

    if (!isConnected.value) {
      const reason = response.data?.reason;
      if (reason === 'url_unreachable') {
        error.value = 'Cannot reach this URL. Check that the address is correct and the server is running.';
      } else if (reason === 'no_session') {
        error.value = 'Not logged in. Open Twenty in Chrome and log in first, then test again.';
      } else if (reason === 'auth_failed') {
        error.value = hasApiKey.value
          ? 'Authentication failed. Check or replace the saved API key.'
          : 'Browser session expired. Add an API key for a permanent connection.';
      } else if (reason === 'not_configured') {
        error.value = 'Please enter and save your Twenty URL first.';
      } else {
        error.value = 'Connection test failed. Check your URL and login.';
      }
    } else {
      success.value = 'Connected successfully!';
      setTimeout(() => { success.value = null; }, 3000);
    }
  } catch (err) {
    console.error('Error testing connection:', err);
    isConnected.value = false;
    error.value = 'Connection test failed';
  } finally {
    isTesting.value = false;
  }
}

function openTwenty() {
  if (twentyUrl.value) {
    browser.tabs.create({ url: twentyUrl.value });
  }
}

function openRecord(record: { twentyId: string; type: string }) {
  if (twentyUrl.value) {
    // URL uses singular: /object/person/ and /object/company/
    browser.tabs.create({ 
      url: `${twentyUrl.value}/object/${record.type}/${record.twentyId}` 
    });
  }
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return date.toLocaleDateString();
}
</script>

<template>
  <div class="popup">
    <!-- Header -->
    <header class="header">
      <div class="header__logo">
        <svg width="28" height="28" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath id="hclip"><rect width="128" height="128" rx="26"/></clipPath>
            <clipPath id="hbody"><rect x="0" y="0" width="128" height="105"/></clipPath>
          </defs>
          <g clip-path="url(#hclip)">
            <rect width="128" height="128" fill="#FF14B1"/>
            <!-- head -->
            <circle cx="64" cy="44" r="25" fill="white"/>
            <!-- shoulders -->
            <g clip-path="url(#hbody)">
              <circle cx="64" cy="148" r="56" fill="white"/>
            </g>
            <!-- badge circle -->
            <circle cx="92" cy="92" r="29" fill="#030712"/>
            <!-- tick -->
            <polyline points="79,92 88,101 105,80" fill="none" stroke="#FF14B1" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </svg>
        <span class="header__title">GxG CRM</span>
      </div>
      <div :class="['status-badge', statusClass]">
        <span class="status-dot"></span>
        {{ statusText }}
      </div>
    </header>

    <!-- Loading State -->
    <div v-if="isLoading" class="loading">
      <div class="spinner"></div>
      <span>Loading...</span>
    </div>

    <!-- Main Content -->
    <main v-else class="content">
      <!-- Settings Section -->
      <section class="section">
        <h2 class="section__title">Settings</h2>
        
        <div class="form-group">
          <label class="label" for="twentyUrl">Twenty URL</label>
          <input
            id="twentyUrl"
            v-model="twentyUrl"
            type="url"
            class="input"
            placeholder="https://your-twenty.com"
            @keyup.enter="saveSettings"
          />
          <p class="hint">Your self-hosted Twenty instance URL</p>
        </div>

        <div class="form-group">
          <label class="label" for="twentyApiKey">Twenty API key</label>
          <input
            id="twentyApiKey"
            v-model="twentyApiKey"
            type="password"
            class="input"
            placeholder="Paste a permanent API key"
            autocomplete="off"
            @keyup.enter="saveSettings"
          />
          <p class="hint">
            {{ hasApiKey ? 'API key saved. Paste a new key here to replace it.' : 'Create one in Twenty: Settings → Developers → API & Webhooks.' }}
          </p>
        </div>

        <div class="button-group">
          <button 
            class="btn btn--primary" 
            :disabled="isSaving"
            @click="saveSettings"
          >
            {{ isSaving ? 'Saving...' : 'Save' }}
          </button>
          <button
            v-if="hasApiKey"
            class="btn btn--secondary"
            :disabled="isSaving"
            @click="removeApiKey"
          >
            Remove key
          </button>
          <button 
            class="btn btn--secondary" 
            :disabled="isTesting || !isConfigured"
            @click="testConnection"
          >
            {{ isTesting ? 'Testing...' : 'Test Connection' }}
          </button>
        </div>

        <!-- Messages -->
        <div v-if="error" class="message message--error">
          {{ error }}
        </div>
        <div v-if="success" class="message message--success">
          {{ success }}
        </div>
      </section>

      <!-- Login Prompt -->
      <section v-if="isConfigured && !hasApiKey" class="section section--warning">
        <p class="warning-text">
          {{ hasToken ? 'Using a temporary browser session. Add an API key above so the connection never expires.' : 'Add an API key above to connect the extension permanently.' }}
        </p>
        <button class="btn btn--primary" @click="openTwenty">
          Open Twenty →
        </button>
      </section>

      <!-- Recent Captures -->
      <section v-if="recentCaptures.length > 0" class="section">
        <h2 class="section__title">Recent Captures</h2>
        <ul class="captures-list">
          <li 
            v-for="capture in recentCaptures" 
            :key="capture.twentyId"
            class="capture-item"
            @click="openRecord(capture)"
          >
            <div class="capture-item__icon">
              <svg v-if="capture.type === 'person'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 21h18M9 8h1M9 12h1M9 16h1M14 8h1M14 12h1M14 16h1M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/>
              </svg>
            </div>
            <div class="capture-item__info">
              <span class="capture-item__name">{{ capture.name }}</span>
              <span class="capture-item__time">{{ formatDate(capture.capturedAt) }}</span>
            </div>
            <svg class="capture-item__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </li>
        </ul>
      </section>

      <!-- Instructions -->
      <section class="section section--muted">
        <h2 class="section__title">How to use</h2>
        <ol class="instructions">
          <li>Enter your Twenty CRM URL above</li>
          <li>Create and paste an API key once</li>
          <li>Visit any LinkedIn profile or company page</li>
          <li>Click the floating button to capture</li>
        </ol>
      </section>
    </main>
  </div>
</template>

<style scoped>
.popup {
  width: 360px;
  min-height: 400px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #fafafa;
  color: #1f2937;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #030712;
  color: white;
  border-bottom: 3px solid transparent;
  border-image: linear-gradient(90deg, #FF14B1, #C04DFF, #0062FF, #24E0FF, #E2E603) 1;
}

.header__logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header__title {
  font-size: 16px;
  font-weight: 600;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.2);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}

.status--connected {
  color: #34d399;
}

.status--warning {
  color: #fbbf24;
}

.status--error {
  color: #f87171;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 12px;
  color: #6b7280;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid #e5e7eb;
  border-top-color: #030712;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.content {
  padding: 16px 20px 20px;
}

.section {
  margin-bottom: 20px;
}

.section--warning {
  background: #fef3c7;
  padding: 16px;
  border-radius: 8px;
  margin: 0 -20px 20px;
  padding-left: 20px;
  padding-right: 20px;
}

.section--muted {
  opacity: 0.8;
}

.section__title {
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #6b7280;
  margin-bottom: 12px;
}

.form-group {
  margin-bottom: 16px;
}

.label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 6px;
  color: #374151;
}

.input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
}

.input:focus {
  outline: none;
  border-color: #030712;
  box-shadow: 0 0 0 3px rgba(3, 7, 18, 0.08);
}

.hint {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

.button-group {
  display: flex;
  gap: 8px;
}

.btn {
  flex: 1;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn--primary {
  background: #030712;
  color: white;
}

.btn--primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(3, 7, 18, 0.4);
  opacity: 0.85;
}

.btn--secondary {
  background: #e5e7eb;
  color: #374151;
}

.btn--secondary:hover:not(:disabled) {
  background: #d1d5db;
}

.message {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 13px;
}

.message--error {
  background: #fef2f2;
  color: #dc2626;
}

.message--success {
  background: #f0fdf4;
  color: #16a34a;
}

.warning-text {
  font-size: 14px;
  color: #92400e;
  margin-bottom: 12px;
}

.captures-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.capture-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: white;
  border-radius: 8px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.capture-item:hover {
  background: #f3f4f6;
}

.capture-item__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: #e5e7eb;
  border-radius: 50%;
  color: #6b7280;
}

.capture-item__info {
  flex: 1;
  min-width: 0;
}

.capture-item__name {
  display: block;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.capture-item__time {
  font-size: 12px;
  color: #9ca3af;
}

.capture-item__arrow {
  color: #9ca3af;
}

.instructions {
  font-size: 13px;
  padding-left: 20px;
  margin: 0;
  color: #6b7280;
}

.instructions li {
  margin-bottom: 6px;
}

.instructions li:last-child {
  margin-bottom: 0;
}
</style>
