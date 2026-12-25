<template>
  <MainLayout>
    <template #header-title>
      <h2 class="text-sm sm:text-xl font-extrabold text-slate-900 tracking-tight truncate">
        Account Settings
      </h2>
    </template>

    <template #main-content>
      <div class="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
        <!-- Acting Unit Head Coverage Banner (when Director assumes a unit head dashboard) -->
        <div
          v-if="authStore.isActingHead"
          class="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white shadow-md border border-amber-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div class="flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-amber-400 text-amber-950 font-black flex items-center justify-center shrink-0 shadow-xs">
              {{ authStore.actingUnitCode || '★' }}
            </div>
            <div>
              <h4 class="text-sm font-black text-white">Acting Unit Head Mode Active</h4>
              <p class="text-xs text-amber-100 font-medium mt-0.5">
                Managing <strong>{{ unitCode || authStore.actingUnitCode }}</strong> as <strong>Director {{ authStore.fullName }}</strong>. Actions are recorded under your Director audit log.
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="handleRevertToDirector"
            :disabled="isReverting"
            class="px-4 py-2.5 bg-white hover:bg-amber-50 text-amber-950 text-xs font-black rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0 w-full sm:w-auto min-h-[44px]"
          >
            <svg v-if="!isReverting" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span v-else class="animate-spin h-3.5 w-3.5 border-2 border-amber-900 border-t-transparent rounded-full"></span>
            <span>{{ isReverting ? 'Returning...' : 'Return to Director Dashboard' }}</span>
          </button>
        </div>

        <!-- Identity Summary Card -->
        <div
          data-tour="settings-profile-card"
          class="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div class="flex items-center gap-4 min-w-0">
            <button
              type="button"
              data-tour="settings-avatar-upload"
              @click="triggerAvatarUpload"
              class="relative group cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-2xl"
              title="Click to change profile picture"
              aria-label="Change profile picture"
            >
              <input
                type="file"
                ref="avatarInputRef"
                accept="image/png,image/jpeg,image/webp"
                class="hidden"
                @change="handleAvatarFileChange"
              />
              <div class="w-16 h-16 rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center text-emerald-400 shadow-md border-2 border-emerald-500/30">
                <img v-if="avatarPreviewUrl" :src="avatarPreviewUrl" alt="Profile avatar" class="w-full h-full object-cover" />
                <span v-else class="text-2xl font-black">{{ (form.firstName || 'U').charAt(0).toUpperCase() }}</span>
              </div>
              <span class="absolute -bottom-1 -right-1 p-1.5 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-600 group-hover:text-emerald-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </span>
            </button>

            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h3
                  :data-tour="profileTourAttr"
                  class="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate"
                >
                  {{ displayName }}
                </h3>
                <span class="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border" :class="roleBadgeClass">
                  {{ roleLabel }}
                </span>
              </div>
              <p class="text-xs text-slate-500 font-medium truncate mt-0.5">
                {{ isPersonnel ? '@' + (form.email || 'username') : (form.email || 'No email set') }}
              </p>
              <p class="text-[11px] text-slate-400 font-medium mt-0.5">
                JPG, PNG, or WebP · Max 3 MB · Click photo to update
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black uppercase tracking-wider">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              {{ authStore.user?.status || 'Active' }}
            </span>
          </div>
        </div>

        <!-- Section Navigation Tabs -->
        <div
          class="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-2xs flex items-center gap-1 overflow-x-auto custom-scrollbar"
          role="tablist"
          aria-label="Account settings sections"
        >
          <button
            v-for="tab in visibleTabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            @click="switchTab(tab.id)"
            class="px-4 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap min-h-[44px] cursor-pointer shrink-0"
            :class="activeTab === tab.id
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
          >
            <svg v-if="tab.id === 'profile'" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <svg v-else-if="tab.id === 'security'" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <svg v-else-if="tab.id === 'preferences'" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <svg v-else-if="tab.id === 'signature'" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            <svg v-else class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            <span>{{ tab.label }}</span>
            <span
              v-if="tab.id === 'profile' && isDirtyProfile"
              class="w-2 h-2 rounded-full bg-amber-400"
              title="Unsaved profile changes"
            ></span>
          </button>
        </div>

        <!-- TAB 1: Profile & Identity -->
        <form
          v-show="activeTab === 'profile'"
          @submit.prevent="handleSaveProfile"
          class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm"
        >
          <div class="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h3 class="text-base font-black text-slate-900 tracking-tight">Profile &amp; Identity</h3>
              <p class="text-xs text-slate-500 font-medium mt-0.5">Update your display name and sign-in identifier.</p>
            </div>
            <span
              v-if="isDirtyProfile"
              class="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold"
            >
              Unsaved changes
            </span>
          </div>

          <div class="p-5 sm:p-8 space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-12 gap-5">
              <!-- First Name -->
              <div class="space-y-1.5 md:col-span-5">
                <label for="acct-first-name" class="block text-xs font-black text-slate-700 uppercase tracking-wider">First Name</label>
                <input
                  id="acct-first-name"
                  v-model="form.firstName"
                  type="text"
                  required
                  class="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                  placeholder="Enter first name"
                />
              </div>

              <!-- Last Name -->
              <div class="space-y-1.5 md:col-span-5">
                <label for="acct-last-name" class="block text-xs font-black text-slate-700 uppercase tracking-wider">Last Name</label>
                <input
                  id="acct-last-name"
                  v-model="form.lastName"
                  type="text"
                  required
                  class="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                  placeholder="Enter last name"
                />
              </div>

              <!-- Suffix -->
              <div class="space-y-1.5 md:col-span-2">
                <label for="acct-suffix" class="block text-xs font-black text-slate-700 uppercase tracking-wider truncate">Suffix</label>
                <select
                  id="acct-suffix"
                  v-model="form.nameExtensionSelection"
                  class="block w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none cursor-pointer min-h-[44px]"
                >
                  <option value="">None</option>
                  <option v-for="ext in STANDARD_NAME_EXTENSIONS" :key="ext" :value="ext">{{ ext }}</option>
                  <option value="OTHER">Other...</option>
                </select>
              </div>

              <!-- Custom Suffix -->
              <div v-if="form.nameExtensionSelection === 'OTHER'" class="space-y-1.5 md:col-span-12">
                <label for="acct-custom-ext" class="block text-xs font-black text-slate-700 uppercase tracking-wider">Specify Name Extension</label>
                <input
                  id="acct-custom-ext"
                  v-model="form.customExtension"
                  type="text"
                  maxlength="20"
                  placeholder="e.g. Jr., III, IV"
                  class="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                />
              </div>

              <!-- Email / Worker Username -->
              <div class="space-y-1.5 md:col-span-12">
                <label for="acct-identifier" class="block text-xs font-black text-slate-700 uppercase tracking-wider">
                  {{ isPersonnel ? 'Sign-In Username' : 'Email Address' }}
                </label>
                <input
                  id="acct-identifier"
                  v-model="form.email"
                  :type="isPersonnel ? 'text' : 'email'"
                  :autocomplete="isPersonnel ? 'username' : 'email'"
                  class="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                  :placeholder="isPersonnel ? 'e.g. juan_delacruz' : 'name@bsu.edu.ph'"
                />
                <p class="text-[11px] text-slate-500 font-medium">
                  {{ isPersonnel
                    ? 'Use 3–50 characters (letters, numbers, dots, hyphens, or underscores).'
                    : 'Changing your email address requires confirming your current password.' }}
                </p>
              </div>
            </div>

            <!-- Read-only Role & Affiliation Context Card -->
            <div v-if="isStudent" class="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-black text-purple-900 uppercase tracking-wider">
                  {{ (authStore.user?.student_type || '').toLowerCase().trim() === 'ssg' ? 'SSG Officer Position' : 'Student Organization Affiliation' }}
                </span>
                <span class="px-2 py-0.5 rounded bg-purple-200/70 text-purple-900 text-[10px] font-black uppercase">
                  {{ (authStore.user?.student_type || '').toLowerCase().trim() === 'ssg' ? 'SSG' : 'RSO' }}
                </span>
              </div>
              <p class="text-sm font-bold text-slate-900">{{ authStore.user?.organization_name || 'Accredited Student Representative' }}</p>
              <p v-if="authStore.user?.college" class="text-xs font-semibold text-purple-800">{{ authStore.user.college }}</p>
              <p class="text-[11px] text-slate-500 font-medium">Managed via identity verification. Contact GSO to update affiliation records.</p>
            </div>

            <div v-else-if="isEmployee" class="p-4 rounded-2xl bg-teal-50/60 border border-teal-200/80 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-black text-teal-900 uppercase tracking-wider">Faculty / Staff Classification</span>
                <span class="px-2 py-0.5 rounded bg-teal-200/70 text-teal-900 text-[10px] font-black uppercase">
                  {{ authStore.user?.employee_type || 'BSU Employee' }}
                </span>
              </div>
              <p v-if="authStore.user?.college" class="text-xs font-semibold text-teal-800">{{ authStore.user.college }}</p>
              <p class="text-[11px] text-slate-500 font-medium">Your account can request campus services and track tickets across university units.</p>
            </div>

            <div v-else-if="isUnitAdmin" class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <h4 class="text-xs font-black text-slate-900 uppercase tracking-wider">{{ unitFullName }}</h4>
              <p class="text-xs text-slate-600 font-medium">
                {{ isSsu ? 'Your admin scope covers incident tickets and security personnel dispatch within SSU.' : `Your admin scope covers tickets, scheduling, materials, and inventory within ${unitCode}.` }}
              </p>
            </div>

            <div v-else-if="isDirector" class="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-1">
              <h4 class="text-xs font-black text-emerald-950 uppercase tracking-wider">Executive Directorate Privileges</h4>
              <p class="text-xs text-emerald-800 font-medium">Oversees FGMU, LEAU, and SSU operations, reports, and material logs across campus.</p>
            </div>

            <div v-else-if="isSuperadmin" class="p-4 rounded-2xl bg-slate-900 text-slate-200 flex items-start justify-between gap-4 flex-wrap">
              <div class="space-y-1">
                <h4 class="text-xs font-black text-emerald-400 uppercase tracking-wider">Root System Administrator</h4>
                <p class="text-xs text-slate-300 font-medium">Handles user lifecycle, audit oversight, and disaster recovery. Platform email delivery lives in System Configuration.</p>
              </div>
              <router-link
                to="/superadmin/system-config"
                class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors shrink-0"
              >
                Open System Config →
              </router-link>
            </div>
          </div>

          <div class="px-5 sm:px-8 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              :data-tour="saveTourAttr"
              type="submit"
              :disabled="isSaving || !isDirtyProfile"
              class="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed min-h-[44px]"
            >
              <svg v-if="isSaving" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ isSaving ? 'Saving Profile...' : 'Save Profile' }}</span>
            </button>
          </div>
        </form>

        <!-- TAB 2: Security & Login -->
        <div v-show="activeTab === 'security'" class="space-y-6">
          <!-- Isolated Change Password Form -->
          <form
            @submit.prevent="handleChangePassword"
            class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm"
          >
            <div class="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50">
              <h3 class="text-base font-black text-slate-900 tracking-tight">Change Password</h3>
              <p class="text-xs text-slate-500 font-medium mt-0.5">Updating your password immediately signs out any previous sessions.</p>
            </div>

            <div class="p-5 sm:p-8 space-y-5">
              <!-- Hidden username field for password managers -->
              <input type="text" :value="form.email" autocomplete="username" class="hidden" readonly aria-hidden="true" tabindex="-1" />

              <div class="space-y-1.5">
                <label for="acct-old-pwd" class="block text-xs font-black text-slate-700 uppercase tracking-wider">Current Password</label>
                <div class="relative">
                  <input
                    id="acct-old-pwd"
                    v-model="form.oldPassword"
                    :type="showOldPassword ? 'text' : 'password'"
                    autocomplete="current-password"
                    placeholder="Enter your current password"
                    class="block w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                  />
                  <button
                    type="button"
                    @click="showOldPassword = !showOldPassword"
                    class="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                    :aria-label="showOldPassword ? 'Hide current password' : 'Show current password'"
                  >
                    <svg v-if="!showOldPassword" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    <svg v-else class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.05 10.05 0 013.111-5.184M9.9 4.314A10.198 10.198 0 0112 4c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l3.59 3.59m0 0A9.956 9.956 0 016.59 2.59M9 13a3 3 0 013-3m0 3a1.5 1.5 0 011.5 1.5" /></svg>
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="space-y-1.5" :data-tour="passwordTourAttr">
                  <label for="acct-new-pwd" class="block text-xs font-black text-slate-700 uppercase tracking-wider">New Password</label>
                  <div class="relative">
                    <input
                      id="acct-new-pwd"
                      v-model="form.password"
                      :type="showNewPassword ? 'text' : 'password'"
                      autocomplete="new-password"
                      placeholder="Create a strong password"
                      class="block w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                    />
                    <button
                      type="button"
                      @click="showNewPassword = !showNewPassword"
                      class="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                      :aria-label="showNewPassword ? 'Hide new password' : 'Show new password'"
                    >
                      <svg v-if="!showNewPassword" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      <svg v-else class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.05 10.05 0 013.111-5.184M9.9 4.314A10.198 10.198 0 0112 4c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l3.59 3.59m0 0A9.956 9.956 0 016.59 2.59M9 13a3 3 0 013-3m0 3a1.5 1.5 0 011.5 1.5" /></svg>
                    </button>
                  </div>
                </div>

                <div class="space-y-1.5">
                  <div class="flex items-center justify-between">
                    <label for="acct-confirm-pwd" class="block text-xs font-black text-slate-700 uppercase tracking-wider">Confirm Password</label>
                    <span v-if="form.password && form.confirmPassword" class="text-[11px] font-bold" :class="form.password === form.confirmPassword ? 'text-emerald-600' : 'text-rose-600'">
                      {{ form.password === form.confirmPassword ? 'Matches' : 'Mismatch' }}
                    </span>
                  </div>
                  <div class="relative">
                    <input
                      id="acct-confirm-pwd"
                      v-model="form.confirmPassword"
                      :type="showConfirmPassword ? 'text' : 'password'"
                      autocomplete="new-password"
                      placeholder="Re-type new password"
                      class="block w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors outline-none min-h-[44px]"
                    />
                    <button
                      type="button"
                      @click="showConfirmPassword = !showConfirmPassword"
                      class="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                      :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
                    >
                      <svg v-if="!showConfirmPassword" class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      <svg v-else class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.05 10.05 0 013.111-5.184M9.9 4.314A10.198 10.198 0 0112 4c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l3.59 3.59m0 0A9.956 9.956 0 016.59 2.59M9 13a3 3 0 013-3m0 3a1.5 1.5 0 011.5 1.5" /></svg>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Live Password Strength Meter & Policy Checklist -->
              <div v-if="form.password" class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-bold text-slate-700">Password Strength</span>
                  <span
                    class="font-black uppercase tracking-wider text-[11px]"
                    :class="passwordChecks.score === 4 ? 'text-emerald-700' : passwordChecks.score >= 2 ? 'text-amber-700' : 'text-rose-600'"
                  >
                    {{ passwordChecks.label }}
                  </span>
                </div>
                <div class="grid grid-cols-4 gap-1.5">
                  <div
                    v-for="i in 4"
                    :key="i"
                    class="h-1.5 rounded-full transition-colors"
                    :class="i <= passwordChecks.score
                      ? (passwordChecks.score === 4 ? 'bg-emerald-500' : passwordChecks.score >= 2 ? 'bg-amber-400' : 'bg-rose-500')
                      : 'bg-slate-200'"
                  ></div>
                </div>
                <ul class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] font-semibold">
                  <li :class="passwordChecks.minLength ? 'text-emerald-700' : 'text-slate-500'">
                    {{ passwordChecks.minLength ? '✓' : '○' }} 8–64 characters
                  </li>
                  <li :class="passwordChecks.hasUpper ? 'text-emerald-700' : 'text-slate-500'">
                    {{ passwordChecks.hasUpper ? '✓' : '○' }} One uppercase letter (A–Z)
                  </li>
                  <li :class="passwordChecks.hasLower ? 'text-emerald-700' : 'text-slate-500'">
                    {{ passwordChecks.hasLower ? '✓' : '○' }} One lowercase letter (a–z)
                  </li>
                  <li :class="passwordChecks.hasNumber ? 'text-emerald-700' : 'text-slate-500'">
                    {{ passwordChecks.hasNumber ? '✓' : '○' }} One number (0–9)
                  </li>
                </ul>
              </div>
            </div>

            <div class="px-5 sm:px-8 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
              <button
                type="submit"
                :disabled="isSavingPassword || (!form.oldPassword && !form.password)"
                class="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed min-h-[44px]"
              >
                <svg v-if="isSavingPassword" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{{ isSavingPassword ? 'Updating...' : 'Update Password' }}</span>
              </button>
            </div>
          </form>

          <!-- Two-Factor Authentication Card (Hidden for username-only personnel accounts) -->
          <div
            v-if="!isPersonnel"
            :data-tour="mfaTourAttr"
            class="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex items-start justify-between gap-4"
          >
            <div class="flex items-start gap-3.5 min-w-0">
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                :class="form.isMfaEnabled ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'"
              >
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div class="space-y-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 class="text-sm font-black text-slate-900">Two-Factor Authentication (Email OTP)</h4>
                  <span
                    class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border"
                    :class="form.isMfaEnabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'"
                  >
                    {{ form.isMfaEnabled ? 'Enabled' : 'Off' }}
                  </span>
                </div>
                <p class="text-xs text-slate-600 leading-relaxed">
                  Requires both your password and a 6-digit code sent to <strong>{{ form.email || 'your email' }}</strong> when signing in. Changes save immediately.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              :aria-checked="form.isMfaEnabled"
              :aria-label="form.isMfaEnabled ? 'Disable two-factor authentication' : 'Enable two-factor authentication'"
              :disabled="isInitiatingMfa"
              @click="handleToggleMfa"
              class="relative inline-flex items-center cursor-pointer shrink-0 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-full p-1"
            >
              <div
                class="w-11 h-6 rounded-full transition-colors relative"
                :class="form.isMfaEnabled ? 'bg-emerald-600' : 'bg-slate-300'"
              >
                <span
                  class="absolute top-[2px] left-[2px] bg-white rounded-full h-5 w-5 shadow-xs transition-transform flex items-center justify-center"
                  :class="form.isMfaEnabled ? 'translate-x-5' : 'translate-x-0'"
                >
                  <svg v-if="isInitiatingMfa" class="animate-spin h-3 w-3 text-emerald-600" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </span>
              </div>
            </button>
          </div>

          <!-- Active Session & Recent Sign-In Activity -->
          <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div class="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-black text-slate-900 tracking-tight">Active Session &amp; Recent Sign-Ins</h3>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Single-session enforcement automatically closes older logins when you sign in elsewhere.</p>
              </div>
              <button
                type="button"
                @click="loadSecuritySummary"
                :disabled="isLoadingSecurity"
                class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer disabled:opacity-50"
              >
                {{ isLoadingSecurity ? 'Loading...' : 'Refresh' }}
              </button>
            </div>

            <div class="p-5 sm:p-6 space-y-5">
              <div v-if="isLoadingSecurity && !securitySummary.session && securitySummary.recent_activity.length === 0" class="py-6 text-center text-xs font-semibold text-slate-400">
                Loading session details...
              </div>
              <template v-else>
                <div class="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex items-center justify-between gap-3 flex-wrap">
                  <div class="flex items-center gap-3">
                    <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                    <div>
                      <p class="text-xs font-black text-slate-900">
                        {{ securitySummary.session?.device_summary || 'Current Browser Session' }}
                      </p>
                      <p class="text-[11px] text-slate-600 font-mono">
                        IP: {{ securitySummary.session?.ip_address || 'Local' }}
                        <span v-if="securitySummary.session?.created_at" class="font-sans"> · Signed in {{ formatDateTime(securitySummary.session.created_at) }}</span>
                      </p>
                    </div>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase tracking-wider">
                    Only Active Session
                  </span>
                </div>

                <div v-if="securitySummary.recent_activity.length > 0" class="space-y-2">
                  <h4 class="text-[11px] font-black text-slate-500 uppercase tracking-wider">Last 5 Security Events</h4>
                  <ul class="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                    <li
                      v-for="ev in securitySummary.recent_activity"
                      :key="ev.id"
                      class="p-3.5 flex items-center justify-between gap-3 bg-white hover:bg-slate-50/70 text-xs"
                    >
                      <div class="min-w-0">
                        <p class="font-bold text-slate-900 truncate">{{ formatEventLabel(ev.event_type) }}</p>
                        <p class="text-[11px] text-slate-500 truncate">
                          {{ ev.device_summary || 'Unknown device' }}
                          <span v-if="ev.ip_address"> · <span class="font-mono">{{ ev.ip_address }}</span></span>
                        </p>
                      </div>
                      <span class="text-[11px] text-slate-400 font-medium whitespace-nowrap shrink-0">
                        {{ formatDateTime(ev.created_at) }}
                      </span>
                    </li>
                  </ul>
                </div>
                <p v-else class="text-xs text-slate-400 text-center py-2">No recent security events recorded yet.</p>
              </template>
            </div>
          </div>
        </div>

        <!-- TAB 3: Preferences & Alerts -->
        <div v-show="activeTab === 'preferences'" class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div class="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 class="text-base font-black text-slate-900 tracking-tight">Preferences &amp; Alerts</h3>
            <p class="text-xs text-slate-500 font-medium mt-0.5">All preferences on this tab save automatically when toggled.</p>
          </div>

          <div class="divide-y divide-slate-100">
            <!-- Email Notifications (Hidden for username-only personnel) -->
            <div
              v-if="!isPersonnel"
              :data-tour="emailTourAttr"
              class="p-5 sm:p-6 flex items-start justify-between gap-4"
            >
              <div class="space-y-1 min-w-0">
                <h4 class="text-sm font-black text-slate-900">Email Notifications</h4>
                <p class="text-xs text-slate-600 leading-relaxed">
                  <span v-if="isUnitAdmin && isSsu">Urgent incident report alerts and ticket updates sent to <strong>{{ form.email || 'your email' }}</strong>.</span>
                  <span v-else-if="isSuperadmin">Backup events, audit alerts, and security warnings sent to <strong>{{ form.email || 'your email' }}</strong>.</span>
                  <span v-else-if="isDirector">Delayed ticket escalations and executive system alerts sent to <strong>{{ form.email || 'your email' }}</strong>.</span>
                  <span v-else>Receive email updates when your service requests change status.</span>
                </p>
                <p v-if="!form.emailNotificationsEnabled" class="text-[11px] font-bold text-amber-700">
                  Email alerts are currently paused.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="form.emailNotificationsEnabled"
                aria-label="Toggle email notifications"
                :disabled="isUpdatingEmailNotif"
                @click="handleToggleEmailNotifications"
                class="relative inline-flex items-center cursor-pointer shrink-0 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-full p-1"
              >
                <div
                  class="w-11 h-6 rounded-full transition-colors relative"
                  :class="form.emailNotificationsEnabled ? 'bg-emerald-600' : 'bg-slate-300'"
                >
                  <span
                    class="absolute top-[2px] left-[2px] bg-white rounded-full h-5 w-5 shadow-xs transition-transform"
                    :class="form.emailNotificationsEnabled ? 'translate-x-5' : 'translate-x-0'"
                  ></span>
                </div>
              </button>
            </div>

            <!-- Sound Chimes -->
            <div class="p-5 sm:p-6 flex items-start justify-between gap-4">
              <div class="space-y-1">
                <h4 class="text-sm font-black text-slate-900">Notification Sound Chimes</h4>
                <p class="text-xs text-slate-600 leading-relaxed">Play a subtle audio chime when new notifications arrive in this browser.</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="soundActive"
                aria-label="Toggle notification sound chimes"
                @click="handleToggleSound"
                class="relative inline-flex items-center cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-full p-1"
              >
                <div
                  class="w-11 h-6 rounded-full transition-colors relative"
                  :class="soundActive ? 'bg-emerald-600' : 'bg-slate-300'"
                >
                  <span
                    class="absolute top-[2px] left-[2px] bg-white rounded-full h-5 w-5 shadow-xs transition-transform"
                    :class="soundActive ? 'translate-x-5' : 'translate-x-0'"
                  ></span>
                </div>
              </button>
            </div>

            <!-- Comfort View -->
            <div class="p-5 sm:p-6 flex items-start justify-between gap-4">
              <div class="space-y-1">
                <h4 class="text-sm font-black text-slate-900">Comfort View (Accessibility)</h4>
                <p class="text-xs text-slate-600 leading-relaxed">Enlarge text sizes and strengthen contrast for easier reading across the portal.</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="isComfortView"
                aria-label="Toggle Comfort View"
                @click="toggleComfortView"
                class="relative inline-flex items-center cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-full p-1"
              >
                <div
                  class="w-11 h-6 rounded-full transition-colors relative"
                  :class="isComfortView ? 'bg-emerald-600' : 'bg-slate-300'"
                >
                  <span
                    class="absolute top-[2px] left-[2px] bg-white rounded-full h-5 w-5 shadow-xs transition-transform"
                    :class="isComfortView ? 'translate-x-5' : 'translate-x-0'"
                  ></span>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- TAB 4: Digital Signature (FGMU/LEAU Admin & Director) -->
        <div
          v-if="showSignatureTab"
          v-show="activeTab === 'signature'"
          :data-tour="signatureTourAttr"
          class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm"
        >
          <div class="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h3 class="text-base font-black text-slate-900 tracking-tight">Official Digital Signature</h3>
              <p class="text-xs text-slate-500 font-medium mt-0.5">
                {{ isDirector
                  ? 'Applied automatically as GSO Director approval on work orders and records.'
                  : `Added automatically to ${unitCode} work orders and request slips.` }}
              </p>
            </div>
            <button
              type="button"
              @click="showSignatureModal = true"
              class="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-emerald-50 hover:border-emerald-500 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-colors cursor-pointer min-h-[40px]"
            >
              {{ currentSignatureUrl ? 'Change Signature' : 'Add Signature' }}
            </button>
          </div>

          <div class="p-5 sm:p-8">
            <div
              v-if="currentSignatureUrl"
              class="p-5 rounded-2xl bg-slate-50/80 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div class="flex items-center gap-4 w-full sm:w-auto">
                <div
                  class="w-40 h-20 rounded-xl border border-slate-300 bg-white flex items-center justify-center p-2 shadow-xs shrink-0 overflow-hidden"
                  :style="{ backgroundImage: 'radial-gradient(#cbd5e1 0.75px, transparent 0.75px)', backgroundSize: '12px 12px' }"
                >
                  <img :src="currentSignatureUrl" alt="Official Digital Signature" class="max-h-full max-w-full object-contain" />
                </div>
                <div class="space-y-1">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                    Signature Active
                  </span>
                  <p class="text-xs font-bold text-slate-800">
                    {{ isDirector ? 'GSO Director approval signee' : `Official signee for ${unitCode}` }}
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  @click="showSignatureModal = true"
                  class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer min-h-[40px]"
                >
                  Update
                </button>
                <button
                  type="button"
                  @click="openRemoveSignatureModal"
                  :disabled="isRemovingSignature"
                  class="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer min-h-[40px]"
                >
                  Remove
                </button>
              </div>
            </div>

            <div
              v-else
              @click="showSignatureModal = true"
              class="p-8 rounded-2xl border-2 border-dashed border-slate-300 hover:border-emerald-400 bg-slate-50/50 hover:bg-emerald-50/20 flex flex-col items-center text-center gap-2 transition-colors cursor-pointer"
            >
              <svg class="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              <h5 class="text-xs font-black text-slate-800 uppercase tracking-wider">No official signature registered</h5>
              <p class="text-xs text-slate-500 max-w-sm">Draw on screen or upload a transparent PNG image (.png) of your signature.</p>
            </div>
          </div>
        </div>

        <!-- TAB 5: Sub-Unit Head Coverage (Director Only) -->
        <div v-if="isDirector" v-show="activeTab === 'coverage'">
          <DirectorCoverageTab />
        </div>
      </div>

      <!-- Modals -->
      <SignatureManagerModal
        v-if="showSignatureTab"
        v-model:isOpen="showSignatureModal"
        @saved="onSignatureSaved"
      />

      <ConfirmModal
        :isOpen="isRemoveSignatureModalOpen"
        title="Remove Official Signature"
        message="Are you sure you want to remove your official digital signature? It will no longer appear on generated work orders until you register a new one."
        confirmText="Remove Signature"
        cancelText="Cancel"
        type="danger"
        :isLoading="isRemovingSignature"
        @confirm="confirmRemoveSignature"
        @cancel="isRemoveSignatureModalOpen = false"
      />

      <MfaSetupModal
        v-if="!isPersonnel"
        :isOpen="isMfaModalOpen"
        :maskedEmail="mfaMaskedEmail"
        :tempToken="mfaSetupToken"
        :expiresIn="mfaExpiresIn"
        @close="isMfaModalOpen = false"
        @verified="handleMfaVerified"
        @token-updated="mfaSetupToken = $event"
      />

      <ConfirmModal
        v-if="!isPersonnel"
        :isOpen="isDisableMfaModalOpen"
        title="Disable Two-Factor Authentication"
        message="Enter your current password to turn off Two-Factor Authentication. Your account will only be protected by your password when logging in."
        confirmText="Disable 2FA"
        cancelText="Keep Enabled"
        type="warning"
        :isLoading="isDisablingMfa"
        @confirm="handleConfirmDisableMfa"
        @cancel="isDisableMfaModalOpen = false; disableMfaPassword = ''"
      >
        <div class="mt-3 text-left">
          <label class="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">Current Password</label>
          <input
            v-model="disableMfaPassword"
            type="password"
            autocomplete="current-password"
            placeholder="Enter your current password"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white"
          />
        </div>
      </ConfirmModal>
    </template>
  </MainLayout>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { toast } from 'vue3-toastify';
