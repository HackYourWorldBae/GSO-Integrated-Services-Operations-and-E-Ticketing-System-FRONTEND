<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
        Database Backup &amp; Disaster Recovery
      </h2>
    </template>

    <template #main-content>
      <div class="max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-fade-in pb-16">
        
        <!-- System Status & Metrics Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Metric 1: Total Backups -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-600 shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
              </svg>
            </div>
            <div>
              <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Backups</p>
              <h3 class="text-xl font-extrabold text-slate-900">{{ stats.total_backups || 0 }}</h3>
              <p class="text-[11px] text-slate-400 font-medium">{{ formatBytes(stats.total_size_bytes || 0) }} stored</p>
            </div>
          </div>

          <!-- Metric 2: Latest Snapshot -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600 shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Latest Backup</p>
              <h3 class="text-sm font-bold text-slate-900 truncate max-w-[150px]">
                {{ stats.latest_backup_at ? formatDate(stats.latest_backup_at) : 'No backups yet' }}
              </h3>
              <p class="text-[11px] text-emerald-600 font-medium" v-if="stats.latest_backup_at">Ready for restore</p>
            </div>
          </div>

          <!-- Metric 3: Google Drive Status -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
            </div>
            <div>
              <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Google Drive</p>
              <div class="flex items-center gap-1.5 mt-0.5">
                <span class="inline-block w-2.5 h-2.5 rounded-full" :class="googleDrive.connected ? 'bg-emerald-500' : 'bg-amber-500'"></span>
                <h3 class="text-sm font-bold text-slate-900">{{ googleDrive.connected ? 'Cloud Connected' : 'Setup Required' }}</h3>
              </div>
              <p class="text-[11px] text-slate-400 font-medium">{{ stats.gdrive_synced_count || 0 }} synced files</p>
            </div>
          </div>

          <!-- Metric 4: Protection Engine -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-purple-50 border border-purple-200/60 flex items-center justify-center text-purple-600 shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Protection Engine</p>
              <h3 class="text-sm font-bold text-slate-900">Dual-Vault Mode</h3>
              <p class="text-[11px] text-slate-400 font-medium">Local + Cloud Sync</p>
            </div>
          </div>
        </div>

        <!-- Action Control Bar -->
        <div class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 class="text-base font-extrabold text-slate-900">Backup Operations</h3>
              <p class="text-xs text-slate-500">Manage snapshots, schedule auto-backups, and cloud sync</p>
            </div>
          </div>

          <div class="flex items-center flex-wrap gap-2.5 w-full md:w-auto">
            <!-- Automated Backup Schedule Button -->
            <button
              @click="openScheduleModal"
              type="button"
              class="px-3.5 py-2.5 rounded-xl border border-indigo-200 text-indigo-900 bg-indigo-50/80 hover:bg-indigo-100 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              title="Configure backup schedule & retention"
            >
              <svg class="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Schedule: {{ schedule.enabled ? (schedule.frequency === 'weekly' ? 'Weekly' : 'Monthly') : 'Off' }}</span>
            </button>

            <!-- Maintenance Mode Status & Precaution Button -->
            <button
              v-if="maintenance?.active"
              @click="confirmDeactivateMaintenance"
              :disabled="isUpdatingMaintenance"
              type="button"
              class="px-3.5 py-2.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs animate-pulse"
              title="Click to turn off emergency maintenance"
            >
              <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span>Maintenance Active (Turn Off)</span>
            </button>
            <button
              v-else
              @click="openMaintenancePrecautionModal"
              type="button"
              class="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50/80 hover:bg-amber-100 text-amber-900 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              title="Configure website maintenance mode"
            >
              <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>Maintenance Mode</span>
            </button>

            <!-- Configure Google Drive Button -->
            <button
              @click="openDriveConfigModal"
              type="button"
              class="px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-700 bg-slate-50 hover:bg-slate-100 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
              title="Google Drive integration settings"
            >
              <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Drive Settings</span>
            </button>

            <!-- Quick Restore Latest Snapshot Button -->
            <button
              v-if="backups.length > 0"
              @click="openRestoreModal(backups[0])"
              type="button"
              class="px-3.5 py-2.5 rounded-xl border border-purple-300 bg-purple-50/90 hover:bg-purple-100 text-purple-900 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              title="Restore the most recent system snapshot"
            >
              <svg class="w-4 h-4 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Restore Latest (#1)</span>
            </button>

            <!-- Create Full Backup Now Button -->
            <button
              data-tour="backup-btn-create"
              @click="openCreateBackupModal"
              :disabled="isCreatingBackup"
              type="button"
              class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-black uppercase tracking-wider shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              <svg v-if="!isCreatingBackup" class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <svg v-else class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isCreatingBackup ? 'Backing Up...' : 'Create Backup' }}</span>
            </button>
          </div>
        </div>

        <!-- Google Drive Alert Banner if not configured -->
        <div v-if="!googleDrive.connected" class="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3.5">
          <div class="p-2 rounded-xl bg-amber-500/20 text-amber-700 shrink-0">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div class="flex-1">
            <h4 class="text-xs font-bold text-amber-900">Google Drive Cloud Sync Not Connected</h4>
            <p class="text-xs text-amber-800/90 mt-0.5 leading-relaxed">
              Backups are currently saved to local storage only. Connect Google Drive in Drive Settings for off-site cloud replication.
            </p>
          </div>
          <button
            @click="openDriveConfigModal"
            class="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shrink-0 cursor-pointer shadow-xs"
          >
            Configure
          </button>
        </div>

        <BackupHistoryCard
          :backups="backups"
          :is-loading="isLoading"
          :is-syncing-drive-id="isSyncingDriveId"
          :format-bytes="formatBytes"
          :format-date="formatDate"
          :get-friendly-snapshot-name="getFriendlySnapshotName"
          :handle-create-backup="handleCreateBackup"
          :handle-delete="handleDelete"
          :handle-download="handleDownload"
          :handle-manual-refresh="handleManualRefresh"
          :handle-sync-drive="handleSyncDrive"
          :has-custom-note="hasCustomNote"
          :open-restore-modal="openRestoreModal"
        />

        <BackupAuditTrailCard
          :recent-logs="recentLogs"
          :filtered-logs="filteredLogs"
          :paginated-logs="paginatedLogs"
          :current-log-page="currentLogPage"
          :total-log-pages="totalLogPages"
          :log-page-size="logPageSize"
          :log-event-type-filter="logEventTypeFilter"
          :log-search="logSearch"
          :change-log-page="changeLogPage"
          :clear-log-filters="clearLogFilters"
          :format-date="formatDate"
          :format-log-event-name="formatLogEventName"
          :get-log-badge-class="getLogBadgeClass"
          :handle-log-filter-change="handleLogFilterChange"
          :handle-log-search-input="handleLogSearchInput"
          :open-log-detail-modal="openLogDetailModal"
          @update:log-search="logSearch = $event"
          @update:log-event-type-filter="logEventTypeFilter = $event"
          @update:log-page-size="logPageSize = $event"
        />

        <BackupRestoreModal
          :backups="backups"
          :can-execute-restore="canExecuteRestore"
          :eviction-countdown-remaining="evictionCountdownRemaining"
          :eviction-countdown-total="evictionCountdownTotal"
          :is-restore-confirmation-valid="isRestoreConfirmationValid"
          :is-restoring="isRestoring"
          :is-updating-maintenance="isUpdatingMaintenance"
          :maintenance="maintenance"
          :maintenance-form="maintenanceForm"
          :restore-confirmation-input="restoreConfirmationInput"
          :restore-storage-source="restoreStorageSource"
          :selected-backup-for-restore="selectedBackupForRestore"
          :close-restore-modal="closeRestoreModal"
          :confirm-deactivate-maintenance="confirmDeactivateMaintenance"
          :execute-restore="executeRestore"
          :get-backup-index="getBackupIndex"
          :get-friendly-snapshot-name="getFriendlySnapshotName"
          :handle-activate-maintenance="handleActivateMaintenance"
          :open-maintenance-precaution-modal="openMaintenancePrecautionModal"
          @update:restore-storage-source="restoreStorageSource = $event"
          @update:restore-confirmation-input="restoreConfirmationInput = $event"
        />

        <BackupGoogleDriveModal
          :show-drive-modal="showDriveModal"
          :auth-tab="authTab"
          :show-manual-refresh-token="showManualRefreshToken"
          :backups="backups"
          :detected-service-account-email="detectedServiceAccountEmail"
          v-model:drive-form="driveForm"
          :google-drive="googleDrive"
          :has-copied-email="hasCopiedEmail"
          :has-copied-redirect-uri="hasCopiedRedirectUri"
          :is-authorizing-o-auth="isAuthorizingOAuth"
          :is-saving-drive-config="isSavingDriveConfig"
          :is-testing-drive="isTestingDrive"
          v-model:oauth-form="oauthForm"
          :selected-drive-file-name="selectedDriveFileName"
          :check-drive-status="checkDriveStatus"
          :copy-redirect-uri="copyRedirectUri"
          :copy-service-account-email="copyServiceAccountEmail"
          :format-bytes="formatBytes"
          :handle-drive-file-selected="handleDriveFileSelected"
          :initiate-o-auth-flow="initiateOAuthFlow"
          :save-drive-config="saveDriveConfig"
          :save-o-auth-manual-config="saveOAuthManualConfig"
          @close="showDriveModal = false"
          @update:auth-tab="authTab = $event"
          @update:show-manual-refresh-token="showManualRefreshToken = $event"
        />

        <BackupMaintenanceModal
          :show-maintenance-precaution-modal="showMaintenancePrecautionModal"
          v-model:maintenance-form="maintenanceForm"
          :is-updating-maintenance="isUpdatingMaintenance"
          :handle-activate-maintenance="handleActivateMaintenance"
          @close="showMaintenancePrecautionModal = false"
        />

        <BackupCreateSnapshotModal
          :show-create-backup-modal="showCreateBackupModal"
          v-model:backup-form="backupForm"
          :is-creating-backup="isCreatingBackup"
          :handle-generate-backup="handleGenerateBackup"
          @close="showCreateBackupModal = false"
        />

        <BackupScheduleModal
          :show-schedule-modal="showScheduleModal"
          :schedule="schedule"
          v-model:schedule-form="scheduleForm"
          :is-running-auto-backup="isRunningAutoBackup"
          :is-saving-schedule="isSavingSchedule"
          :format-date="formatDate"
          :handle-run-auto-backup="handleRunAutoBackup"
          :handle-save-schedule="handleSaveSchedule"
          @close="showScheduleModal = false"
        />

        <BackupLogDetailModal
          :selected-log-for-detail="selectedLogForDetail"
          :close-log-detail-modal="closeLogDetailModal"
          :format-date="formatDate"
          :format-log-event-name="formatLogEventName"
          :get-log-badge-class="getLogBadgeClass"
        />
      </div>
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import BackupHistoryCard from './components/backup/BackupHistoryCard.vue';
import BackupAuditTrailCard from './components/backup/BackupAuditTrailCard.vue';
import BackupRestoreModal from './components/backup/BackupRestoreModal.vue';
import BackupGoogleDriveModal from './components/backup/BackupGoogleDriveModal.vue';
import BackupMaintenanceModal from './components/backup/BackupMaintenanceModal.vue';
import BackupCreateSnapshotModal from './components/backup/BackupCreateSnapshotModal.vue';
import BackupScheduleModal from './components/backup/BackupScheduleModal.vue';
import BackupLogDetailModal from './components/backup/BackupLogDetailModal.vue';
import { useAuthStore } from '@/stores/auth';
import {
  fetchBackups,
  createBackup,
  restoreBackup,
  downloadBackup,
  syncBackupToGoogleDrive,
  deleteBackup,
  getGoogleDriveStatus,
  updateGoogleDriveConfig,
  getGoogleOAuthUrl,
  updateBackupSchedule,
  runAutomatedBackup
} from '@/api/backup';
import { fetchMaintenanceStatus, updateMaintenanceStatus } from '@/api/superadmin';
import { toast } from 'vue3-toastify';
import { fireSwal } from '@/utils/swal';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// ---------------------------------------------------------
// Component State
// ---------------------------------------------------------
const backups = ref([]);
const stats = ref({
  total_backups: 0,
  total_size_bytes: 0,
  latest_backup_at: null,
  gdrive_synced_count: 0
});

