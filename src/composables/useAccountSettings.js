import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { fireSwal } from '@/utils/swal';
import { toast } from '@/utils/toast';
import {
  uploadAvatar,
  deleteSignature,
  changePassword,
  send2faSetupOtp,
  disable2fa,
  fetchMySecuritySummary,
} from '@/api/auth';
import { clearSignatureCache } from '@/utils/signatureUtils';
import { fetchAuthMediaBlobUrl, revokeAuthMediaUrl } from '@/utils/authMediaHelper';

export const STANDARD_NAME_EXTENSIONS = ['Jr.', 'Sr.', 'II', 'III', 'IV', 'V', 'MD', 'PhD', 'Engr.', 'Atty.'];

/**
 * Shared account settings composable for Admin, Director, Superadmin, Personnel, and User views.
 * Manages profile editing (with dirty tracking and role-aware username/email validation),
 * isolated password changes (with live strength checks), auto-saving email notifications,
 * avatar upload with isolated blob URL lifecycles, digital signature management,
 * 2FA setup/disable, and security session summary.
 */
export function useAccountSettings(authStore, { withSignature = false, getSuccessMessage = null } = {}) {
  const isPersonnel = computed(() => {
    const r = (authStore.user?.role || authStore.role || '').toLowerCase();
    return r === 'worker' || r === 'personnel';
  });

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

  const initialProfileSnapshot = ref('');

  const serializeProfile = () =>
    JSON.stringify({
      firstName: (form.value.firstName || '').trim(),
      lastName: (form.value.lastName || '').trim(),
      nameExtensionSelection: (form.value.nameExtensionSelection || '').trim(),
      customExtension: (form.value.customExtension || '').trim(),
      email: (form.value.email || '').trim(),
    });

  const isDirtyProfile = computed(() => {
    if (!initialProfileSnapshot.value) return false;
    return serializeProfile() !== initialProfileSnapshot.value;
  });

  const isSaving = ref(false);
  const isSavingPassword = ref(false);
  const isUpdatingEmailNotif = ref(false);
  const showOldPassword = ref(false);
  const showNewPassword = ref(false);
  const showConfirmPassword = ref(false);

  // Live password policy checks matching backend validate_strong_password()
  const passwordChecks = computed(() => {
    const pwd = form.value.password || '';
    const minLength = pwd.length >= 8 && pwd.length <= 64;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const score = [minLength, hasUpper, hasLower, hasNumber].filter(Boolean).length;
    let label = 'Too weak';
    if (score === 4 && pwd.length >= 12) label = 'Strong';
    else if (score === 4) label = 'Good';
    else if (score >= 2) label = 'Fair';
    return { minLength, hasUpper, hasLower, hasNumber, score, label };
  });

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
  const isRemoveSignatureModalOpen = ref(false);
  const isRemovingSignature = ref(false);
  const signatureTimestamp = ref(Date.now());
  const currentSignatureBlobUrl = ref(null);
  let sigFetchToken = 0;

  // Security summary state (active session + recent activity)
  const securitySummary = ref({ session: null, recent_activity: [] });
  const isLoadingSecurity = ref(false);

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

  const loadSecuritySummary = async () => {
    isLoadingSecurity.value = true;
    try {
      const res = await fetchMySecuritySummary();
      const data = res.data?.data || {};
      securitySummary.value = {
        session: data.session || null,
        recent_activity: Array.isArray(data.recent_activity) ? data.recent_activity : [],
      };
    } catch {
      // Non-blocking fallback
    } finally {
      isLoadingSecurity.value = false;
    }
  };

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
    form.value.email = isPersonnel.value ? (user.username || user.email || '') : (user.email || '');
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

    initialProfileSnapshot.value = serializeProfile();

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

  const openRemoveSignatureModal = () => {
    isRemoveSignatureModalOpen.value = true;
  };

  const confirmRemoveSignature = async () => {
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
      isRemoveSignatureModalOpen.value = false;
      toast.success('Official signature removed.');
    } catch (err) {
      console.error('Failed to remove signature:', err);
      toast.error('Failed to remove signature.');
    } finally {
      isRemovingSignature.value = false;
    }
  };

  const handleRemoveSignature = () => {
    openRemoveSignatureModal();
  };

  const handleToggleEmailNotifications = async () => {
    if (isUpdatingEmailNotif.value) return;
    const prev = form.value.emailNotificationsEnabled;
    const next = !prev;
    form.value.emailNotificationsEnabled = next;
    isUpdatingEmailNotif.value = true;
    try {
      const res = await authStore.updateProfile({
        email_notifications_enabled: next ? 1 : 0,
      });
      if (res?.success) {
        toast.success(next ? 'Email notifications enabled.' : 'Email notifications paused.');
      } else {
        form.value.emailNotificationsEnabled = prev;
        toast.error(res?.message || 'Failed to update email notification preference.');
      }
    } catch (err) {
      form.value.emailNotificationsEnabled = prev;
      toast.error(err.response?.data?.message || 'Failed to update email notification preference.');
    } finally {
      isUpdatingEmailNotif.value = false;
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

  const handleSaveProfile = async () => {
    const firstName = (form.value.firstName || '').trim();
    const lastName = (form.value.lastName || '').trim();

    if (!firstName || !lastName) {
      toast.error('First name and last name are required.');
      return;
    }

    const finalExtension =
      form.value.nameExtensionSelection === 'OTHER'
        ? (form.value.customExtension || '').trim()
        : (form.value.nameExtensionSelection || '').trim();

    const payload = {
      first_name: firstName,
      last_name: lastName,
      name_extension: finalExtension || null,
    };

    if (isPersonnel.value) {
      const rawUsername = (form.value.email || '').trim();
      if (!rawUsername || rawUsername.length < 3 || rawUsername.length > 50 || !/^[a-zA-Z0-9._-]+$/.test(rawUsername)) {
        toast.error('Username must be 3-50 characters and contain only letters, numbers, dots, hyphens, or underscores.');
        return;
      }
      const currentUsername = (authStore.user?.username || authStore.user?.email || '').trim();
      if (rawUsername !== currentUsername) {
        payload.username = rawUsername;
        payload.email = rawUsername;
      }
    } else {
      const cleanEmail = (form.value.email || '').trim().toLowerCase();
      const currentEmail = (authStore.user?.email || '').trim().toLowerCase();
      const emailChanged = cleanEmail !== currentEmail;
      if (emailChanged) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          toast.error('Please enter a valid email address.');
          return;
        }
        const pwdPrompt = await fireSwal({
          title: 'Confirm Email Change',
          text: 'Enter your current password to update your email address.',
          input: 'password',
          inputPlaceholder: 'Current password',
          showCancelButton: true,
          confirmButtonText: 'Confirm',
          confirmButtonColor: '#059669',
          cancelButtonColor: '#64748b',
        });
        if (!pwdPrompt.isConfirmed || !pwdPrompt.value) {
          return;
        }
        payload.email = cleanEmail;
        payload.current_password = pwdPrompt.value;
      }
    }

    isSaving.value = true;
    try {
      const result = await authStore.updateProfile(payload);
      if (result.success) {
        initialProfileSnapshot.value = serializeProfile();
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

  const handleChangePassword = async () => {
    if (!form.value.oldPassword) {
      toast.error('Please enter your current password.');
      return;
    }
    if (!form.value.password) {
      toast.error('Please enter your new password.');
      return;
    }
    const { minLength, hasUpper, hasLower, hasNumber } = passwordChecks.value;
    if (!minLength) {
      toast.error('New password must be between 8 and 64 characters.');
      return;
    }
    if (!hasUpper || !hasLower || !hasNumber) {
      toast.error('Password must include an uppercase letter, a lowercase letter, and a number.');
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

    isSavingPassword.value = true;
    try {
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
      toast.success('Password updated successfully! Previous sessions were signed out.');
      loadSecuritySummary();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.');
    } finally {
      isSavingPassword.value = false;
    }
  };

  // Backward-compatible combined save helper
  const handleSave = async () => {
    await handleSaveProfile();
    if (form.value.password || form.value.confirmPassword || form.value.oldPassword) {
      await handleChangePassword();
    }
  };

  return {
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
    isSignatureModalOpen,
    isRemoveSignatureModalOpen,
    isRemovingSignature,
    currentSignatureUrl,
    onSignatureSaved,
    openRemoveSignatureModal,
    confirmRemoveSignature,
    handleRemoveSignature,
    securitySummary,
    isLoadingSecurity,
    loadSecuritySummary,
    handleSaveProfile,
    handleChangePassword,
    handleSave,
  };
}