import { useAuthStore } from '@/stores/auth';
import MainLayout from '@/layouts/DashboardPageShell.vue';
import SignatureManagerModal from '@/components/common/SignatureManagerModal.vue';
import MfaSetupModal from '@/components/common/MfaSetupModal.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';
import DirectorCoverageTab from '@/components/account/DirectorCoverageTab.vue';
import { useAccessibility } from '@/composables/useAccessibility';
import { isSoundEnabled, toggleSoundEnabled } from '@/utils/sound';
import { STANDARD_NAME_EXTENSIONS, useAccountSettings } from '@/composables/useAccountSettings';

const props = defineProps({
  mode: {
    type: String,
    default: 'auto', // 'auto' | 'superadmin' | 'director' | 'admin' | 'user'
  },
});

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { isComfortView, toggleComfortView } = useAccessibility();

const soundActive = ref(isSoundEnabled());
const handleToggleSound = () => {
  soundActive.value = toggleSoundEnabled();
  toast.success(soundActive.value ? 'Notification chimes enabled.' : 'Notification chimes muted.');
};

const isReverting = ref(false);
const handleRevertToDirector = async () => {
  if (isReverting.value) return;
  isReverting.value = true;
  try {
    const res = await authStore.revertToDirector();
    if (res.success) {
      toast.success(res.message);
      router.push(res.redirectUrl || '/director/dashboard');
    } else {
      toast.error(res.message || 'Failed to return to Director dashboard.');
    }
  } catch {
    toast.error('An error occurred while returning to Director dashboard.');
  } finally {
    isReverting.value = false;
  }
};

