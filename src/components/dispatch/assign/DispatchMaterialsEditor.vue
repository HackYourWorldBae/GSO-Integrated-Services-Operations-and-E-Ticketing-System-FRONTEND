<template>
      <!-- Row 3: Initial Material Assessment & Labor-Only Scope -->
      <!-- Hidden for incoming collab dispatches: the requesting unit owns the materials -->
      <div v-if="!isReceivingCollabDispatch" class="relative z-10 pt-2 border-t border-white/10">
        <div class="bg-white/5 rounded-2xl border border-white/10 p-4 sm:p-5 space-y-4">
          
          <!-- Section Header & Quick Scope Indicator -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 flex items-center justify-center font-black shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 data-tour="dispatch-materials" class="text-sm sm:text-base font-black text-white">Initial Material Assessment</h4>
                  <span class="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Pre-Job Requirement
                  </span>
                </div>

              </div>
            </div>

            <!-- Labor Only Toggle Switch -->
            <label class="flex items-center justify-between sm:justify-start gap-2.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 transition-all cursor-pointer select-none shrink-0 touch-manipulation w-full sm:w-auto">
              <input
                type="checkbox"
                :checked="assessmentLaborOnly" @change="$emit('update:assessmentLaborOnly', $event.target.checked)"
                class="w-4 h-4 text-emerald-500 rounded border-white/20 focus:ring-emerald-400 cursor-pointer"
              />
              <span class="text-xs font-bold text-white">Labor Only Service (No Materials)</span>
            </label>
          </div>

          <!-- When Labor Only is Checked -->
          <div v-if="assessmentLaborOnly" class="p-4 rounded-xl bg-white/[0.04] border border-dashed border-white/20 text-center space-y-1">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-black border border-sky-500/30">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span>Designated as Pure Labor Service</span>
            </div>
            <p class="text-xs text-slate-300 font-medium">No material items required. This initial assessment will remain in place through completion without blocking liquidation.</p>
          </div>

          <!-- When Materials are Required -->
          <div v-else class="space-y-3">
            <div class="flex items-center justify-end gap-2">
              <button
                type="button"
                @click="addAssessmentMaterialRow"
                class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer touch-manipulation active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
                </svg>
                <span>Add Item</span>
              </button>
            </div>

            <!-- Mobile Card Layout (< 640px) -->
            <div class="space-y-3 sm:hidden">
              <div
                v-for="(item, idx) in assessmentMaterials"
                :key="`m-${idx}`"
                class="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-2.5"
              >
                <div class="flex items-center justify-between border-b border-white/10 pb-2">
                  <span class="text-xs font-black text-slate-300">Item #{{ idx + 1 }}</span>
                  <button
                    type="button"
                    @click="removeAssessmentMaterialRow(idx)"
                    :disabled="assessmentMaterials.length === 1"
                    class="p-1 text-slate-400 hover:text-rose-400 disabled:opacity-20 cursor-pointer transition-colors rounded"
                    title="Remove item"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <div class="space-y-1">
                  <label class="text-[11px] font-bold text-white block">Material / Item Description</label>
                  <input
                    v-model="item.material_name"
                    type="text"
                    list="assessment-material-suggestions-mobile"
                    placeholder="e.g., PVC Pipe, 18W Bulb, Cement"
                    class="w-full px-2.5 py-2 bg-white/10 border border-white/15 rounded-lg text-xs font-semibold text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400 transition-all"
                  />
                  <datalist id="assessment-material-suggestions-mobile">
                    <option v-for="name in availableAssessmentMaterials" :key="name" :value="name" />
                  </datalist>
                </div>

                <div class="grid grid-cols-3 gap-2">
                  <div class="space-y-1">
                    <label class="text-[11px] font-bold text-white block text-center">Qty</label>
                    <input
                      v-model.number="item.quantity"
                      type="number"
                      min="0.1"
                      step="any"
                      class="w-full px-2 py-1.5 bg-white/10 border border-white/15 rounded-lg text-xs font-bold text-white text-center focus:outline-none focus:ring-1 focus:ring-emerald-400 transition-all"
                    />
                  </div>
                  <div class="space-y-1">
                    <label class="text-[11px] font-bold text-white block text-center">Unit</label>
                    <select
                      v-model="item.unit_measurement"
                      class="w-full px-1.5 py-1.5 bg-slate-800 border border-white/15 rounded-lg text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-emerald-400 transition-all cursor-pointer text-center"
                    >
                      <option value="pcs">pcs</option>
                      <option value="meters">meters</option>
                      <option value="liters">liters</option>
                      <option value="kg">kg</option>
                      <option value="rolls">rolls</option>
                      <option value="sets">sets</option>
                      <option value="bags">bags</option>
                      <option value="cans">cans</option>
                      <option value="pairs">pairs</option>
                      <option value="boxes">boxes</option>
                      <option value="units">units</option>
                      <option value="sheets">sheets</option>
                      <option value="gallons">gallons</option>
                      <option value="lengths">lengths</option>
                    </select>
                  </div>
                  <div class="space-y-1">
                    <label class="text-[11px] font-bold text-white block text-right">Price (₱)</label>
                    <input
                      v-model.number="item.unit_price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      class="w-full px-2 py-1.5 bg-white/10 border border-white/15 rounded-lg text-xs font-bold text-white text-right focus:outline-none focus:ring-1 focus:ring-emerald-400 transition-all"
                    />
                  </div>
                </div>

                <div class="flex items-center justify-between pt-1 border-t border-white/5 text-xs">
                  <span class="text-[11px] text-slate-400 font-medium">Subtotal:</span>
                  <span class="font-black text-emerald-300 tabular-nums">
                    ₱{{ Number((item.quantity || 0) * (item.unit_price || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Desktop / Tablet Table (>= 640px) -->
            <div class="border border-white/10 rounded-xl overflow-x-auto custom-scrollbar bg-slate-900/60 hidden sm:block">
              <table class="w-full min-w-[620px] text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-white/5 border-b border-white/10 text-[11px] font-bold">
                    <th class="py-2.5 px-3 w-8 text-center text-white">#</th>
                    <th class="py-2.5 px-3 text-white">Material / Item Description</th>
                    <th class="py-2.5 px-3 w-20 text-white">Qty</th>
                    <th class="py-2.5 px-3 w-28 text-white">Unit</th>
                    <th class="py-2.5 px-3 w-28 text-right text-white">Est. Price (₱)</th>
                    <th class="py-2.5 px-3 w-28 text-right text-white">Total (₱)</th>
                    <th class="py-2.5 px-2 w-10 text-center"></th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-white/5">
                  <tr v-for="(item, idx) in assessmentMaterials" :key="idx" class="hover:bg-white/[0.03] transition-colors">
                    <td class="py-2 px-3 text-center font-bold text-slate-400">{{ idx + 1 }}</td>
                    <td class="py-2 px-3">
                      <input
                        v-model="item.material_name"
                        type="text"
                        list="assessment-material-suggestions"
                        placeholder="e.g., PVC Pipe, 18W Bulb, Cement"
                        class="w-full px-2.5 py-1.5 bg-white/10 border border-white/15 rounded-lg text-xs font-semibold text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400 transition-all"
                      />
                      <datalist id="assessment-material-suggestions">
                        <option v-for="name in availableAssessmentMaterials" :key="name" :value="name" />
                      </datalist>
                    </td>
                    <td class="py-2 px-3">
                      <input
                        v-model.number="item.quantity"
                        type="number"
                        min="0.1"
                        step="any"
                        class="w-full px-2 py-1.5 bg-white/10 border border-white/15 rounded-lg text-xs font-bold text-white text-center focus:outline-none focus:ring-1 focus:ring-emerald-400 transition-all"
                      />
                    </td>
                    <td class="py-2 px-3">
                      <select
                        v-model="item.unit_measurement"
                        class="w-full px-2 py-1.5 bg-slate-800 border border-white/15 rounded-lg text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-emerald-400 transition-all cursor-pointer"
                      >
                        <option value="pcs">pcs</option>
                        <option value="meters">meters</option>
                        <option value="liters">liters</option>
                        <option value="kg">kg</option>
                        <option value="rolls">rolls</option>
                        <option value="sets">sets</option>
                        <option value="bags">bags</option>
                        <option value="cans">cans</option>
                        <option value="pairs">pairs</option>
                        <option value="boxes">boxes</option>
                        <option value="units">units</option>
                        <option value="sheets">sheets</option>
                        <option value="gallons">gallons</option>
                        <option value="lengths">lengths</option>
                      </select>
                    </td>
                    <td class="py-2 px-3 text-right">
                      <input
                        v-model.number="item.unit_price"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        class="w-full px-2 py-1.5 bg-white/10 border border-white/15 rounded-lg text-xs font-bold text-white text-right focus:outline-none focus:ring-1 focus:ring-emerald-400 transition-all"
                      />
                    </td>
                    <td class="py-2 px-3 text-right font-black text-emerald-300">
                      ₱{{ Number((item.quantity || 0) * (item.unit_price || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                    </td>
                    <td class="py-2 px-2 text-center">
                      <button
                        type="button"
                        @click="removeAssessmentMaterialRow(idx)"
                        :disabled="assessmentMaterials.length === 1"
                        class="p-1 text-slate-400 hover:text-rose-400 disabled:opacity-20 cursor-pointer transition-colors"
                        title="Remove row"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="bg-white/5 border-t border-white/10 font-black">
                    <td colspan="4" class="py-2.5 px-3 text-right uppercase tracking-widest text-[10px] text-slate-300">
                      Total Estimated Cost:
                    </td>
                    <td colspan="2" class="py-2.5 px-3 text-right text-sm text-emerald-300 font-black">
                      ₱{{ totalAssessmentCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs pt-1">
              <span class="text-slate-400">
                {{ validAssessmentMaterialsCount }} item(s) • Total: <strong class="text-emerald-300">₱{{ totalAssessmentCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</strong>
              </span>
              <button
                type="button"
                @click="saveInitialAssessmentDirectly"
                :disabled="isSavingAssessment"
                class="w-full sm:w-auto px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all border border-white/15 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <svg v-if="isSavingAssessment" class="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{{ isSavingAssessment ? 'Saving...' : 'Save Assessment' }}</span>
              </button>
            </div>
          </div>

        </div>
      </div>
</template>

<script setup>
defineProps({
  assessmentLaborOnly: Boolean,
  assessmentMaterials: { type: Array, default: () => [] },
  availableAssessmentMaterials: { type: Array, default: () => [] },
  isReceivingCollabDispatch: Boolean,
  isSavingAssessment: Boolean,
  totalAssessmentCost: { type: Number, default: 0 },
  validAssessmentMaterialsCount: { type: Number, default: 0 },
  addAssessmentMaterialRow: { type: Function, required: true },
  removeAssessmentMaterialRow: { type: Function, required: true },
  saveInitialAssessmentDirectly: { type: Function, required: true },
});

defineEmits(['update:assessmentLaborOnly']);
</script>
