<template>
      <!-- Edit User Modal -->
      <div 
        v-if="isEditModalOpen" 
        class="fixed inset-0 z-[150] bg-slate-950/75 flex items-center justify-center p-4 pointer-events-auto overflow-y-auto"
        @click.self="$emit('close')"
      >
        <div 
          class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-slate-200 animate-scale-up max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar pointer-events-auto my-auto"
          @click.stop
        >
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 class="text-lg font-black text-slate-900 tracking-tight">Edit Account Privileges</h3>
              <p class="text-xs text-slate-500 font-medium">{{ editForm.email }}</p>
            </div>
            <button 
              type="button"
              @click="$emit('close')" 
              class="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="submitEditUser" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">First Name</label>
                <input v-model="editForm.first_name" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors" />
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Last Name</label>
                <input v-model="editForm.last_name" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Role</label>
                <select v-model="editForm.role" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors cursor-pointer">
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                  <option value="worker">Personnel (Field Worker)</option>
                  <option value="director">Director</option>
                  <option value="superadmin">System Admin</option>
                </select>
              </div>

              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Sub-Unit *</label>
                <select v-model="editForm.unit_id" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors cursor-pointer" :disabled="['student', 'employee', 'superadmin', 'director'].includes(editForm.role)">
                  <option v-if="!['admin', 'staff', 'worker'].includes(editForm.role)" :value="null">None (Global / Cross-Campus)</option>
                  <option :value="1">Facilities & Grounds (FGMU)</option>
                  <option :value="2">Landscaping & Aesthetics (LEAU)</option>
                  <option :value="3">Security Services (SSU)</option>
                </select>
              </div>
            </div>

            <div v-if="editForm.role === 'worker'">
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Username</label>
              <input 
                v-model="editForm.email" 
                type="text" 
                placeholder="e.g. juandelacruz" 
                @input="editForm.email = editForm.email.toLowerCase().replace(/[^a-zA-Z0-9._-]/g, '')"
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors" 
              />
              <p class="text-[10px] text-slate-400 font-medium mt-1">Field personnel authenticate using their assigned username.</p>
            </div>
            <div v-else>
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Email Address</label>
              <input 
                v-model="editForm.email" 
                type="email" 
                placeholder="name@bsu.edu.ph" 
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors" 
              />
              <p class="text-[10px] text-slate-400 font-medium mt-1">Used for sign-in, password recovery, and system alerts.</p>
            </div>

            <div v-if="editForm.role === 'worker'">
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Trade / Specialty *</label>
              <select 
                v-model="editForm.specialty" 
                required 
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-purple-500 focus:bg-white transition-colors cursor-pointer"
              >
                <option value="" disabled>Select Pre-Defined Specialty</option>
                <option 
                  v-for="spec in getSpecialtiesForUnit(editForm.unit_id)" 
                  :key="spec" 
                  :value="spec"
                >
                  {{ spec }}
                </option>
                <option 
                  v-if="editForm.specialty && !getSpecialtiesForUnit(editForm.unit_id).includes(editForm.specialty)" 
                  :value="editForm.specialty"
                >
                  {{ editForm.specialty }} (Current)
                </option>
              </select>
              <p class="text-[10px] text-slate-400 font-medium mt-1">
                Pre-defined specialty categories for {{ getUnitName(editForm.unit_id) }}.
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Reset Password</label>
                <div class="relative">
                  <input
                    v-model="editForm.password"
                    :type="showEditPassword ? 'text' : 'password'"
                    minlength="8"
                    class="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors"
                    placeholder="Leave empty to keep"
                    autocomplete="new-password"
                  />
                  <button
                    type="button"
                    @click="$emit('update:showEditPassword', !showEditPassword)"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-purple-600 transition-colors cursor-pointer"
                    aria-label="Toggle reset password visibility"
                  >
                    <svg v-if="!showEditPassword" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.05 10.05 0 013.111-5.184M9.9 4.314A10.198 10.198 0 0112 4c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l3.59 3.59m0 0A9.956 9.956 0 016.59 2.59M9 13a3 3 0 013-3m0 3a1.5 1.5 0 011.5 1.5" />
                    </svg>
                  </button>
                </div>
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Confirm Reset Password</label>
                <div class="relative">
                  <input
                    v-model="editForm.confirm_password"
                    :type="showEditConfirmPassword ? 'text' : 'password'"
                    minlength="8"
                    class="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors"
                    :disabled="!editForm.password"
                    placeholder="Confirm new password"
                    autocomplete="new-password"
                  />
                  <button
                    v-if="editForm.password"
                    type="button"
                    @click="$emit('update:showEditConfirmPassword', !showEditConfirmPassword)"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-purple-600 transition-colors cursor-pointer"
                    aria-label="Toggle confirm reset password visibility"
                  >
                    <svg v-if="!showEditConfirmPassword" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.05 10.05 0 013.111-5.184M9.9 4.314A10.198 10.198 0 0112 4c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l3.59 3.59m0 0A9.956 9.956 0 016.59 2.59M9 13a3 3 0 013-3m0 3a1.5 1.5 0 011.5 1.5" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div v-if="modalError" class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold leading-relaxed animate-fade-in">
              {{ modalError }}
            </div>

            <div class="flex items-center justify-end gap-3 pt-3">
              <button type="button" @click="$emit('close')" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs hover:bg-slate-200 transition-colors">Cancel</button>
              <button type="submit" :disabled="isSubmitting" class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-2">
                <span v-if="isSubmitting" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>{{ isSubmitting ? 'Saving...' : 'Save Changes' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

</template>

<script setup>
defineProps({
  isEditModalOpen: Boolean,
  isSubmitting: Boolean,
  modalError: { type: String, default: '' },
  showEditPassword: Boolean,
  showEditConfirmPassword: Boolean,
  getSpecialtiesForUnit: { type: Function, required: true },
  getUnitName: { type: Function, required: true },
  submitEditUser: { type: Function, required: true },
});

const editForm = defineModel('editForm', { type: Object, required: true });

defineEmits(['close', 'update:showEditPassword', 'update:showEditConfirmPassword']);
</script>
