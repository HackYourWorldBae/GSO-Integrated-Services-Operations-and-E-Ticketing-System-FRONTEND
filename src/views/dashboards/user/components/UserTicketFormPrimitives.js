import { defineComponent, h } from 'vue';
import { isDocxFile, isPdfFile, downloadAttachmentDirectly } from '@/utils/attachmentHelper';
import { isBorrowingService } from '@/utils/borrowing';
import { parseDateLocal } from '@/utils/workCalendar';

const formatShortDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parsed = parseDateLocal(dateStr);
  if (!parsed || isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const isIncidentTicketLocal = (t) => {
  if (!t) return false;
  return Boolean(
    t.service === 'Incident Report' ||
    t.service_type === 'Incident Report' ||
    t.title === 'Incident Report' ||
    t.unit === 'SSU' ||
    t.unit_name === 'SSU' ||
    Number(t.unit_id) === 3
  );
};

const isUnscheduledTicketLocal = (t) => {
  if (!t) return true;
  if (isIncidentTicketLocal(t)) return true;
  if (isBorrowingService(t)) return true;
  const status = String(t.status || '').toLowerCase();
  if (['pending', 'declined', 'cancelled'].includes(status)) return true;
  return (!t.assignment?.working_days && !t.project_working_days && !t.working_days && !t.workingDays);
};

/**
 * Reusable label/value pair for form detail display.
 */
export const FormRow = defineComponent({
  props: { label: String, value: String, full: Boolean },
  setup(props) {
    return () => h('div', { class: props.full ? 'col-span-2' : '' }, [
      h('p', { class: 'text-xs font-bold text-slate-500 uppercase tracking-wider mb-1' }, props.label),
      props.full
        ? h('p', { class: 'text-base sm:text-lg font-medium text-slate-900 leading-relaxed whitespace-pre-line p-3.5 sm:p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs' }, props.value || 'N/A')
        : h('p', { class: 'text-sm font-bold text-slate-800 leading-relaxed' }, props.value || 'N/A'),
    ]);
  },
});

/**
 * Attachment list renderer for FGMU/LEAU/SSU digital forms.
 */
export const AttachmentList = defineComponent({
  props: { attachments: Array },
  emits: ['download'],
  setup(props, { emit }) {
    return () => props.attachments?.length
      ? h('div', { class: 'mt-3 pt-3 border-t border-slate-200' }, [
          h('p', { class: 'text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2' }, 'Attachments & Documents'),
          h('div', { class: 'space-y-2' }, props.attachments.map(att => {
            const isWord = isDocxFile(att.file_name, att.file_type);
            const isPdf = isPdfFile(att.file_name, att.file_type);

            return h('div', {
              key: att.id,
              class: 'w-full flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-xl hover:border-emerald-400 transition-all shadow-xs group',
            }, [
              h('div', { class: 'flex items-center gap-3 min-w-0 flex-1 cursor-pointer', onClick: () => emit('download', att) }, [
                h('div', {
                  class: `w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                    isWord ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-100' :
                    isPdf ? 'bg-rose-50 text-rose-600 group-hover:bg-rose-100' :
                    'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100'
                  }`
                }, [
                  h('svg', { xmlns: 'http://www.w3.org/2000/svg', class: 'h-4 w-4', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
                    h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z' })
                  )
                ]),
                h('div', { class: 'min-w-0 flex-1' }, [
                  h('p', { class: 'text-xs font-bold text-slate-700 truncate group-hover:text-emerald-700 transition-colors' }, att.file_name || 'Attachment'),
                  h('p', { class: 'text-[10px] text-slate-400 font-medium' }, [
                    att.file_size_bytes ? `${(att.file_size_bytes / 1024).toFixed(1)} KB` : 'Attached File',
                    h('span', { class: 'mx-1' }, '•'),
                    h('span', { class: isWord ? 'text-blue-600 font-bold' : isPdf ? 'text-rose-600 font-bold' : 'text-slate-500' }, isWord ? 'DOCX (Auto-download)' : isPdf ? 'PDF Document' : 'File')
                  ]),
                ]),
              ]),
              h('div', { class: 'flex items-center gap-1.5 shrink-0 ml-2' }, [
                isPdf ? h('button', {
                  type: 'button',
                  onClick: () => emit('download', att),
                  class: 'px-2.5 py-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer',
                }, 'Preview') : null,
                h('button', {
                  type: 'button',
                  onClick: () => downloadAttachmentDirectly(att),
                  class: 'px-2.5 py-1 text-[10px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer',
                  title: 'Download file'
                }, 'Download'),
              ]),
            ]);
          })),
        ])
      : null;
  },
});

/**
 * Digital ticket card for FGMU/LEAU / Borrowing.
 */
export const DigitalFormCard = defineComponent({
  props: { ticket: Object, color: { type: String, default: 'emerald' } },
  emits: ['download'],
  setup(props, { emit }) {
    return () => {
      const t = props.ticket || {};
      const isBorrow = isBorrowingService(t);
      const b = t.borrowing || t.details || {};

      if (isBorrow) {
        return h('div', { class: 'p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3' }, [
          h('div', { class: 'grid grid-cols-2 gap-3' }, [
            h(FormRow, { label: 'Date Requested', value: t.date }),
            h(FormRow, { label: 'Service', value: t.service }),
            h(FormRow, { label: 'Item/s Requested', value: b.item_name_requested || t.item_name_requested || 'N/A' }),
            h(FormRow, { label: 'Quantity Needed', value: String(b.quantity_needed || t.quantity_needed || 1) }),
            h(FormRow, { label: 'Pickup Date', value: (b.date_needed || t.date_needed) ? formatShortDate(b.date_needed || t.date_needed) : 'N/A' }),
            h(FormRow, { label: 'Expected Return Date', value: (b.expected_return_date || t.expected_return_date) ? formatShortDate(b.expected_return_date || t.expected_return_date) : 'N/A' }),
            h(FormRow, { label: 'Purpose of Use Details', value: b.purpose_project || t.purpose_project || t.description || 'N/A', full: true }),
            ...(b.assigned_quantity ? [h(FormRow, { label: 'Assigned Quantity', value: `${b.assigned_quantity} unit(s)` })] : []),
            ...(b.return_condition ? [h(FormRow, { label: 'Return Condition', value: String(b.return_condition).toUpperCase() })] : []),
          ]),
          ...(t.attachments?.length ? [h(AttachmentList, { attachments: t.attachments, onDownload: (att) => emit('download', att) })] : []),
        ]);
      }

      return h('div', { class: 'p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3' }, [
        h('div', { class: 'grid grid-cols-2 gap-3' }, [
          h(FormRow, { label: 'Date', value: t.date }),
          h(FormRow, { label: 'Service', value: t.service }),
          h(FormRow, { label: 'Location', value: t.location || 'Main Campus' }),
          h(FormRow, { label: 'Office / Room', value: t.office_room || 'N/A' }),
          ...((!isUnscheduledTicketLocal(t) && t.implementationDate) ? [h(FormRow, { label: 'Implementation Date', value: t.implementationDate })] : []),
          ...((!isUnscheduledTicketLocal(t) && t.workingDays) ? [h(FormRow, { label: 'Target Working Days', value: `${t.workingDays} Day(s)` + (t.extension_days > 0 ? ` (+${t.extension_days}d ext)` : '') })] : []),
          ...((!isUnscheduledTicketLocal(t) && (t.effective_target_date || t.target_completion_date)) ? [h(FormRow, { label: 'Target Completion Date', value: formatShortDate(t.effective_target_date || t.target_completion_date) })] : []),
          ...(t.description ? [h(FormRow, { label: 'Job Particular / Description', value: t.description, full: true })] : []),
        ]),
        ...(t.attachments?.length ? [h(AttachmentList, { attachments: t.attachments, onDownload: (att) => emit('download', att) })] : []),
      ]);
    };
  },
});

/**
 * Styled checkbox item with enhanced touch target and clear typography.
 */
export const CheckboxItem = defineComponent({
  props: { modelValue: Boolean, label: String },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => h('label', { class: 'flex items-center gap-3 cursor-pointer group select-none py-1' }, [
      h('div', {
        class: `relative flex-shrink-0 w-6 h-6 border-2 rounded-lg overflow-hidden transition-all duration-150 shadow-2xs ${
          props.modelValue ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white group-hover:border-emerald-500'
        }`
      }, [
        h('input', {
          type: 'checkbox',
          checked: props.modelValue,
          class: 'absolute inset-0 opacity-0 cursor-pointer',
          onChange: (e) => emit('update:modelValue', e.target.checked)
        }),
        props.modelValue ? h('svg', {
          class: 'absolute inset-0 w-full h-full p-1 text-white',
          fill: 'none',
          viewBox: '0 0 24 24',
          stroke: 'currentColor',
          'stroke-width': '3'
        }, h('path', {
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          d: 'M5 13l4 4L19 7'
        })) : null,
      ]),
      h('span', { class: 'text-sm sm:text-base font-semibold text-slate-700 group-hover:text-slate-900 transition-colors' }, props.label),
    ]);
  },
});
