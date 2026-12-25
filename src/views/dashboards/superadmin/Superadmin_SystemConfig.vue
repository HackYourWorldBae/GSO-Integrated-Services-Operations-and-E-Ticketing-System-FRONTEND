<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-sm sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
        System Configuration
      </h2>
    </template>

    <template #main-content>
      <div class="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
        <!-- Resend.com Email Integration Card -->
        <div data-tour="superadmin-settings-resend-card" class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div class="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-emerald-400 shadow-sm border border-slate-700 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <h3 class="text-base sm:text-lg font-black text-slate-900 tracking-tight">Email Service Integration (Resend.com)</h3>
                  <span
                    class="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-md border flex items-center gap-1.5"
                    :class="resendState.isConfigured ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'"
                  >
                    <span class="w-1.5 h-1.5 rounded-full" :class="resendState.isConfigured ? 'bg-emerald-500' : 'bg-amber-500'"></span>
                    {{ resendState.isConfigured ? 'Connected' : 'Not Configured' }}
                  </span>
                </div>
                <p class="text-xs text-slate-500 font-medium mt-0.5">
                  Global email delivery for OTPs, password recovery, ticket updates, and SSU incident alerts.
                </p>
              </div>
            </div>

            <button
              type="button"
              @click="openTestEmailPrompt"
              :disabled="!resendState.isConfigured || isTestingEmail"
              class="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer min-h-[40px] shrink-0 self-start sm:self-auto"
            >
              <svg v-if="!isTestingEmail" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              <svg v-else class="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isTestingEmail ? 'Sending Test...' : 'Send Test Email' }}</span>
            </button>
          </div>

          <div class="p-5 sm:p-8 space-y-6">
            <div class="grid grid-cols-1 gap-5">
              <!-- API Key Field -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between">
                  <label for="resend-api-key" class="block text-xs font-black text-slate-700 uppercase tracking-wider">Resend API Key</label>
                  <span v-if="resendState.maskedKey" class="text-[11px] font-mono font-bold text-slate-500">
                    Current: {{ resendState.maskedKey }}
                  </span>
                </div>
                <div class="relative">
                  <input
                    id="resend-api-key"
                    v-model="resendForm.apiKey"
                    :type="showResendKey ? 'text' : 'password'"
                    class="block w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                    :placeholder="resendState.isConfigured ? 'Paste new re_... key to update' : 're_123456789...'"
                  />
                  <button
                    type="button"
                    @click="showResendKey = !showResendKey"
                    class="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                    :aria-label="showResendKey ? 'Hide API key' : 'Show API key'"
                  >
                    <svg v-if="!showResendKey" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    <svg v-else class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                  </button>
                </div>
                <p class="text-[11px] text-slate-500 font-medium">
                  Obtain your key from <a href="https://resend.com/api-keys" target="_blank" rel="noopener noreferrer" class="text-emerald-700 hover:underline font-bold">resend.com/api-keys</a>. Must start with <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-700">re_</code>.
                </p>
              </div>

              <!-- From Address Field -->
              <div class="space-y-1.5">
                <label for="resend-from-email" class="block text-xs font-black text-slate-700 uppercase tracking-wider">Sender Email Address (From)</label>
                <input
                  id="resend-from-email"
                  v-model="resendForm.fromEmail"
                  type="text"
                  class="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                  placeholder="GSO E-Ticketing <onboarding@resend.dev>"
                />
                <p class="text-[11px] text-slate-500 font-medium">
                  Use <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-700 font-bold">onboarding@resend.dev</code> for trial mode, or a verified university domain in production.
                </p>
              </div>

              <!-- Global Notifications Switch -->
              <div class="flex items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <div>
                  <h4 class="text-xs font-black text-slate-900 uppercase tracking-wider">Enable Transactional Emails</h4>
                  <p class="text-xs text-slate-500 font-medium mt-0.5">
                    Globally enables ticket approvals, completion notices, SSU incident alerts, MFA codes, and password resets.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="resendForm.notificationsEnabled"
                  aria-label="Enable transactional emails"
                  @click="resendForm.notificationsEnabled = !resendForm.notificationsEnabled"
                  class="relative inline-flex items-center cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-full p-1"
                >
                  <div
                    class="w-11 h-6 rounded-full transition-colors relative"
                    :class="resendForm.notificationsEnabled ? 'bg-emerald-600' : 'bg-slate-300'"
                  >
                    <span
                      class="absolute top-[2px] left-[2px] bg-white rounded-full h-5 w-5 shadow-xs transition-transform"
                      :class="resendForm.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'"
                    ></span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div class="px-5 sm:px-8 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
            <button
              type="button"
              @click="handleSaveResend"
              :disabled="isSavingResend"
              class="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed min-h-[44px]"
            >
              <svg v-if="isSavingResend" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isSavingResend ? 'Saving...' : 'Save Email Settings' }}</span>
            </button>
          </div>
        </div>

        <!-- System Governance Shortcuts -->
        <div class="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <h3 class="text-base font-black text-slate-900 tracking-tight">Governance &amp; Operations</h3>
            <p class="text-xs text-slate-500 font-medium mt-0.5">Quick access to system-level recovery and audit consoles.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <router-link
              to="/superadmin/backups"
              class="p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors flex items-start gap-3.5 group"
            >
              <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7C5 4 4 5 4 7zm0 4h16M8 4v4m8-4v4" />
                </svg>
              </div>
              <div>
                <p class="text-sm font-black text-slate-900 group-hover:text-emerald-800">Backup &amp; Recovery</p>
                <p class="text-xs text-slate-500 mt-0.5">Snapshots, Google Drive sync, schedule, and maintenance mode.</p>
              </div>
            </router-link>

            <router-link
              to="/superadmin/logs"
              class="p-4 rounded-2xl border border-slate-200 hover:border-purple-400 hover:bg-purple-50/30 transition-colors flex items-start gap-3.5 group"
            >
              <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center shrink-0">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <p class="text-sm font-black text-slate-900 group-hover:text-purple-800">Audit Center</p>
                <p class="text-xs text-slate-500 mt-0.5">Security triage, ticket audit trail, and system recovery events.</p>
              </div>
            </router-link>
          </div>
        </div>
      </div>
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { toast } from 'vue3-toastify';
import { useAuthStore } from '@/stores/auth';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import { fireSwal } from '@/utils/swal';
import { getResendConfig, updateResendConfig, testResendEmail } from '@/api/settings';