const effectiveRole = computed(() => (authStore.user?.role || authStore.role || '').toLowerCase());
const isSuperadmin = computed(() => props.mode === 'superadmin' || (props.mode === 'auto' && effectiveRole.value === 'superadmin'));
const isDirector = computed(() => props.mode === 'director' || (props.mode === 'auto' && effectiveRole.value === 'director'));
const isUnitAdmin = computed(() => props.mode === 'admin' || (props.mode === 'auto' && ['admin', 'staff'].includes(effectiveRole.value)));
const isStudent = computed(() => effectiveRole.value === 'student');
const isEmployee = computed(() => effectiveRole.value === 'employee');

const unitCode = computed(() => {
  const path = route.path.toLowerCase();
  if (path.includes('/leau')) return 'LEAU';
  if (path.includes('/ssu')) return 'SSU';
  if (path.includes('/fgmu')) return 'FGMU';
  const unitId = Number(authStore.unitId ?? authStore.user?.unit_id ?? 0);
  if (unitId === 2) return 'LEAU';
  if (unitId === 3) return 'SSU';
  if (unitId === 1) return 'FGMU';
  return '';
});

const isSsu = computed(() => unitCode.value === 'SSU');
const unitFullName = computed(() => {
  if (unitCode.value === 'LEAU') return 'Landscaping & Environmental Aesthetics Unit (LEAU)';
  if (unitCode.value === 'SSU') return 'Security Services Unit (SSU)';
  return 'Facilities & Grounds Maintenance Unit (FGMU)';
});