// Automated Schedule & Disaster Recovery Retention State
const schedule = ref({
  enabled: true,
  frequency: 'weekly',
  day: 'Sunday',
  time: '02:00',
  last_run: null,
  next_run: null,
  is_due: false,
  retention_limit: 5
});
const scheduleForm = ref({
  enabled: true,
  frequency: 'weekly',
  day: 'Sunday',
  time: '02:00'
});
const showScheduleModal = ref(false);
const isSavingSchedule = ref(false);
const isRunningAutoBackup = ref(false);
const googleDrive = ref({
  is_configured: false,
  connected: false,
  message: 'Checking connection...',
  auth_type: 'oauth',
  folder_id: '',
  service_account_email: '',
  account_email: '',
  account_name: '',
  storage_limit: null,
  storage_usage: null,
  client_id: '',
  redirect_uri: ''
});

const isLoading = ref(false);
const isCreatingBackup = ref(false);
const isSyncingDriveId = ref(null);

// Emergency Maintenance Mode State
const maintenance = ref({
  active: false,
  message: '',
  countdown_seconds: 30,
  activated_at: null
});
const showMaintenancePrecautionModal = ref(false);
const isUpdatingMaintenance = ref(false);
const maintenanceForm = ref({
  message: 'The website is currently undergoing emergency database restoration and maintenance. Please check back shortly.',
  countdown_seconds: 30
});

