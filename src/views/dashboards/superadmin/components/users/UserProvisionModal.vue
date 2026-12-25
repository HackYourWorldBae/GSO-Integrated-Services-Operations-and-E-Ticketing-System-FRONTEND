<template>
        <!-- Provision User Modal -->
        <div 
          v-if="isCreateModalOpen" 
          class="fixed inset-0 z-[150] bg-slate-950/75 flex items-center justify-center p-4 pointer-events-auto overflow-y-auto"
          @click.self="$emit('close')"
        >
        <div 
          class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-slate-200 animate-scale-up max-h-[calc(100dvh-2rem)] sm:max-h-[88vh] overflow-y-auto custom-scrollbar pointer-events-auto my-auto"
          @click.stop
        >
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 class="text-lg font-black text-slate-900 tracking-tight">Provision New Account</h3>
              <p class="text-xs text-slate-500 font-medium">Provision an internal GSO account — admins and staff only. Students and employees sign up on their own.</p>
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

          <form @submit.prevent="submitCreateUser" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">First Name *</label>
                <input 
                  v-model="createForm.first_name" 
                  type="text" 
                  maxlength="50"
                  required 
                  @input="createForm.first_name = createForm.first_name.replace(/[^a-zA-ZÀ-ÿ\s\-'.]/g, '')"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors" 
                  placeholder="e.g. John" 
                />
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Last Name *</label>
                <input 
                  v-model="createForm.last_name" 
                  type="text" 
                  maxlength="50"
                  required 
                  @input="createForm.last_name = createForm.last_name.replace(/[^a-zA-ZÀ-ÿ\s\-'.]/g, '')"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors" 
                  placeholder="e.g. Doe" 
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">System Role *</label>
                <select v-model="createForm.role" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors cursor-pointer">
                  <option value="admin">Admin (Unit Governance)</option>
                  <option value="staff">Staff (Sub-Unit Personnel)</option>
                  <option value="worker">Personnel (Field Worker)</option>
                  <option value="director">Director (Executive)</option>
                  <option value="superadmin">System Admin (Master)</option>
                </select>
              </div>

              <div>
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Assigned Sub-Unit *</label>
                <select v-model="createForm.unit_id" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors cursor-pointer" :disabled="['superadmin', 'director'].includes(createForm.role)">
                  <option v-if="!['admin', 'staff', 'worker'].includes(createForm.role)" :value="null">None (Global / Cross-Campus)</option>
                  <option :value="1">Facilities & Grounds (FGMU)</option>
                  <option :value="2">Landscaping & Aesthetics (LEAU)</option>
                  <option :value="3">Security Services (SSU)</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                {{ createForm.role === 'worker' ? 'Username *' : 'Email Address *' }}
              </label>
              <input 
                v-model="createForm.email" 
                :type="createForm.role === 'worker' ? 'text' : 'email'" 
                required 
                :placeholder="createForm.role === 'worker' ? 'e.g. juandelacruz' : 'name@bsu.edu.ph'"
                :autocomplete="createForm.role === 'worker' ? 'username' : 'email'"
                @input="createForm.role === 'worker' ? (createForm.email = createForm.email.toLowerCase().replace(/[^a-zA-Z0-9._-]/g, '')) : null"
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors" 
              />
              <p v-if="createForm.role === 'worker'" class="text-[10px] text-slate-400 font-medium mt-1">
                Field personnel authenticate using their assigned username.
              </p>
            </div>

            <div v-if="createForm.role === 'worker'">
              <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Trade / Specialty *</label>
              <select 
                v-model="createForm.specialty" 
                required 
                class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-purple-500 focus:bg-white transition-colors cursor-pointer"
              >
                <option value="" disabled>Select Pre-Defined Specialty</option>
                <option 
                  v-for="spec in getSpecialtiesForUnit(createForm.unit_id)" 
                  :key="spec" 
                  :value="spec"
                >
                  {{ spec }}
                </option>
              </select>
              <p class="text-[10px] text-slate-400 font-medium mt-1">
                Pre-defined specialty categories for {{ getUnitName(createForm.unit_id) }}.
              </p>
            </div>

            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Temporary Credentials</span>
                <button
                  type="button"
                  @click="generateStrongPassword"
                  class="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Generate &amp; Copy Password
                </button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Temporary Password *</label>
                  <div class="relative">
                    <input
                      v-model="createForm.password"
                      :type="showCreatePassword ? 'text' : 'password'"
                      required
                      minlength="8"
                      class="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors"
                      placeholder="Minimum 8 chars"
                      autocomplete="new-password"
                    />
                    <button
                      type="button"
                      @click="$emit('update:showCreatePassword', !showCreatePassword)"
                      class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-purple-600 transition-colors cursor-pointer"
                      aria-label="Toggle temporary password visibility"
                    >
                      <svg v-if="!showCreatePassword" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
                  <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Confirm Password *</label>
                  <div class="relative">
                    <input
                      v-model="createForm.confirm_password"
                      :type="showCreateConfirmPassword ? 'text' : 'password'"
                      required
                      minlength="8"
                      class="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-purple-500 focus:bg-white transition-colors"
                      placeholder="Re-type password"
                      autocomplete="new-password"
                    />
                    <button
                      type="button"
                      @click="$emit('update:showCreateConfirmPassword', !showCreateConfirmPassword)"
                      class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-purple-600 transition-colors cursor-pointer"
                      aria-label="Toggle confirm password visibility"
                    >
                      <svg v-if="!showCreateConfirmPassword" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
              <ul v-if="createForm.password" class="grid grid-cols-2 gap-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[10px] font-bold">
                <li :class="pwdChecks.minLength ? 'text-emerald-700' : 'text-slate-400'">{{ pwdChecks.minLength ? '✓' : '○' }} 8+ characters</li>
                <li :class="pwdChecks.hasUpper ? 'text-emerald-700' : 'text-slate-400'">{{ pwdChecks.hasUpper ? '✓' : '○' }} Uppercase (A–Z)</li>
                <li :class="pwdChecks.hasLower ? 'text-emerald-700' : 'text-slate-400'">{{ pwdChecks.hasLower ? '✓' : '○' }} Lowercase (a–z)</li>
                <li :class="pwdChecks.hasNumber ? 'text-emerald-700' : 'text-slate-400'">{{ pwdChecks.hasNumber ? '✓' : '○' }} Number (0–9)</li>
              </ul>
            </div>

            <div v-if="modalError" class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold leading-relaxed animate-fade-in">
              {{ modalError }}
            </div>

            <div class="flex items-center justify-end gap-3 pt-3">
              <button type="button" @click="$emit('close')" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs hover:bg-slate-200 transition-colors">Cancel</button>
              <button type="submit" :disabled="isSubmitting" class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-2">
                <span v-if="isSubmitting" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>{{ isSubmitting ? 'Provisioning...' : 'Confirm & Create' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

</template>

<script setup>
import { computed } from 'vue';
import { toast } from 'vue3-toastify';

defineProps({
  isCreateModalOpen: Boolean,
  isSubmitting: Boolean,
  modalError: { type: String, default: '' },
  showCreatePassword: Boolean,
  showCreateConfirmPassword: Boolean,
  getSpecialtiesForUnit: { type: Function, required: true },
  getUnitName: { type: Function, required: true },
  submitCreateUser: { type: Function, required: true },
});

const createForm = defineModel('createForm', { type: Object, required: true });

const emit = defineEmits(['close', 'update:showCreatePassword', 'update:showCreateConfirmPassword']);

const pwdChecks = computed(() => {
  const pwd = createForm.value.password || '';
  return {
    minLength: pwd.length >= 8 && pwd.length <= 64,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
  };
});

const generateStrongPassword = async () => {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*';
  const all = upper + lower + digits + symbols;
  const pick = (chars) => chars[Math.floor(Math.random() * chars.length)];
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < 12) chars.push(pick(all));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  const generated = chars.join('');
  createForm.value.password = generated;
  createForm.value.confirm_password = generated;
  emit('update:showCreatePassword', true);
  emit('update:showCreateConfirmPassword', true);
  try {
    await navigator.clipboard.writeText(generated);
    toast.success('Strong password generated and copied to clipboard.');
  } catch {
    toast.info('Strong password generated. Copy it before saving.');
  }
};
</script>