const showSignatureTab = computed(() => (isDirector.value || (isUnitAdmin.value && !isSsu.value)));

const {
  isPersonnel,
  form,
  isDirtyProfile,
  isSaving,
  isSavingPassword,
  isUpdatingEmailNotif,
  showOldPassword,
  showNewPassword,
  showConfirmPassword,
  passwordChecks,
  avatarInputRef,
  avatarPreviewUrl,
  triggerAvatarUpload,
  handleAvatarFileChange,
  isMfaModalOpen,
  isDisableMfaModalOpen,
  disableMfaPassword,
  mfaSetupToken,
  mfaMaskedEmail,
  mfaExpiresIn,
  isInitiatingMfa,
  isDisablingMfa,
  handleToggleEmailNotifications,
  handleToggleMfa,
  handleMfaVerified,
  handleConfirmDisableMfa,
  isSignatureModalOpen: showSignatureModal,
  isRemoveSignatureModalOpen,
  isRemovingSignature,
  currentSignatureUrl,
  onSignatureSaved,
  openRemoveSignatureModal,
  confirmRemoveSignature,
  securitySummary,
  isLoadingSecurity,
  loadSecuritySummary,
  handleSaveProfile,
  handleChangePassword,
} = useAccountSettings(authStore, {
  withSignature: true,
  getSuccessMessage: () => {
    if (isSuperadmin.value) return 'System Admin profile updated successfully!';
    if (isDirector.value) return 'Director profile updated successfully!';
    if (isUnitAdmin.value) return `${unitCode.value || 'Unit'} Admin profile updated successfully!`;
    if (isPersonnel.value) return 'Personnel account updated successfully!';
    return 'Profile updated successfully!';
  },
});