// Create Backup Modal State
const showCreateBackupModal = ref(false);
const backupForm = ref({
  category: 'full',
  notes: ''
});

// Restore Modal State
const selectedBackupForRestore = ref(null);
const restoreConfirmationInput = ref('');
const restoreStorageSource = ref('local'); // 'local' | 'google_drive' | 'auto'
const isRestoring = ref(false);

// Eviction countdown state for safe database restoration
const evictionCountdownRemaining = ref(0);
const evictionCountdownTotal = ref(30);
let evictionTimerId = null;

const stopEvictionCountdown = () => {
  if (evictionTimerId) {
    clearInterval(evictionTimerId);
    evictionTimerId = null;
  }
};

const startEvictionCountdown = (seconds) => {
  stopEvictionCountdown();
  const duration = Math.max(1, Math.round(Number(seconds) || 30));
  evictionCountdownTotal.value = Math.max(duration, Number(maintenance.value?.countdown_seconds) || 30);
  evictionCountdownRemaining.value = duration;

  evictionTimerId = setInterval(() => {
    if (evictionCountdownRemaining.value > 1) {
      evictionCountdownRemaining.value -= 1;
    } else {
      evictionCountdownRemaining.value = 0;
      stopEvictionCountdown();
    }
  }, 1000);
};

