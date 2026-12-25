<script setup>
import { ref, watch, onBeforeUnmount } from 'vue';
import { fetchAuthMediaBlobUrl, revokeAuthMediaUrl } from '@/utils/authMediaHelper';

const props = defineProps({
  src: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: '',
  },
  fallbackSrc: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['error', 'load']);

const resolvedSrc = ref('');
let currentBlobUrl = null;
let loadToken = 0;

const cleanup = () => {
  if (currentBlobUrl) {
    revokeAuthMediaUrl(currentBlobUrl);
    currentBlobUrl = null;
  }
};

const load = async (target) => {
  const token = ++loadToken;
  cleanup();

  if (!target) {
    resolvedSrc.value = props.fallbackSrc || '';
    return;
  }

  if (target.startsWith('data:') || target.startsWith('blob:')) {
    resolvedSrc.value = target;
    return;
  }

  try {
    const blobUrl = await fetchAuthMediaBlobUrl(target);
    if (token !== loadToken) {
      revokeAuthMediaUrl(blobUrl);
      return;
    }
    currentBlobUrl = blobUrl;
    resolvedSrc.value = blobUrl;
    emit('load');
  } catch (err) {
    if (token !== loadToken) return;
    resolvedSrc.value = props.fallbackSrc || '';
    emit('error', err);
  }
};

watch(() => props.src, load, { immediate: true });
onBeforeUnmount(cleanup);
</script>

<template>
  <img
    v-if="resolvedSrc"
    :src="resolvedSrc"
    :alt="alt"
    v-bind="$attrs"
    @error="(e) => { if (fallbackSrc && e.target.src !== fallbackSrc) e.target.src = fallbackSrc; emit('error', e); }"
  />
</template>