const displayName = computed(() => {
  const ext = form.value.nameExtensionSelection === 'OTHER'
    ? form.value.customExtension
    : form.value.nameExtensionSelection;
  return [form.value.firstName, form.value.lastName, ext].filter(Boolean).join(' ').trim() || authStore.fullName || 'Account';
});

const roleLabel = computed(() => {
  if (isSuperadmin.value) return 'Root System Admin';
  if (isDirector.value) return 'GSO Director';
  if (isUnitAdmin.value) return `${unitCode.value || 'Unit'} Admin`;
  if (isPersonnel.value) return 'Field Personnel';
  if (isStudent.value) return 'Student';
  if (isEmployee.value) return 'Employee';
  return authStore.capitalizedRole || 'Member';
});

const roleBadgeClass = computed(() => {
  if (isSuperadmin.value) return 'bg-slate-900 text-emerald-400 border-slate-800';
  if (isDirector.value) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  if (isUnitAdmin.value) return 'bg-blue-50 text-blue-700 border-blue-200';
  if (isPersonnel.value) return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-purple-50 text-purple-700 border-purple-200';
});

const visibleTabs = computed(() => {
  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'security', label: 'Security' },
    { id: 'preferences', label: 'Preferences' },
  ];
  if (showSignatureTab.value) tabs.push({ id: 'signature', label: 'Digital Signature' });
  if (isDirector.value) tabs.push({ id: 'coverage', label: 'Sub-Unit Coverage' });
  return tabs;
});

