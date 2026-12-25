<script setup>
import { computed } from 'vue';

const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  size: {
    type: [Number, String],
    default: 22,
  },
});

const ICON_SHAPES = {
  // Categories
  'structure-finishes': [
    { tag: 'path', attrs: { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' } },
    { tag: 'polyline', attrs: { points: '9 22 9 12 15 12 15 22' } },
  ],
  'utilities-mechanical': [
    { tag: 'path', attrs: { d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a2 2 0 0 1-2.79-2.79L14.7 6.3Z' } },
    { tag: 'path', attrs: { d: 'm20 13 2 2' } },
    { tag: 'path', attrs: { d: 'm5 22 5-5' } },
    { tag: 'path', attrs: { d: 'M17 14.7c-.35 2.2-2.15 4-4.35 4.35L8.5 22.25c-1.12.37-2.12-.63-1.75-1.75l3.2-4.15c.35-2.2 2.15-4 4.35-4.35l4.15-3.2c1.12-.37 2.12.63 1.75 1.75l-3.2 4.15Z' } },
  ],
  janitorial: [
    { tag: 'path', attrs: { d: 'm9.06 11.9 8.07-8.06a1.2 1.2 0 0 1 1.7 0l2.33 2.33a1.2 1.2 0 0 1 0 1.7l-8.06 8.07' } },
    { tag: 'path', attrs: { d: 'm7.07 13.89 5.04 5.05' } },
    { tag: 'path', attrs: { d: 'm3.12 17.84 4.87-4.87c.39-.39 1.03-.39 1.42 0l2.62 2.63c.39.39.39 1.03 0 1.42l-4.87 4.87a1 1 0 0 1-1.41 0l-2.63-2.62a1 1 0 0 1 0-1.43Z' } },
  ],
  hauling: [
    { tag: 'path', attrs: { d: 'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2' } },
    { tag: 'path', attrs: { d: 'M15 18H9' } },
    { tag: 'path', attrs: { d: 'M19 18h2a1 1 0 0 0 1-1v-5h-7v7Z' } },
    { tag: 'path', attrs: { d: 'M13 9h4' } },
    { tag: 'circle', attrs: { cx: '7', cy: '18', r: '2' } },
    { tag: 'circle', attrs: { cx: '17', cy: '18', r: '2' } },
  ],
  landscaping: [
    { tag: 'path', attrs: { d: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z' } },
    { tag: 'path', attrs: { d: 'M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12' } },
  ],
  borrowing: [
    { tag: 'path', attrs: { d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a2 2 0 0 1-2.79-2.79L14.7 6.3Z' } },
    { tag: 'path', attrs: { d: 'm20 13 2 2' } },
    { tag: 'path', attrs: { d: 'm5 22 5-5' } },
    { tag: 'path', attrs: { d: 'M17 14.7c-.35 2.2-2.15 4-4.35 4.35L8.5 22.25c-1.12.37-2.12-.63-1.75-1.75l3.2-4.15c.35-2.2 2.15-4 4.35-4.35l4.15-3.2c1.12-.37 2.12.63 1.75 1.75l-3.2 4.15Z' } },
  ],
  security: [
    { tag: 'path', attrs: { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z' } },
  ],

  // Services
  'Concrete Works': [
    { tag: 'path', attrs: { d: 'm7.5 4.27 9 5.15' } },
    { tag: 'path', attrs: { d: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z' } },
    { tag: 'path', attrs: { d: 'm3.3 7 8.7 5 8.7-5' } },
    { tag: 'path', attrs: { d: 'M12 22V12' } },
  ],
  'Masonry Works': [
    { tag: 'rect', attrs: { x: '2', y: '14', width: '8', height: '4', rx: '1' } },
    { tag: 'rect', attrs: { x: '10', y: '14', width: '12', height: '4', rx: '1' } },
    { tag: 'rect', attrs: { x: '2', y: '6', width: '12', height: '4', rx: '1' } },
    { tag: 'rect', attrs: { x: '16', y: '6', width: '6', height: '4', rx: '1' } },
    { tag: 'path', attrs: { d: 'M2 20h20M2 12h20M2 4h20' } },
  ],
  'Welding & Tinsmith Works': [
    { tag: 'path', attrs: { d: 'M4 14.71 13.47 3 11 10.29h9L10.53 22 13 14.71H4z' } },
  ],
  'Carpentry & Joinery': [
    { tag: 'path', attrs: { d: 'm15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9' } },
    { tag: 'path', attrs: { d: 'M17.64 15 22 10.64' } },
    { tag: 'path', attrs: { d: 'm20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6l-.86.86c-.85.85-1.65 1.18-2.25.58l-1.25-1.25' } },
  ],
  'Glass & Glazing Works': [
    { tag: 'rect', attrs: { width: '7', height: '7', x: '3', y: '3', rx: '1' } },
    { tag: 'rect', attrs: { width: '7', height: '7', x: '14', y: '3', rx: '1' } },
    { tag: 'rect', attrs: { width: '7', height: '7', x: '14', y: '14', rx: '1' } },
    { tag: 'rect', attrs: { width: '7', height: '7', x: '3', y: '14', rx: '1' } },
  ],
  'Painting Works': [
    { tag: 'path', attrs: { d: 'M14 19c0 1.1-.9 2-2 2s-2-.9-2-2' } },
    { tag: 'path', attrs: { d: 'M18 8h1a4 4 0 0 1 0 8h-1' } },
    { tag: 'path', attrs: { d: 'M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z' } },
    { tag: 'line', attrs: { x1: '6', x2: '6', y1: '2', y2: '8' } },
    { tag: 'line', attrs: { x1: '10', x2: '10', y1: '2', y2: '8' } },
    { tag: 'line', attrs: { x1: '14', x2: '14', y1: '2', y2: '8' } },
  ],
  'Electrical Work': [
    { tag: 'path', attrs: { d: 'M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z' } },
    { tag: 'path', attrs: { d: 'm2 22 3-3' } },
    { tag: 'path', attrs: { d: 'M7.5 13.5 10 11' } },
    { tag: 'path', attrs: { d: 'M10.5 16.5 13 14' } },
    { tag: 'path', attrs: { d: 'm18 3-4 4h6l-4 4' } },
  ],
  'Plumbing & Sanitary Works': [
    { tag: 'path', attrs: { d: 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z' } },
  ],
  'Electronics & Communication Works': [
    { tag: 'rect', attrs: { width: '16', height: '16', x: '4', y: '4', rx: '2' } },
    { tag: 'rect', attrs: { width: '6', height: '6', x: '9', y: '9', rx: '1' } },
    { tag: 'path', attrs: { d: 'M15 2v2' } },
    { tag: 'path', attrs: { d: 'M15 20v2' } },
    { tag: 'path', attrs: { d: 'M2 15h2' } },
    { tag: 'path', attrs: { d: 'M2 9h2' } },
    { tag: 'path', attrs: { d: 'M20 15h2' } },
    { tag: 'path', attrs: { d: 'M20 9h2' } },
    { tag: 'path', attrs: { d: 'M9 2v2' } },
    { tag: 'path', attrs: { d: 'M9 20v2' } },
  ],
  'Mechanical Works': [
    { tag: 'path', attrs: { d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z' } },
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '3' } },
  ],
  Disinfection: [
    { tag: 'path', attrs: { d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z' } },
    { tag: 'path', attrs: { d: 'm9 12 2 2 4-4' } },
  ],
  'Cleaning/ Grubbing': [
    { tag: 'path', attrs: { d: 'm9.06 11.9 8.07-8.06a1.2 1.2 0 0 1 1.7 0l2.33 2.33a1.2 1.2 0 0 1 0 1.7l-8.06 8.07' } },
    { tag: 'path', attrs: { d: 'm7.07 13.89 5.04 5.05' } },
    { tag: 'path', attrs: { d: 'm3.12 17.84 4.87-4.87c.39-.39 1.03-.39 1.42 0l2.62 2.63c.39.39.39 1.03 0 1.42l-4.87 4.87a1 1 0 0 1-1.41 0l-2.63-2.62a1 1 0 0 1 0-1.43Z' } },
  ],
  Hauling: [
    { tag: 'path', attrs: { d: 'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2' } },
    { tag: 'path', attrs: { d: 'M15 18H9' } },
    { tag: 'path', attrs: { d: 'M19 18h2a1 1 0 0 0 1-1v-5h-7v7Z' } },
    { tag: 'path', attrs: { d: 'M13 9h4' } },
    { tag: 'circle', attrs: { cx: '7', cy: '18', r: '2' } },
    { tag: 'circle', attrs: { cx: '17', cy: '18', r: '2' } },
  ],
  'Mowing/ Weeding': [
    { tag: 'path', attrs: { d: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z' } },
    { tag: 'path', attrs: { d: 'M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12' } },
  ],
  'Planting/ Landscaping': [
    { tag: 'path', attrs: { d: 'M7 20h10' } },
    { tag: 'path', attrs: { d: 'M10 20c5.5-2.5 8-6.4 8-10' } },
    { tag: 'path', attrs: { d: 'M21 4c-5.4.5-8.75 3-10 7' } },
    { tag: 'path', attrs: { d: 'M3 20c2.5-5.5 6.4-8 10-8' } },
    { tag: 'path', attrs: { d: 'M20 4c-5.4.5-8.75 3-10 7' } },
  ],
  'Pruning/ Cutting': [
    { tag: 'circle', attrs: { cx: '6', cy: '6', r: '3' } },
    { tag: 'path', attrs: { d: 'M8.12 8.12 12 12' } },
    { tag: 'circle', attrs: { cx: '6', cy: '18', r: '3' } },
    { tag: 'path', attrs: { d: 'M14.8 14.8 20 20' } },
    { tag: 'path', attrs: { d: 'M8.12 15.88 12 12' } },
    { tag: 'path', attrs: { d: 'M14.8 9.2 20 4' } },
  ],
  'Borrowing of plants': [
    { tag: 'path', attrs: { d: 'M12 2v8' } },
    { tag: 'path', attrs: { d: 'm4.93 10.93 4.24-4.24' } },
    { tag: 'path', attrs: { d: 'm14.83 9.17 4.24-4.24' } },
    { tag: 'path', attrs: { d: 'M14 8h8' } },
    { tag: 'path', attrs: { d: 'M2 8h8' } },
    { tag: 'path', attrs: { d: 'm9.17 14.83-4.24 4.24' } },
    { tag: 'path', attrs: { d: 'm14.83 14.83 4.24 4.24' } },
    { tag: 'path', attrs: { d: 'M12 22v-8' } },
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '4' } },
  ],
  'Stage & Hall Decoration': [
    { tag: 'path', attrs: { d: 'M5.8 11.3 2 22l10.7-3.8Z' } },
    { tag: 'path', attrs: { d: 'M4 3h.01' } },
    { tag: 'path', attrs: { d: 'M9 2h.01' } },
    { tag: 'path', attrs: { d: 'M14 3h.01' } },
    { tag: 'path', attrs: { d: 'M15 9h.01' } },
    { tag: 'path', attrs: { d: 'M22 2h.01' } },
    { tag: 'path', attrs: { d: 'M22 9h.01' } },
    { tag: 'path', attrs: { d: 'M18 14h.01' } },
    { tag: 'path', attrs: { d: 'M11 14h.01' } },
    { tag: 'path', attrs: { d: 'M13 20h.01' } },
    { tag: 'path', attrs: { d: 'M7 15h.01' } },
    { tag: 'path', attrs: { d: 'M16 21h.01' } },
    { tag: 'path', attrs: { d: 'M2 11h.01' } },
    { tag: 'path', attrs: { d: 'M2 4h.01' } },
  ],
  'Borrowing of tools/ equipment': [
    { tag: 'path', attrs: { d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a2 2 0 0 1-2.79-2.79L14.7 6.3Z' } },
    { tag: 'path', attrs: { d: 'm20 13 2 2' } },
    { tag: 'path', attrs: { d: 'm5 22 5-5' } },
    { tag: 'path', attrs: { d: 'M17 14.7c-.35 2.2-2.15 4-4.35 4.35L8.5 22.25c-1.12.37-2.12-.63-1.75-1.75l3.2-4.15c.35-2.2 2.15-4 4.35-4.35l4.15-3.2c1.12-.37 2.12.63 1.75 1.75l-3.2 4.15Z' } },
  ],
  'Incident Report': [
    { tag: 'path', attrs: { d: 'M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z' } },
    { tag: 'polyline', attrs: { points: '14 2 14 8 20 8' } },
    { tag: 'path', attrs: { d: 'M12 11v4' } },
    { tag: 'path', attrs: { d: 'M12 18h.01' } },
  ],
};

const DEFAULT_SHAPES = [
  { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10' } },
  { tag: 'path', attrs: { d: 'M12 16v-4' } },
  { tag: 'path', attrs: { d: 'M12 8h.01' } },
];

const shapes = computed(() => ICON_SHAPES[props.name] || DEFAULT_SHAPES);
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <component
      :is="shape.tag"
      v-for="(shape, idx) in shapes"
      :key="idx"
      v-bind="shape.attrs"
    />
  </svg>
</template>