const syncEvictionCountdown = () => {
  if (!maintenance.value?.active) {
    stopEvictionCountdown();
    evictionCountdownRemaining.value = 0;
    return;
  }

  const totalSeconds = Number(maintenance.value?.countdown_seconds) || 30;
  evictionCountdownTotal.value = totalSeconds;

  if (maintenance.value?.activated_at) {
    const raw = String(maintenance.value.activated_at);
    const isoStr = raw.includes('T') ? raw : raw.replace(' ', 'T');
    const parsedDate = new Date(isoStr);
    if (!isNaN(parsedDate.getTime())) {
      const elapsedSec = Math.floor((Date.now() - parsedDate.getTime()) / 1000);
      if (elapsedSec >= 0 && elapsedSec < totalSeconds) {
        startEvictionCountdown(totalSeconds - elapsedSec);
        return;
      } else if (elapsedSec >= totalSeconds) {
        stopEvictionCountdown();
        evictionCountdownRemaining.value = 0;
        return;
      }
    }
  }

  if (evictionCountdownRemaining.value <= 0 && !evictionTimerId) {
    evictionCountdownRemaining.value = 0;
  }
};

const isRestoreConfirmationValid = computed(() => {
  return (restoreConfirmationInput.value || '').trim().toUpperCase() === 'CONFIRM RESTORE';
});

const canExecuteRestore = computed(() => {
  return (
    isRestoreConfirmationValid.value &&
    Boolean(maintenance.value?.active) &&
    evictionCountdownRemaining.value === 0 &&
    !isRestoring.value
  );
});

// Disaster Recovery Operations Logs State
const recentLogs = ref([]);
const logSearch = ref('');
const logEventTypeFilter = ref('ALL');
const currentLogPage = ref(1);
const logPageSize = ref(10);
const selectedLogForDetail = ref(null);

const filteredLogs = computed(() => {
  let list = recentLogs.value || [];

  if (logEventTypeFilter.value !== 'ALL') {
    list = list.filter((log) => log.event_type === logEventTypeFilter.value);
  }

  const query = logSearch.value.trim().toLowerCase();
  if (query) {
    list = list.filter((log) => {
      const details = (log.details || '').toLowerCase();
      const actor = (log.actor_name || '').toLowerCase();
      const eventType = (log.event_type || '').toLowerCase();
      const ip = (log.ip_address || '').toLowerCase();
      return details.includes(query) || actor.includes(query) || eventType.includes(query) || ip.includes(query);
    });
  }

  return list;
});

const totalLogPages = computed(() => {
  return Math.max(1, Math.ceil(filteredLogs.value.length / logPageSize.value));
});

const paginatedLogs = computed(() => {
  const start = (currentLogPage.value - 1) * logPageSize.value;
  return filteredLogs.value.slice(start, start + logPageSize.value);
});

const handleLogSearchInput = () => {
  currentLogPage.value = 1;
};

const handleLogFilterChange = () => {
  currentLogPage.value = 1;
};

const changeLogPage = (page) => {
  if (page >= 1 && page <= totalLogPages.value) {
    currentLogPage.value = page;
  }
};

const clearLogFilters = () => {
  logSearch.value = '';
  logEventTypeFilter.value = 'ALL';
  currentLogPage.value = 1;
};

const openLogDetailModal = (log) => {
  selectedLogForDetail.value = log;
};

const closeLogDetailModal = () => {
  selectedLogForDetail.value = null;
};

const formatLogEventName = (eventType) => {
  switch (eventType) {
    case 'SYSTEM_BACKUP_CREATED':
      return 'Snapshot Created';
    case 'SYSTEM_RESTORE_EXECUTED':
      return 'System Restored';
    case 'SYSTEM_BACKUP_SYNCED':
      return 'Drive Synced';
    case 'SYSTEM_BACKUP_DELETED':
      return 'Snapshot Deleted';
    case 'SYSTEM_BACKUP_SCHEDULE_UPDATED':
      return 'Schedule Updated';
    case 'SYSTEM_BACKUP_PURGED_RETENTION':
      return 'Retention Purged';
    default:
      return eventType || 'System Event';
  }
};

