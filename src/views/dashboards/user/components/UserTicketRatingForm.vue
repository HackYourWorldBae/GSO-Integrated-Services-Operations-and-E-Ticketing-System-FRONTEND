<template>
  <div class="border-t border-emerald-200/80 p-5 sm:p-6 bg-emerald-50/40 rounded-b-2xl space-y-5">
    <div class="flex items-start gap-3 pb-4 border-b border-emerald-200/60">
      <div class="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shrink-0 mt-0.5">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      </div>
      <div>
        <h4 class="font-bold text-slate-900 text-base sm:text-lg tracking-tight">Rate This Service</h4>
        <p class="text-[13px] text-slate-600 mt-0.5">Quick feedback for #{{ ticket.ticketId || ticket.id }} — takes less than a minute.</p>
      </div>
    </div>

    <div class="space-y-4">
      <!-- 1. How was it completed? -->
      <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <label class="text-sm font-bold text-slate-900">
            1. How was it completed? <span class="text-rose-500">*</span>
          </label>
          <span class="text-xs font-medium text-slate-500">Required</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label
            v-for="option in completionOptions"
            :key="option.value"
            :class="[
              'flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer transition-all duration-150 select-none group focus-within:ring-2 focus-within:ring-emerald-500 focus-within:ring-offset-1 min-h-[48px]',
              satisfactionForm.completionStatus === option.value
                ? option.activeClass
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            ]"
          >
            <input type="radio" v-model="satisfactionForm.completionStatus" :value="option.value" class="sr-only" />
            <div
              class="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
              :class="satisfactionForm.completionStatus === option.value ? option.indicatorClass : 'border-slate-300 bg-white group-hover:border-slate-400'"
            >
              <div v-if="satisfactionForm.completionStatus === option.value" class="w-2 h-2 rounded-full bg-white"></div>
            </div>
            <span class="text-sm font-semibold leading-snug min-w-0 break-words">{{ option.label }}</span>
          </label>
        </div>
      </div>

      <!-- 2. Rate the service -->
      <div
        v-if="satisfactionForm.completionStatus === 'early' || satisfactionForm.completionStatus === 'on-time' || satisfactionForm.completionStatus === 'beyond-time'"
        class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-4 animate-fade-in"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <label class="text-sm font-bold text-slate-900">
              2. Rate the service <span class="text-rose-500">*</span>
            </label>
            <p class="text-xs text-slate-500 mt-0.5">Tap 1 to 5 for each item</p>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap text-xs font-medium text-slate-600">
            <span class="text-rose-600">1 Poor</span>
            <span class="text-slate-300">·</span>
            <span class="text-amber-600">2 Fair</span>
            <span class="text-slate-300">·</span>
            <span class="text-blue-600">3 OK</span>
            <span class="text-slate-300">·</span>
            <span class="text-emerald-600">4 Good</span>
            <span class="text-slate-300">·</span>
            <span class="text-emerald-700 font-semibold">5 Great</span>
          </div>
        </div>

        <div class="space-y-3.5">
          <div
            v-for="(label, key) in ratingCriteria"
            :key="key"
            class="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-2.5"
          >
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <div>
                <h5 class="text-sm font-bold text-slate-900">{{ label }}</h5>
                <p class="text-xs text-slate-500 mt-0.5">{{ getCriteriaDesc(key) }}</p>
              </div>

              <span
                v-if="satisfactionForm.ratings[key]"
                class="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 border border-amber-200 text-amber-900 rounded-lg text-xs font-semibold self-start sm:self-auto"
              >
                <span class="text-amber-600">★</span>
                {{ satisfactionForm.ratings[key] }}/5 · {{ getRatingLabel(satisfactionForm.ratings[key]) }}
              </span>
              <span v-else class="text-xs text-slate-500 self-start sm:self-auto">
                Not rated yet
              </span>
            </div>

            <div class="grid grid-cols-5 gap-1.5 sm:gap-2.5">
              <button
                v-for="star in 5"
                :key="star"
                type="button"
                @click="satisfactionForm.ratings[key] = star"
                :title="`${star} - ${getRatingLabel(star)}`"
                :class="[
                  'min-h-[54px] sm:min-h-[60px] p-1 sm:p-2 rounded-xl flex flex-col items-center justify-center transition-all duration-150 cursor-pointer select-none group border',
                  satisfactionForm.ratings[key] === star
                    ? 'bg-amber-500 text-white font-bold border-amber-500 shadow-sm ring-2 ring-amber-400/60 ring-offset-1'
                    : 'bg-white hover:bg-amber-50 text-slate-800 hover:text-amber-900 font-semibold border-slate-200 hover:border-amber-300 active:scale-95'
                ]"
              >
                <div class="flex items-center gap-0.5">
                  <span class="text-base sm:text-xl font-bold leading-none">{{ star }}</span>
                  <span class="text-xs sm:text-sm leading-none" :class="satisfactionForm.ratings[key] === star ? 'text-white' : 'text-amber-400 group-hover:text-amber-500'">★</span>
                </div>
                <span
                  class="hidden sm:block text-[10px] font-medium mt-1 leading-none text-center truncate max-w-full px-0.5"
                  :class="satisfactionForm.ratings[key] === star ? 'text-amber-50' : 'text-slate-500 group-hover:text-amber-800'"
                >
                  {{ getRatingLabel(star, true) }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Late Reasons -->
      <div v-if="satisfactionForm.completionStatus === 'beyond-time'" class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-2.5 animate-fade-in">
        <label class="block text-sm font-bold text-slate-900">Why was it late?</label>
        <div class="space-y-2">
          <CheckboxItem v-model="satisfactionForm.beyondTimeReasons.personnelAbsent" label="Staff absent or on leave" />
          <CheckboxItem v-model="satisfactionForm.beyondTimeReasons.extendedBreak" label="Long break period" />
          <CheckboxItem v-model="satisfactionForm.beyondTimeReasons.additionalWork" label="Extra work was requested" />
        </div>
      </div>

      <!-- Not Completed Reasons -->
      <div v-if="satisfactionForm.completionStatus === 'not-completed'" class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-2.5 animate-fade-in">
        <label class="block text-sm font-bold text-slate-900">Why wasn't it completed?</label>
        <div class="space-y-2">
          <CheckboxItem v-model="satisfactionForm.notCompletedReasons.lackWorkingDays" label="Not enough working days" />
          <CheckboxItem v-model="satisfactionForm.notCompletedReasons.lackMaterials" label="Missing materials or tools" />
          <CheckboxItem v-model="satisfactionForm.notCompletedReasons.lackSkills" label="Needed different skills" />
        </div>
      </div>

      <!-- Comments or feedback -->
      <div v-if="satisfactionForm.completionStatus" class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-2 animate-fade-in">
        <label class="block text-sm font-bold text-slate-900">
          Comments or feedback <span class="text-rose-500">*</span>
        </label>
        <textarea
          v-model="satisfactionForm.remarks"
          rows="3"
          required
          class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white outline-none text-sm text-slate-800 transition-all resize-none placeholder:text-slate-400"
          placeholder="Tell us how the service went (required)..."
        ></textarea>
        <p v-if="!satisfactionForm.remarks || !satisfactionForm.remarks.trim()" class="text-xs text-rose-600 font-medium">
          Please write a short comment before submitting.
        </p>
      </div>

      <!-- Submit Action Button -->
      <button
        type="button"
        @click="closeTicket(ticket)"
        :disabled="!isFormValid || isSubmittingFeedback"
        :class="[
          'w-full min-h-[48px] py-3.5 px-6 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all duration-150 select-none cursor-pointer',
          isFormValid && !isSubmittingFeedback
            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm active:scale-[0.99]'
            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
        ]"
      >
        <svg v-if="isSubmittingFeedback" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
        </svg>
        <span>{{ isSubmittingFeedback ? 'Submitting...' : 'Submit Rating & Close' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { CheckboxItem } from './UserTicketFormPrimitives';

defineProps({
  ticket: { type: Object, required: true },
  completionOptions: { type: Array, required: true },
  ratingCriteria: { type: Object, required: true },
  isFormValid: Boolean,
  isSubmittingFeedback: Boolean,
  closeTicket: { type: Function, required: true },
  getCriteriaDesc: { type: Function, required: true },
  getRatingLabel: { type: Function, required: true },
});

const satisfactionForm = defineModel('satisfactionForm', { type: Object, required: true });
</script>