const authStore = useAuthStore();

const resendState = ref({ isConfigured: false, maskedKey: '' });
const resendForm = ref({
  apiKey: '',
  fromEmail: 'GSO E-Ticketing <onboarding@resend.dev>',
  notificationsEnabled: true,
});
const showResendKey = ref(false);
const isSavingResend = ref(false);
const isTestingEmail = ref(false);

const loadResendConfig = async () => {
  try {
    const res = await getResendConfig();
    const data = res.data?.data || {};
    resendState.value.isConfigured = !!data.is_configured;
    resendState.value.maskedKey = data.masked_api_key || '';
    if (data.from_email) resendForm.value.fromEmail = data.from_email;
    if (typeof data.notifications_enabled !== 'undefined') {
      resendForm.value.notificationsEnabled = !!data.notifications_enabled;
    }
  } catch (err) {
    console.error('Failed to fetch Resend config:', err);
  }
};

onMounted(() => {
  loadResendConfig();
});

const handleSaveResend = async () => {
  if (resendForm.value.apiKey && !resendForm.value.apiKey.startsWith('re_')) {
    toast.error('Resend API Key must begin with "re_".');
    return;
  }
  isSavingResend.value = true;
  try {
    const payload = {
      from_email: resendForm.value.fromEmail,
      notifications_enabled: resendForm.value.notificationsEnabled,
    };
    if (resendForm.value.apiKey) payload.api_key = resendForm.value.apiKey.trim();
    const res = await updateResendConfig(payload);
    const data = res.data?.data || {};
    resendState.value.isConfigured = !!data.is_configured;
    resendState.value.maskedKey = data.masked_api_key || '';
    resendForm.value.apiKey = '';
    toast.success('Resend email settings saved successfully!');
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to save Resend settings.');
  } finally {
    isSavingResend.value = false;
  }
};

const openTestEmailPrompt = async () => {
  const defaultEmail = authStore.user?.email || '';
  const { value: email } = await fireSwal({
    title: 'Send Test Email',
    text: 'Enter the destination email address to verify Resend delivery.',
    input: 'email',
    inputValue: defaultEmail,
    inputPlaceholder: 'name@bsu.edu.ph',
    showCancelButton: true,
    confirmButtonText: 'Send Test',
    confirmButtonColor: '#059669',
    cancelButtonColor: '#64748b',
    inputValidator: (value) => (!value ? 'Please enter a valid email address.' : undefined),
  });
  if (!email) return;
  isTestingEmail.value = true;
  try {
    await testResendEmail(email);
    await fireSwal({
      icon: 'success',
      title: 'Email Sent Successfully!',
      text: `Test email was dispatched to ${email}. Please check your inbox (and spam folder).`,
      confirmButtonColor: '#059669',
    });
  } catch (err) {
    await fireSwal({
      icon: 'error',
      title: 'Email Delivery Failed',
      text: err.response?.data?.message || 'Failed to dispatch test email.',
      confirmButtonColor: '#e11d48',
    });
  } finally {
    isTestingEmail.value = false;
  }
};
</script>