const getLogBadgeClass = (eventType) => {
  switch (eventType) {
    case 'SYSTEM_BACKUP_CREATED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'SYSTEM_RESTORE_EXECUTED':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'SYSTEM_BACKUP_SYNCED':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'SYSTEM_BACKUP_DELETED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'SYSTEM_BACKUP_SCHEDULE_UPDATED':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'SYSTEM_BACKUP_PURGED_RETENTION':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

// Google Drive Config Modal State
const showDriveModal = ref(false);
const isTestingDrive = ref(false);
const isSavingDriveConfig = ref(false);
const isAuthorizingOAuth = ref(false);
const authTab = ref('oauth'); // 'oauth' | 'service_account'
const hasCopiedRedirectUri = ref(false);
const hasCopiedEmail = ref(false);
const showManualRefreshToken = ref(false);

const oauthForm = ref({
  clientId: '',
  clientSecret: '',
  refreshToken: '',
  folderId: ''
});

const selectedDriveFileName = ref('');
const driveForm = ref({
  folderId: '',
  credentialsJson: '',
  file: null
});

// Derived: emails from API response
const detectedServiceAccountEmail = computed(() => googleDrive.value.service_account_email || '');
// ---------------------------------------------------------
// Lifecycle & Data Fetching
// ---------------------------------------------------------
onMounted(async () => {
  // Check for OAuth redirect callback query params
  if (route.query.oauth_success) {
    const email = route.query.account_email ? ` as ${route.query.account_email}` : '';
    toast.success(`Personal Google Drive connected successfully${email}!`);
    router.replace({ path: route.path });
  } else if (route.query.oauth_error) {
    toast.error(formatErrorMessage(route.query.oauth_error));
    router.replace({ path: route.path });
  }

  await Promise.all([loadBackups(), loadMaintenanceStatus()]);
});

const normalizeMaintenancePayload = (data) => {
  const m = data?.maintenance || data || {};
  return {
    active: Boolean(m.active),
    message: m.message || 'The website is currently undergoing emergency database restoration and maintenance. Please check back shortly.',
    countdown_seconds: Number(m.countdown_seconds) || 30,
    activated_at: m.activated_at || null
  };
};

// Sync local maintenance state with authStore
watch(() => authStore.isMaintenanceActive, (newVal) => {
  maintenance.value.active = newVal;
  if (!newVal) {
    stopEvictionCountdown();
    evictionCountdownRemaining.value = 0;
  }
});

watch(() => maintenance.value.active, (isActive) => {
  if (!isActive) {
    stopEvictionCountdown();
    evictionCountdownRemaining.value = 0;
  }
});

onUnmounted(() => {
  stopEvictionCountdown();
});

const loadMaintenanceStatus = async () => {
  try {
    const res = await fetchMaintenanceStatus();
    if (res.data?.status && res.data.data) {
      const parsed = normalizeMaintenancePayload(res.data.data);
      maintenance.value = parsed;
      authStore.setMaintenanceStatus(parsed.active, parsed.message, parsed.countdown_seconds);
      if (parsed.message) {
        maintenanceForm.value.message = parsed.message;
      }
      if (parsed.countdown_seconds) {
        maintenanceForm.value.countdown_seconds = parsed.countdown_seconds;
      }
      if (parsed.active) {
        syncEvictionCountdown();
      }
    }
  } catch {
    // Non-blocking
  }
};

const openMaintenancePrecautionModal = () => {
  showMaintenancePrecautionModal.value = true;
};

const handleActivateMaintenance = async () => {
  isUpdatingMaintenance.value = true;
  try {
    const duration = Number(maintenanceForm.value.countdown_seconds) || 30;
    const res = await updateMaintenanceStatus({
      active: true,
      message: maintenanceForm.value.message,
      countdown_seconds: duration
    });
    if (res.data?.status) {
      showMaintenancePrecautionModal.value = false;
      const parsed = normalizeMaintenancePayload(res.data.data);
      parsed.active = true;
      maintenance.value = parsed;
      authStore.setMaintenanceStatus(true, parsed.message, parsed.countdown_seconds);
      
      // Start eviction countdown based on duration
      startEvictionCountdown(parsed.countdown_seconds || duration);
      
      toast.success(`Emergency maintenance activated. Active users are now being evicted (${duration}s countdown).`);
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to activate maintenance mode.'));
  } finally {
    isUpdatingMaintenance.value = false;
  }
};

const confirmDeactivateMaintenance = async () => {
  const result = await fireSwal({
    title: 'Deactivate Maintenance Mode?',
    text: 'Regular users across all roles will immediately be allowed to sign back in.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#059669',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Yes, Deactivate Now'
  });

  if (result.isConfirmed) {
    isUpdatingMaintenance.value = true;
    try {
      const res = await updateMaintenanceStatus({ active: false });
      if (res.data?.status) {
        const parsed = normalizeMaintenancePayload(res.data.data);
        parsed.active = false;
        maintenance.value = parsed;
        authStore.setMaintenanceStatus(false);
        stopEvictionCountdown();
        evictionCountdownRemaining.value = 0;
        toast.success('Maintenance mode deactivated. System restored to normal operations.');
      }
    } catch (err) {
      toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to deactivate maintenance mode.'));
    } finally {
      isUpdatingMaintenance.value = false;
    }
  }
};

const openCreateBackupModal = () => {
  backupForm.value.notes = '';
  showCreateBackupModal.value = true;
};

const handleGenerateBackup = async () => {
  isCreatingBackup.value = true;
  try {
    const res = await createBackup({
      category: 'full',
      notes: backupForm.value.notes.trim() || undefined
    });
    if (res.data?.status) {
      showCreateBackupModal.value = false;
      toast.success(res.data.message || 'Full system snapshot created and synced successfully!');
      await loadBackups();
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to generate full snapshot.'));
  } finally {
    isCreatingBackup.value = false;
  }
};

const hasTriggeredDueBackup = ref(false);

const loadBackups = async () => {
  const start = Date.now();
  isLoading.value = true;
  try {
    const res = await fetchBackups();
    if (res.data?.status) {
      backups.value = res.data.data.backups || [];
      stats.value = res.data.data.stats || {};
      recentLogs.value = res.data.data.recent_logs || [];
      googleDrive.value = res.data.data.google_drive || {};
      driveForm.value.folderId = googleDrive.value.folder_id || '';
      oauthForm.value.folderId = googleDrive.value.folder_id || '';
      if (googleDrive.value.client_id) {
        oauthForm.value.clientId = googleDrive.value.client_id;
      }
      if (googleDrive.value.auth_type) {
        authTab.value = googleDrive.value.auth_type;
      }

      if (res.data.data.schedule) {
        schedule.value = res.data.data.schedule;
        scheduleForm.value.enabled = !!res.data.data.schedule.enabled;
        scheduleForm.value.frequency = res.data.data.schedule.frequency || 'weekly';
        scheduleForm.value.day = res.data.data.schedule.day || (res.data.data.schedule.frequency === 'monthly' ? '1' : 'Sunday');
        scheduleForm.value.time = res.data.data.schedule.time || '02:00';

        // B4 hybrid approach: GET /superadmin/backups is strictly read-only;
        // trigger async POST /superadmin/backups/auto-run once per visit if due.
        if (schedule.value.enabled && schedule.value.is_due && !hasTriggeredDueBackup.value) {
          hasTriggeredDueBackup.value = true;
          runAutomatedBackup({ force: false })
            .then((autoRes) => {
              if (autoRes?.data?.status) {
                toast.info('Scheduled automatic backup completed.');
                loadBackups();
              }
            })
            .catch(() => {
              // Non-blocking background trigger
            });
        }
      }
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to fetch backups.'));
  } finally {
    const elapsed = Date.now() - start;
    if (elapsed < 600) {
      await new Promise(r => setTimeout(r, 600 - elapsed));
    }
    isLoading.value = false;
  }
};

const handleManualRefresh = async () => {
  await loadBackups();
  toast.success('Page refreshed');
};

// ---------------------------------------------------------
// Backup & Schedule Actions
// ---------------------------------------------------------
const openScheduleModal = () => {
  scheduleForm.value.enabled = !!schedule.value.enabled;
  scheduleForm.value.frequency = schedule.value.frequency || 'weekly';
  scheduleForm.value.day = schedule.value.day || (schedule.value.frequency === 'monthly' ? '1' : 'Sunday');
  scheduleForm.value.time = schedule.value.time || '02:00';
  showScheduleModal.value = true;
};

const handleSaveSchedule = async () => {
  isSavingSchedule.value = true;
  try {
    const res = await updateBackupSchedule({
      enabled: scheduleForm.value.enabled,
      frequency: scheduleForm.value.frequency,
      day: scheduleForm.value.day,
      time: scheduleForm.value.time
    });
    if (res.data?.status) {
      if (res.data.data?.schedule) {
        schedule.value = res.data.data.schedule;
      }
      showScheduleModal.value = false;
      toast.success(res.data.message || 'Automated backup schedule updated successfully.');
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to update backup schedule.'));
  } finally {
    isSavingSchedule.value = false;
  }
};

const handleRunAutoBackup = async () => {
  isRunningAutoBackup.value = true;
  try {
    const res = await runAutomatedBackup({ force: true });
    if (res.data?.status) {
      toast.success(res.data.message || 'Automated snapshot executed successfully.');
      await loadBackups();
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to trigger automated backup.'));
  } finally {
    isRunningAutoBackup.value = false;
  }
};

const handleCreateBackup = async () => {
  openCreateBackupModal();
};

const handleDownload = async (item) => {
  try {
    toast.info('Preparing backup file download...');
    const response = await downloadBackup(item.id);
    const mimeType = item.file_name?.endsWith('.zip') ? 'application/zip' : 'application/sql';
    const blob = new Blob([response.data], { type: mimeType });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', item.file_name);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
    toast.success('Download completed.');
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Download failed.'));
  }
};

const handleSyncDrive = async (item) => {
  isSyncingDriveId.value = item.id;
  try {
    const res = await syncBackupToGoogleDrive(item.id);
    if (res.data?.status) {
      toast.success('Successfully synced backup to Google Drive!');
      await loadBackups();
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Google Drive sync failed.'));
  } finally {
    isSyncingDriveId.value = null;
  }
};

const handleDelete = async (item) => {
  const friendlyName = getFriendlySnapshotName(item, getBackupIndex(item));
  const result = await fireSwal({
    title: 'Delete Backup?',
    text: `Are you sure you want to remove ${friendlyName} (${item.file_name})? This deletes it locally and from Google Drive.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Yes, delete it'
  });

  if (result.isConfirmed) {
    try {
      const res = await deleteBackup(item.id);
      if (res.data?.status) {
        toast.success(res.data.message || 'Backup removed.');
        await loadBackups();
      }
    } catch (err) {
      toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to delete backup.'));
    }
  }
};

// ---------------------------------------------------------
// Restore Modal Handlers
// ---------------------------------------------------------
const openRestoreModal = (item) => {
  selectedBackupForRestore.value = item;
  restoreConfirmationInput.value = '';
  // Default to Auto-Resolve to always prefer the latest snapshot version
  restoreStorageSource.value = 'auto';
  syncEvictionCountdown();
};

const closeRestoreModal = () => {
  if (isRestoring.value) return;
  selectedBackupForRestore.value = null;
  restoreConfirmationInput.value = '';
};

const executeRestore = async () => {
  if (!maintenance.value?.active) {
    toast.warning('Website Maintenance Mode must be active before restoring.');
    return;
  }

  if (evictionCountdownRemaining.value > 0) {
    toast.warning(`Please wait ${evictionCountdownRemaining.value}s for active users to be safely evicted.`);
    return;
  }

  if (!isRestoreConfirmationValid.value) {
    toast.warning('Please type CONFIRM RESTORE to verify.');
    return;
  }

  isRestoring.value = true;
  try {
    const res = await restoreBackup(
      selectedBackupForRestore.value.id,
      'CONFIRM RESTORE',
      restoreStorageSource.value
    );
    if (res.data?.status) {
      closeRestoreModal();
      await fireSwal({
        title: 'Restoration Successful!',
        text: res.data.message || 'System state has been restored to the selected snapshot.',
        icon: 'success',
        confirmButtonColor: '#059669'
      });
      await loadBackups();
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Restoration failed.'));
  } finally {
    isRestoring.value = false;
  }
};

// ---------------------------------------------------------
// Google Drive Config Handlers
// ---------------------------------------------------------
const openDriveConfigModal = () => {
  driveForm.value.folderId = googleDrive.value.folder_id || '';
  oauthForm.value.folderId = googleDrive.value.folder_id || '';
  if (googleDrive.value.client_id) {
    oauthForm.value.clientId = googleDrive.value.client_id;
  }
  if (googleDrive.value.auth_type) {
    authTab.value = googleDrive.value.auth_type;
  }
  showDriveModal.value = true;
};

const copyRedirectUri = async () => {
  const uri = googleDrive.value.redirect_uri || `${window.location.origin}/api/v1/superadmin/backups/google-oauth-callback`;
  try {
    await navigator.clipboard.writeText(uri);
    hasCopiedRedirectUri.value = true;
    toast.success('Redirect URI copied to clipboard!');
    setTimeout(() => { hasCopiedRedirectUri.value = false; }, 2500);
  } catch {
    toast.warning('Could not copy automatically — please select and copy manually.');
  }
};

const initiateOAuthFlow = async () => {
  if (!oauthForm.value.clientId || !oauthForm.value.clientSecret) {
    toast.warning('Please enter both OAuth Client ID and Client Secret.');
    return;
  }
  isAuthorizingOAuth.value = true;
  try {
    const res = await getGoogleOAuthUrl({
      client_id: oauthForm.value.clientId.trim(),
      client_secret: oauthForm.value.clientSecret.trim(),
      folder_id: oauthForm.value.folderId ? oauthForm.value.folderId.trim() : ''
    });

    if (res.data?.status && res.data.data?.auth_url) {
      toast.info('Redirecting to Google sign-in...');
      window.location.href = res.data.data.auth_url;
    } else {
      toast.error('Failed generating authorization URL.');
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to initiate Google authorization.'));
  } finally {
    isAuthorizingOAuth.value = false;
  }
};

const saveOAuthManualConfig = async () => {
  if (!oauthForm.value.clientId || !oauthForm.value.clientSecret) {
    toast.warning('Client ID and Client Secret are required.');
    return;
  }
  isSavingDriveConfig.value = true;
  try {
    const payload = {
      auth_type: 'oauth',
      client_id: oauthForm.value.clientId.trim(),
      client_secret: oauthForm.value.clientSecret.trim(),
      folder_id: oauthForm.value.folderId ? oauthForm.value.folderId.trim() : '',
      refresh_token: oauthForm.value.refreshToken ? oauthForm.value.refreshToken.trim() : ''
    };
    const res = await updateGoogleDriveConfig(payload);
    if (res.data?.status) {
      toast.success(res.data.message || 'Google Drive OAuth settings updated.');
      showDriveModal.value = false;
      await loadBackups();
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to update Google Drive configuration.'));
  } finally {
    isSavingDriveConfig.value = false;
  }
};

const handleDriveFileSelected = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  selectedDriveFileName.value = file.name;
  driveForm.value.file = file;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target?.result);
      if (parsed.web || parsed.installed) {
        const creds = parsed.web || parsed.installed;
        authTab.value = 'oauth';
        if (creds.client_id) oauthForm.value.clientId = creds.client_id;
        if (creds.client_secret) oauthForm.value.clientSecret = creds.client_secret;
        toast.info('OAuth Client credentials detected and auto-populated!');
      } else if (parsed.type === 'service_account') {
        authTab.value = 'service_account';
        driveForm.value.credentialsJson = e.target?.result;
        toast.info('Service Account JSON loaded.');
      }
    } catch {
      toast.warning('Selected file is not valid JSON.');
    }
  };
  reader.readAsText(file);
};

const checkDriveStatus = async () => {
  isTestingDrive.value = true;
  try {
    const res = await getGoogleDriveStatus();
    if (res.data?.status) {
      const info = res.data.data;
      googleDrive.value.connected = info.success;
      googleDrive.value.message = info.message;
      if (info.auth_type) googleDrive.value.auth_type = info.auth_type;
      if (info.service_account_email) googleDrive.value.service_account_email = info.service_account_email;
      if (info.account_email) googleDrive.value.account_email = info.account_email;
      if (info.account_name) googleDrive.value.account_name = info.account_name;
      if (info.storage_limit !== undefined) googleDrive.value.storage_limit = info.storage_limit;
      if (info.storage_usage !== undefined) googleDrive.value.storage_usage = info.storage_usage;
      if (info.success) {
        toast.success(info.message);
      } else {
        toast.warning(formatErrorMessage(info.message));
      }
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Drive connection test failed.'));
  } finally {
    isTestingDrive.value = false;
  }
};

const saveDriveConfig = async () => {
  isSavingDriveConfig.value = true;
  try {
    let payload;
    if (driveForm.value.file) {
      payload = new FormData();
      payload.append('credentials_file', driveForm.value.file);
      payload.append('folder_id', driveForm.value.folderId || '');
      payload.append('auth_type', 'service_account');
    } else {
      payload = {
        auth_type: 'service_account',
        folder_id: driveForm.value.folderId || '',
        credentials_json: driveForm.value.credentialsJson || ''
      };
    }

    const res = await updateGoogleDriveConfig(payload);
    if (res.data?.status) {
      toast.success(res.data.message || 'Google Drive configuration updated.');
      showDriveModal.value = false;
      await loadBackups();
    }
  } catch (err) {
    toast.error(formatErrorMessage(err.response?.data?.message || 'Failed to update Google Drive configuration.'));
  } finally {
    isSavingDriveConfig.value = false;
  }
};


// ---------------------------------------------------------
// Service Account Email Clipboard Copy
// ---------------------------------------------------------
const copyServiceAccountEmail = async () => {
  if (!detectedServiceAccountEmail.value) return;
  try {
    await navigator.clipboard.writeText(detectedServiceAccountEmail.value);
    hasCopiedEmail.value = true;
    toast.success('Service Account email copied to clipboard!');
    setTimeout(() => { hasCopiedEmail.value = false; }, 2500);
  } catch {
    toast.warning('Could not copy — please select and copy manually.');
  }
};

// ---------------------------------------------------------
// Formatting Utilities
// ---------------------------------------------------------

/**
 * Sanitize raw API/Google error strings so toasts never dump raw JSON.
 * If the message looks like a JSON blob, extract the human-readable part.
 */
const formatErrorMessage = (raw) => {
  if (!raw || typeof raw !== 'string') return raw || 'An unexpected error occurred.';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return trimmed;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed?.error?.message) return parsed.error.message;
    if (parsed?.message) return parsed.message;
  } catch { /* not valid JSON, fall through */ }
  return trimmed.length > 200 ? trimmed.substring(0, 200) + '…' : trimmed;
};

const formatBytes = (bytes, decimals = 2) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true
  });
};

/**
 * Filter out system boilerplate notes so custom admin labels take priority.
 */
const isBoilerplateNote = (note) => {
  if (!note || typeof note !== 'string') return true;
  const t = note.trim().toLowerCase();
  return (
    !t ||
    t === 'system backup snapshot' ||
    t === 'manual on-demand full snapshot' ||
    t.startsWith('full system snapshot:') ||
    t.startsWith('media backup archive:') ||
    t.startsWith('automated weekly') ||
    t.startsWith('automated monthly') ||
    t.startsWith('automated backup') ||
    t.startsWith('routine system backup')
  );
};

const hasCustomNote = (item) => {
  return !!(item?.notes && !isBoilerplateNote(item.notes));
};

/**
 * Generate a clean, human-readable snapshot title with user-friendly numbering.
 */
const getFriendlySnapshotName = (item, index = 0) => {
  if (!item) return 'System Snapshot';

  // 1. If an admin entered a custom label, display that as the prominent title
  if (hasCustomNote(item)) {
    return item.notes.trim();
  }

  // 2. Otherwise provide clean, category-aware descriptive naming with snapshot number
  const category = (item.backup_category || 'full').toLowerCase();
  const isScheduled = item.backup_type === 'scheduled';
  const numSuffix = typeof index === 'number' ? ` #${index + 1}` : '';

  if (category === 'media') {
    return isScheduled ? `Automated Media Backup${numSuffix}` : `Media Assets Backup${numSuffix}`;
  }
  if (category === 'database') {
    return isScheduled ? `Automated Database Snapshot${numSuffix}` : `Database Snapshot${numSuffix}`;
  }
  return isScheduled ? `Automated System Backup${numSuffix}` : `Full System Snapshot${numSuffix}`;
};

const getBackupIndex = (item) => {
  if (!item || !Array.isArray(backups.value)) return 0;
  const idx = backups.value.findIndex((b) => b.id === item.id);
  return idx >= 0 ? idx : 0;
};
</script>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in {
  animation: fadeIn 0.25s ease-out forwards;
}
</style>