const activeTab = ref('profile');

const switchTab = (tabId) => {
  activeTab.value = tabId;
  if (tabId === 'security' && !isLoadingSecurity.value && !securitySummary.value.session && securitySummary.value.recent_activity.length === 0) {
    loadSecuritySummary();
  }
};

watch(() => route.query.tab, (t) => {
  if (t && visibleTabs.value.some((vt) => vt.id === t)) {
    switchTab(String(t));
  }
}, { immediate: true });

// Preserve existing onboarding tour selectors
const profileTourAttr = computed(() =>
  isSuperadmin.value ? 'superadmin-settings-profile' : isDirector.value ? 'director-settings-profile' : isUnitAdmin.value ? 'admin-settings-profile' : 'settings-profile-card'
);
const saveTourAttr = computed(() =>
  isSuperadmin.value ? 'superadmin-settings-btn-save' : isDirector.value ? 'director-settings-btn-save' : isUnitAdmin.value ? 'admin-settings-btn-save' : 'settings-btn-save'
);
const passwordTourAttr = computed(() =>
  isDirector.value ? 'director-settings-password' : isUnitAdmin.value ? 'admin-settings-password' : 'settings-password-inputs'
);
const mfaTourAttr = computed(() =>
  isDirector.value ? 'director-settings-2fa' : isUnitAdmin.value ? 'admin-settings-mfa' : 'settings-mfa-toggle'
);
const emailTourAttr = computed(() =>
  isDirector.value ? 'director-settings-email' : isUnitAdmin.value ? 'admin-settings-email' : 'settings-email-toggle'
);
const signatureTourAttr = computed(() =>
  isDirector.value ? 'director-settings-signature' : 'admin-settings-signature'
);

const formatEventLabel = (eventType) => {
  const map = {
    AUTH_LOGIN_SUCCESS: 'Signed in',
    AUTH_LOGIN_FAILED: 'Failed sign-in attempt',
    ACCOUNT_PASSWORD_CHANGED: 'Password changed',
    AUTH_2FA_ENABLED: 'Two-factor authentication enabled',
    AUTH_2FA_DISABLED: 'Two-factor authentication disabled',
    ACCOUNT_PROFILE_UPDATED: 'Profile updated',
  };
  return map[eventType] || String(eventType || 'Security event').replace(/_/g, ' ');
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(String(dateStr).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};
</script>
