import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { fireSwal } from '@/utils/swal';
import { toast } from 'vue3-toastify';
import {
  uploadAvatar,
  deleteSignature,
  changePassword,
  send2faSetupOtp,
  disable2fa,
} from '@/api/auth';
import { clearSignatureCache } from '@/utils/signatureUtils';
import { fetchAuthMediaBlobUrl, revokeAuthMediaUrl } from '@/utils/authMediaHelper';

export const STANDARD_NAME_EXTENSIONS = ['Jr.', 'Sr.', 'II', 'III', 'IV', 'V', 'MD', 'PhD', 'Engr.', 'Atty.'];

/**
 * Shared account settings composable for Admin, Director, Superadmin, and User views.
 * Manages profile editing, avatar upload with isolated blob URL lifecycles,
 * digital signature management, 2FA setup/disable, and password changes.
 */
export function useAccountSettings(authStore, { withSignature = false, getSuccessMessage = null } = {}) {
  const form = ref({
    firstName: '',
    lastName: '',
    nameExtensionSelection: '',
    customExtension: '',
    email: '',
    oldPassword: '',
    password: '',
    confirmPassword: '',
    emailNotificationsEnabled: true,
    isMfaEnabled: false,
  });

  const isSaving = ref(false);
  const showOldPassword = ref(false);
  const showNewPassword = ref(false);
  const showConfirmPassword = ref(false);

  // Avatar state — local preview URL is owned solely by this composable
  const avatarInputRef = ref(null);
  const avatarPreviewUrl = ref(null);

  // 2FA / MFA state
  const isMfaModalOpen = ref(false);
  const isDisableMfaModalOpen = ref(false);
  const disableMfaPassword = ref('');
  const mfaSetupToken = ref('');
  const mfaMaskedEmail = ref('');
  const mfaExpiresIn = ref(600);
  const isInitiatingMfa = ref(false);
  const isDisablingMfa = ref(false);

  // Digital signature state (used by Admin FGMU/LEAU and Director)
  const isSignatureModalOpen = ref(false);
  const isRemovingSignature = ref(false);
  const signatureTimestamp = ref(Date.now());
  const currentSignatureBlobUrl = ref(null);
  let sigFetchToken = 0;

  const currentSignatureUrl = computed(() => currentSignatureBlobUrl.value);

  const loadCurrentSignature = async () => {
    if (!withSignature) return;
    const user = authStore.user;
    const token = ++sigFetchToken;
    if (!user || (!user.signature_path && !user.signature_url)) {
      revokeAuthMediaUrl(currentSignatureBlobUrl.value);
      currentSignatureBlobUrl.value = null;
      return;
    }
    const raw = user.signature_url || `/auth/signature/${user.id}`;
    if (raw.startsWith('data:')) {
      revokeAuthMediaUrl(currentSignatureBlobUrl.value);
      currentSignatureBlobUrl.value = raw;
      return;
    }
    try {
      const clean = raw.split('?')[0];
      const blobUrl = await fetchAuthMediaBlobUrl(`${clean}?t=${signatureTimestamp.value}`);
      if (token !== sigFetchToken) {
        revokeAuthMediaUrl(blobUrl);
        return;
      }
      revokeAuthMediaUrl(currentSignatureBlobUrl.value);
      currentSignatureBlobUrl.value = blobUrl;
    } catch {
      if (token === sigFetchToken) {
        revokeAuthMediaUrl(currentSignatureBlobUrl.value);
        currentSignatureBlobUrl.value = null;
      }
    }
  };

  if (withSignature) {
    watch(
      () => [authStore.user?.id, authStore.user?.signature_path, signatureTimestamp.value],
      loadCurrentSignature,
      { immediate: true }
    );
  }

  onMounted(() => {
    const user = authStore.user;
    if (!user) return;

    form.value.firstName = user.first_name || '';
    form.value.lastName = user.last_name || '';
    const ext = (user.name_extension || '').trim();
    if (STANDARD_NAME_EXTENSIONS.includes(ext) || ext === '') {
      form.value.nameExtensionSelection = ext;
      form.value.customExtension = '';
    } else {
      form.value.nameExtensionSelection = 'OTHER';
      form.value.customExtension = ext;
    }
    form.value.email = user.email || '';
    form.value.emailNotificationsEnabled = Boolean(
      user.email_notifications_enabled === 1 ||
      user.email_notifications_enabled === '1' ||
      user.email_notifications_enabled === true
    );
    form.value.isMfaEnabled = Boolean(
      user.is_mfa_enabled === 1 ||
      user.is_mfa_enabled === '1' ||
      user.is_mfa_enabled === true
    );

    if (user.avatar_path) {
      fetchAuthMediaBlobUrl(`/auth/avatar/${user.id}?t=${Date.now()}`)
        .then((url) => {
          revokeAuthMediaUrl(avatarPreviewUrl.value);
          avatarPreviewUrl.value = url;
        })
        .catch(() => {});
    }
  });

  onBeforeUnmount(() => {
    revokeAuthMediaUrl(currentSignatureBlobUrl.value);
    revokeAuthMediaUrl(avatarPreviewUrl.value);
    currentSignatureBlobUrl.value = null;
    avatarPreviewUrl.value = null;
  });

  const triggerAvatarUpload = () => {
    avatarInputRef.value?.click();
  };

  const handleAvatarFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Image size must be less than 3MB.');
      return;
    }

    // Revoke previous local preview and give the store its own isolated blob URL
    // so store-side cleanup never invalidates avatarPreviewUrl.value.
    revokeAuthMediaUrl(avatarPreviewUrl.value);
    const localPreviewUrl = URL.createObjectURL(file);
    const storePreviewUrl = URL.createObjectURL(file);
    avatarPreviewUrl.value = localPreviewUrl;
    authStore.setAvatarBlobPreview(storePreviewUrl);

    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await uploadAvatar(formData);
      if (res.data?.data?.user) {
        authStore.updateAvatar(res.data.data.user);
        toast.success('Profile avatar updated successfully!');
      }
    } catch (err) {
      authStore.setAvatarBlobPreview(null);
      revokeAuthMediaUrl(avatarPreviewUrl.value);
      avatarPreviewUrl.value = null;
      console.error('Failed to upload avatar:', err);
      toast.error(err.response?.data?.message || 'Failed to upload avatar image.');
    }
  };

  const onSignatureSaved = (url) => {
    signatureTimestamp.value = Date.now();
    if (authStore.user) {
      authStore.user.signature_url = url;
      authStore.user.signature_path = 'saved';
    }
  };

  const handleRemoveSignature = async () => {
    if (!confirm('Are you sure you want to remove your official digital signature?')) return;
    isRemovingSignature.value = true;
    try {
      const res = await deleteSignature();
      if (res.data?.data?.user) {
        authStore.user = res.data.data.user;
      } else if (authStore.user) {
        authStore.user.signature_path = null;
        authStore.user.signature_url = null;
      }
      clearSignatureCache();
      toast.success('Official signature removed.');
    } catch (err) {
      console.error('Failed to remove signature:', err);
      toast.error('Failed to remove signature.');
    } finally {
      isRemovingSignature.value = false;
    }
  };

  const handleToggleMfa = async () => {
    if (isInitiatingMfa.value || isDisablingMfa.value) return;

    if (form.value.isMfaEnabled) {
      isDisableMfaModalOpen.value = true;
      return;
    }

    const emailToVerify = form.value.email?.trim() || authStore.user?.email;
    if (!emailToVerify || !emailToVerify.includes('@')) {
      toast.error('A valid email address is required to enable Two-Factor Authentication.');
      return;
    }

    isInitiatingMfa.value = true;
    try {
      const res = await send2faSetupOtp();
      const data = res.data?.data || {};
      mfaSetupToken.value = data.temp_token || '';
      mfaMaskedEmail.value = data.masked_email || emailToVerify;
      mfaExpiresIn.value = data.expires_in || 600;
      isMfaModalOpen.value = true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to dispatch 2FA setup verification code.');
    } finally {
      isInitiatingMfa.value = false;
    }
  };

  const handleMfaVerified = (data) => {
    form.value.isMfaEnabled = true;
    if (data?.user) {
      if (typeof authStore.setUser === 'function') {
        authStore.setUser({ ...(authStore.user || {}), ...data.user, is_mfa_enabled: 1 });
      } else {
        authStore.user = { ...authStore.user, ...data.user, is_mfa_enabled: 1 };
      }
    } else if (authStore.user) {
      authStore.user.is_mfa_enabled = 1;
    }
    isMfaModalOpen.value = false;
    toast.success('Two-Factor Authentication has been successfully enabled on your account!');
  };

  const handleConfirmDisableMfa = async () => {
    if (!disableMfaPassword.value) {
      toast.error('Please enter your current password to disable Two-Factor Authentication.');
      return;
    }
    isDisablingMfa.value = true;
    try {
      const res = await disable2fa(disableMfaPassword.value);
      form.value.isMfaEnabled = false;
      const updatedUser = res.data?.data?.user;
      if (updatedUser) {
        if (typeof authStore.setUser === 'function') {
          authStore.setUser({ ...(authStore.user || {}), ...updatedUser, is_mfa_enabled: 0 });
        } else {
          authStore.user = { ...authStore.user, ...updatedUser, is_mfa_enabled: 0 };
        }
      } else if (authStore.user) {
        authStore.user.is_mfa_enabled = 0;
      }
      disableMfaPassword.value = '';
      isDisableMfaModalOpen.value = false;
      toast.success('Two-Factor Authentication has been disabled.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to disable Two-Factor Authentication.');
    } finally {
      isDisablingMfa.value = false;
    }
  };

  const handleSave = async () => {
    if (form.value.password || form.value.confirmPassword || form.value.oldPassword) {
      if (!form.value.oldPassword) {
        toast.error('Please enter your current password to set a new password.');
        return;
      }
      if (!form.value.password) {
        toast.error('Please enter your new password.');
        return;
      }
      if (form.value.password.length < 8) {
        toast.error('New password must be at least 8 characters long.');
        return;
      }
      if (form.value.password !== form.value.confirmPassword) {
        toast.error('New password and confirm password do not match.');
        return;
      }
      if (form.value.password === form.value.oldPassword) {
        toast.error('New password must be different from your current password.');
        return;
      }
    }

    const emailChanged =
      (form.value.email || '').trim().toLowerCase() !== (authStore.user?.email || '').trim().toLowerCase();
    if (emailChanged && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((form.value.email || '').trim())) {
      toast.error('Please enter a valid email address.');
      return;
    }

    isSaving.value = true;
    try {
      const finalExtension =
        form.value.nameExtensionSelection === 'OTHER'
          ? form.value.customExtension.trim()
          : form.value.nameExtensionSelection.trim();

      const payload = {
        first_name: form.value.firstName,
        last_name: form.value.lastName,
        name_extension: finalExtension || null,
        email_notifications_enabled: form.value.emailNotificationsEnabled ? 1 : 0,
      };
      if (emailChanged) {
        const pwdPrompt = await fireSwal({
          title: 'Confirm Email Change',
          text: 'Enter your current password to update your email address.',
          input: 'password',
          inputPlaceholder: 'Current password',
          showCancelButton: true,
          confirmButtonText: 'Confirm',
        });
        if (!pwdPrompt.isConfirmed || !pwdPrompt.value) {
          isSaving.value = false;
          return;
        }
        payload.email = form.value.email.trim().toLowerCase();
        payload.current_password = pwdPrompt.value;
      }

      const result = await authStore.updateProfile(payload);

      if (form.value.password) {
        const pwdRes = await changePassword({
          current_password: form.value.oldPassword,
          old_password: form.value.oldPassword,
          new_password: form.value.password,
          confirm_password: form.value.confirmPassword,
          new_password_confirm: form.value.confirmPassword,
        });
        if (pwdRes.data?.data?.access_token) {
          authStore.token = pwdRes.data.data.access_token;
        }
        form.value.oldPassword = '';
        form.value.password = '';
        form.value.confirmPassword = '';
      }

      if (result.success) {
        toast.success(getSuccessMessage ? getSuccessMessage() : 'Profile updated successfully!');
      } else {
        toast.error(result.message || 'Failed to update profile.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      isSaving.value = false;
    }
  };

  return {
    form,
    isSaving,
    showOldPassword,
    showNewPassword,
    showConfirmPassword,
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
    handleToggleMfa,
    handleMfaVerified,
    handleConfirmDisableMfa,
    isSignatureModalOpen,
    isRemovingSignature,
    currentSignatureUrl,
    onSignatureSaved,
    handleRemoveSignature,
    handleSave,
  };
}
