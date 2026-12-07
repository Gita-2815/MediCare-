/**
 * Maps Firebase Auth error codes to clear, non-ambiguous Indonesian messages.
 */
export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const fallback =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message?: unknown }).message ?? 'Terjadi kesalahan autentikasi.')
      : 'Terjadi kesalahan autentikasi.';

  switch (code) {
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/user-disabled':
      return 'Akun ini telah dinonaktifkan. Hubungi administrator MediCare+.';
    case 'auth/user-not-found':
      return 'Akun dengan email tersebut belum terdaftar.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email, kata sandi, atau kredensial OAuth tidak valid.';
    case 'auth/email-already-in-use':
      return 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan gagal. Silakan tunggu beberapa saat sebelum mencoba lagi.';
    case 'auth/network-request-failed':
      return 'Koneksi jaringan terputus. Periksa internet Anda dan coba lagi.';
    case 'auth/operation-not-allowed':
      return 'Metode autentikasi ini belum diaktifkan di Firebase Console (Authentication -> Sign-in method).';
    case 'auth/invalid-action-code':
      return 'Token atau kode verifikasi tidak valid atau sudah kedaluwarsa.';
    default:
      return fallback;
  }
}

/**
 * Returns a human-readable label for the signed-in Firebase Auth provider.
 */
export function getAuthProviderLabel(providerData: Array<{ providerId: string }>, isAnonymous: boolean): string {
  if (isAnonymous) {
    return 'Guest / Anonymous';
  }
  const primaryProvider = providerData[0]?.providerId;
  switch (primaryProvider) {
    case 'google.com':
      return 'Google Auth';
    case 'facebook.com':
      return 'Facebook Auth';
    case 'password':
      return 'Email & Password';
    case 'phone':
      return 'Phone Auth';
    default:
      return primaryProvider || 'Firebase Auth';
  }
}
