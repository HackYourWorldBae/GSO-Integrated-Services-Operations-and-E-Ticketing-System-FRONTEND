<template>
      <Teleport to="body">
        <div 
          v-if="showDriveModal" 
          class="fixed inset-0 z-[150] bg-slate-950/75 flex items-center justify-center p-4 sm:p-6 sm:py-10 pointer-events-auto overflow-y-auto animate-fade-in"
          @click.self="$emit('close')"
        >
          <div 
            class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-scale-up max-h-[calc(100dvh-3rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar my-auto pointer-events-auto"
            @click.stop
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                  <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM19 18H6c-2.21 0-4-1.79-4-4 0-2.05 1.53-3.76 3.56-3.97l1.07-.11.5-.95C8.08 7.14 9.94 6 12 6c2.62 0 4.88 1.86 5.39 4.43l.3 1.5 1.53.11c1.56.1 2.78 1.41 2.78 2.96 0 1.65-1.35 3-3 3z"/>
                  </svg>
                </div>
                <div>
                  <h3 class="text-base font-extrabold text-slate-900">Google Drive Integration</h3>
                  <p class="text-xs text-slate-500">Configure automated cloud database backups</p>
                </div>
              </div>
              <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Connection Status Card -->
            <div class="p-4 rounded-2xl border flex items-center justify-between gap-4" :class="googleDrive.connected ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" :class="googleDrive.connected ? 'bg-emerald-500' : 'bg-slate-400'"></span>
                <div class="min-w-0">
                  <h4 class="text-xs font-bold text-slate-900">
                    {{ googleDrive.connected ? (googleDrive.auth_type === 'oauth' ? 'Personal Google Drive Active' : 'Service Account Active') : 'Not Connected' }}
                  </h4>
                  <p class="text-[11px] text-slate-500 truncate">
                    {{ googleDrive.account_email || googleDrive.service_account_email || googleDrive.message }}
                  </p>
                  <p v-if="googleDrive.storage_limit" class="text-[10px] font-mono text-emerald-700 font-semibold mt-0.5">
                    Storage: {{ formatBytes(googleDrive.storage_usage) }} / {{ formatBytes(googleDrive.storage_limit) }} used
                  </p>
                </div>
              </div>
              <button
                @click="checkDriveStatus"
                :disabled="isTestingDrive"
                type="button"
                class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
              >
                <svg :class="{ 'animate-spin': isTestingDrive }" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Test</span>
              </button>
            </div>

            <!-- Auth Mode Segmented Tab Switch -->
            <div class="grid grid-cols-2 p-1 bg-slate-100/90 rounded-2xl text-xs font-bold gap-1">
              <button
                type="button"
                @click="$emit('update:authTab', 'oauth')"
                :class="authTab === 'oauth' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'"
                class="py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-center"
              >
                <svg class="w-4 h-4 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14h2v2h-2zm0-10h2v8h-2z" />
                </svg>
                <span>Personal Drive (OAuth 2.0)</span>
              </button>
              <button
                type="button"
                @click="$emit('update:authTab', 'service_account')"
                :class="authTab === 'service_account' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'"
                class="py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-center"
              >
                <svg class="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span>Workspace Shared Drive</span>
              </button>
            </div>

            <!-- ============================================== -->
            <!-- TAB 1: OAuth 2.0 (Personal Google Drive)       -->
            <!-- ============================================== -->
            <div v-if="authTab === 'oauth'" class="space-y-4">
              <!-- Informational Banner -->
              <div class="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-300/70 text-xs text-emerald-950 space-y-1">
                <p class="font-bold text-emerald-900">Recommended for Personal Accounts (@gmail.com)</p>
                <ol class="list-decimal list-inside space-y-0.5 text-[11px] text-slate-700 pt-0.5">
                  <li>In Google Cloud Console, create an <strong>OAuth Client ID</strong> (Web application).</li>
                  <li>Add the <strong>Authorized Redirect URI</strong> below to your client.</li>
                  <li>Enter your Client ID and Client Secret, then click <strong>Authorize with Google</strong>.</li>
                </ol>
              </div>

              <!-- Redirect URI Card with Copy -->
              <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Authorized Redirect URI</span>
                  <button
                    @click="copyRedirectUri"
                    type="button"
                    class="px-2.5 py-1 text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <svg v-if="!hasCopiedRedirectUri" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <svg v-else class="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{{ hasCopiedRedirectUri ? 'Copied!' : 'Copy URI' }}</span>
                  </button>
                </div>
                <div class="p-2 rounded-xl bg-white border border-slate-200 font-mono text-[11px] text-slate-800 break-all select-all">
                  {{ googleDrive.redirect_uri || `${window.location.origin}/api/v1/superadmin/backups/google-oauth-callback` }}
                </div>
              </div>

              <!-- Upload client_secret.json helper -->
              <div>
                <input
                  type="file"
                  ref="driveJsonFileInput"
                  accept=".json,application/json"
                  class="hidden"
                  @change="handleDriveFileSelected"
                />
                <button
                  type="button"
                  @click="$refs.driveJsonFileInput.click()"
                  class="w-full py-2 px-3 rounded-xl border border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50/60 hover:bg-emerald-50/40 text-xs font-semibold text-slate-600 hover:text-emerald-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>{{ selectedDriveFileName ? `Loaded: ${selectedDriveFileName}` : 'Upload client_secret.json' }}</span>
                </button>
              </div>

              <!-- Client ID -->
              <div>
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                  OAuth Client ID <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="oauthForm.clientId"
                  type="text"
                  placeholder="e.g. 123456789-xxxx.apps.googleusercontent.com"
                  class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-800 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none"
                />
              </div>

              <!-- Client Secret -->
              <div>
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                  OAuth Client Secret <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="oauthForm.clientSecret"
                  type="password"
                  placeholder="e.g. GOCSPX-xxxxxxxxxxxxxxxxxxxx"
                  class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-800 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none"
                />
              </div>

              <!-- Target Folder ID (Optional for OAuth) -->
              <div>
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Google Drive Folder ID (Optional)</span>
                  <span class="text-[10px] font-bold text-slate-400 normal-case">Leave blank to store in root</span>
                </label>
                <input
                  v-model="oauthForm.folderId"
                  type="text"
                  placeholder="e.g. 15u4dxdD1Ua6mQMImo1PCRaNHY0JITuai4"
                  class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-800 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none"
                />
                <p class="text-[11px] text-slate-500 mt-1">
                  From folder URL: <code class="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded text-[10px]">drive.google.com/drive/folders/<strong>[FOLDER_ID]</strong></code>
                </p>
              </div>

              <!-- Advanced: Manual Refresh Token -->
              <div class="pt-1">
                <button
                  type="button"
                  @click="$emit('update:showManualRefreshToken', !showManualRefreshToken)"
                  class="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
                >
                  {{ showManualRefreshToken ? 'Hide Manual Refresh Token' : 'Advanced: Paste Refresh Token manually' }}
                </button>
                <div v-if="showManualRefreshToken" class="mt-2 space-y-2">
                  <textarea
                    v-model="oauthForm.refreshToken"
                    rows="2"
                    placeholder="1//04xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx (from OAuth Playground or CLI)"
                    class="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono text-slate-800 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none resize-none"
                  ></textarea>
                  <button
                    @click="saveOAuthManualConfig"
                    :disabled="isSavingDriveConfig"
                    type="button"
                    class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    <span>Save Manual Token</span>
                  </button>
                </div>
              </div>

              <!-- OAuth Authorization Action Buttons -->
              <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  @click="$emit('close')"
                  type="button"
                  class="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  @click="initiateOAuthFlow"
                  :disabled="isAuthorizingOAuth"
                  type="button"
                  class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <svg v-if="isAuthorizingOAuth" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <svg v-else class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/>
                  </svg>
                  <span>{{ isAuthorizingOAuth ? 'Connecting...' : 'Authorize with Google' }}</span>
                </button>
              </div>
            </div>

            <!-- ============================================== -->
            <!-- TAB 2: Service Account (Workspace Shared Drive)-->
            <!-- ============================================== -->
            <div v-else class="space-y-4">
              <!-- Notice for Service Account -->
              <div class="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/80 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <svg class="w-4 h-4 text-amber-700 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                    <span class="text-xs font-bold text-amber-950 uppercase tracking-wider">Service Account Email</span>
                  </div>
                  <button
                    v-if="detectedServiceAccountEmail"
                    @click="copyServiceAccountEmail"
                    type="button"
                    class="px-2.5 py-1 text-[11px] font-bold bg-amber-200/90 hover:bg-amber-300 text-amber-950 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <svg v-if="!hasCopiedEmail" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <svg v-else class="w-3.5 h-3.5 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{{ hasCopiedEmail ? 'Copied!' : 'Copy Email' }}</span>
                  </button>
                </div>

                <div v-if="detectedServiceAccountEmail" class="p-2.5 rounded-xl bg-white/90 border border-amber-200/80 font-mono text-xs font-semibold text-amber-950 break-all select-all">
                  {{ detectedServiceAccountEmail }}
                </div>

                <div class="text-[11px] text-amber-950/90 pt-1 leading-relaxed">
                  <p class="text-slate-700">
                    Service accounts require a <strong>Google Workspace Shared Drive</strong>. For personal @gmail.com accounts, use the <strong>Personal Drive (OAuth 2.0)</strong> tab.
                  </p>
                </div>
              </div>

              <!-- Target Folder ID -->
              <div>
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Shared Drive / Folder ID <span class="text-rose-500">*</span></span>
                  <span class="text-[10px] font-bold text-amber-700 normal-case bg-amber-100/70 px-2 py-0.5 rounded-full">Required</span>
                </label>
                <input
                  v-model="driveForm.folderId"
                  type="text"
                  placeholder="e.g. 1yGzABcDeFGHiJKlmnOPqRSTUVWXYZ"
                  class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-800 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none"
                />
              </div>

              <!-- Service Account JSON Upload -->
              <div>
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                  Upload Service Account JSON File
                </label>
                <div class="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:border-emerald-500 transition-colors bg-slate-50/50">
                  <input
                    type="file"
                    ref="driveJsonFileInput"
                    accept=".json,application/json"
                    class="hidden"
                    @change="handleDriveFileSelected"
                  />
                  <div @click="$refs.driveJsonFileInput.click()" class="cursor-pointer space-y-1">
                    <svg class="w-8 h-8 text-slate-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p class="text-xs font-bold text-slate-700">
                      {{ selectedDriveFileName ? selectedDriveFileName : 'Upload service-account.json' }}
                    </p>
                    <p class="text-[10px] text-slate-400">Google Cloud Console &rarr; Service Accounts &rarr; Keys</p>
                  </div>
                </div>
              </div>

              <!-- Or Paste Raw JSON -->
              <div>
                <label class="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                  Or Paste JSON Credentials
                </label>
                <textarea
                  v-model="driveForm.credentialsJson"
                  rows="3"
                  placeholder='{"type": "service_account", "project_id": "...", "private_key": "..."}'
                  class="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono text-slate-800 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none resize-none"
                ></textarea>
              </div>

              <div class="flex items-center justify-end gap-3 pt-2">
                <button
                  @click="$emit('close')"
                  type="button"
                  class="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  @click="saveDriveConfig"
                  :disabled="isSavingDriveConfig"
                  type="button"
                  class="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <svg v-if="isSavingDriveConfig" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>{{ isSavingDriveConfig ? 'Saving...' : 'Save Drive Settings' }}</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </Teleport>
</template>

<script setup>
defineProps({
  showDriveModal: Boolean,
  authTab: { type: String, default: 'oauth' },
  showManualRefreshToken: Boolean,
  backups: { type: Array, default: () => [] },
  detectedServiceAccountEmail: { type: String, default: '' },
  googleDrive: { type: Object, required: true },
  hasCopiedEmail: Boolean,
  hasCopiedRedirectUri: Boolean,
  isAuthorizingOAuth: Boolean,
  isSavingDriveConfig: Boolean,
  isTestingDrive: Boolean,
  selectedDriveFileName: { type: String, default: '' },
  checkDriveStatus: { type: Function, required: true },
  copyRedirectUri: { type: Function, required: true },
  copyServiceAccountEmail: { type: Function, required: true },
  formatBytes: { type: Function, required: true },
  handleDriveFileSelected: { type: Function, required: true },
  initiateOAuthFlow: { type: Function, required: true },
  saveDriveConfig: { type: Function, required: true },
  saveOAuthManualConfig: { type: Function, required: true },
});

const driveForm = defineModel('driveForm', { type: Object, required: true });
const oauthForm = defineModel('oauthForm', { type: Object, required: true });

defineEmits(['close', 'update:authTab', 'update:showManualRefreshToken']);
</script>
