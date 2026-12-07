import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as Facebook from 'expo-auth-session/providers/facebook';
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { FIREBASE_AUTH, OAUTH_CONFIG } from '../../FirebaseConfig';
import {
  AlertBanner,
  MedicareButton,
  MedicareCard,
  MedicareInput,
} from '../components/MedicareUI';
import {
  MedicareColors,
  MedicareElevation,
  MedicareFonts,
  MedicareLayout,
  MedicareRadius,
  MedicareSpacing,
  MedicareTypography,
} from '../theme/medicareTheme';
import { AuthStackParamList } from '../types/navigation';
import { formatFirebaseAuthError } from '../utils/firebaseErrors';

WebBrowser.maybeCompleteAuthSession();

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

interface AlertState {
  tone: 'error' | 'success' | 'info' | 'warning';
  title: string;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface OAuthButtonProps {
  disabled: boolean;
  onLoadingChange: (loading: boolean) => void;
  onAlert: (alert: AlertState) => void;
}

const ConfiguredGoogleButton: React.FC<OAuthButtonProps> = ({
  disabled,
  onLoadingChange,
  onAlert,
}) => {
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: OAUTH_CONFIG.googleWebClientId || undefined,
    androidClientId: OAUTH_CONFIG.googleAndroidClientId || undefined,
    iosClientId: OAUTH_CONFIG.googleIosClientId || undefined,
  });

  useEffect(() => {
    if (!response) return;
    if (response.type === 'success') {
      const idToken = response.params?.id_token ?? response.authentication?.idToken;
      if (!idToken) {
        onAlert({
          tone: 'error',
          title: 'Login Google Gagal',
          message: 'Tidak menerima kredensial ID dari Google. Periksa konfigurasi Client ID Anda.',
        });
        return;
      }

      onLoadingChange(true);
      const credential = GoogleAuthProvider.credential(idToken);
      signInWithCredential(FIREBASE_AUTH, credential)
        .catch((error) => {
          onAlert({
            tone: 'error',
            title: 'Login Google Gagal',
            message: formatFirebaseAuthError(error),
          });
        })
        .finally(() => onLoadingChange(false));
    } else if (response.type === 'error') {
      onAlert({
        tone: 'error',
        title: 'Login Google Dibatalkan',
        message: response.error?.message ?? 'Autentikasi Google tidak dapat diselesaikan.',
      });
    }
  }, [response, onAlert, onLoadingChange]);

  return (
    <MedicareButton
      title="Google"
      leftBadge="G"
      leftBadgeColor="#DB4437"
      variant="secondary"
      size="medium"
      disabled={disabled || !request}
      onPress={() => promptAsync()}
      style={styles.oauthHalfBtn}
    />
  );
};

const ConfiguredFacebookButton: React.FC<OAuthButtonProps> = ({
  disabled,
  onLoadingChange,
  onAlert,
}) => {
  const [request, response, promptAsync] = Facebook.useAuthRequest({
    clientId: OAUTH_CONFIG.facebookAppId,
  });

  useEffect(() => {
    if (!response) return;
    if (response.type === 'success') {
      const accessToken =
        response.authentication?.accessToken ?? response.params?.access_token;
      if (!accessToken) {
        onAlert({
          tone: 'error',
          title: 'Login Facebook Gagal',
          message: 'Tidak menerima sesi akses dari Facebook. Periksa konfigurasi App ID Anda.',
        });
        return;
      }

      onLoadingChange(true);
      const credential = FacebookAuthProvider.credential(accessToken);
      signInWithCredential(FIREBASE_AUTH, credential)
        .catch((error) => {
          onAlert({
            tone: 'error',
            title: 'Login Facebook Gagal',
            message: formatFirebaseAuthError(error),
          });
        })
        .finally(() => onLoadingChange(false));
    } else if (response.type === 'error') {
      onAlert({
        tone: 'error',
        title: 'Login Facebook Dibatalkan',
        message: response.error?.message ?? 'Autentikasi Facebook tidak dapat diselesaikan.',
      });
    }
  }, [response, onAlert, onLoadingChange]);

  return (
    <MedicareButton
      title="Facebook"
      leftBadge="f"
      leftBadgeColor="#1877F2"
      variant="secondary"
      size="medium"
      disabled={disabled || !request}
      onPress={() => promptAsync()}
      style={styles.oauthHalfBtn}
    />
  );
};

const Login: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [alert, setAlert] = useState<AlertState | null>(null);

  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGuest, setLoadingGuest] = useState(false);
  const [loadingOauth, setLoadingOauth] = useState(false);

  // Password reset modal state
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetEmailError, setResetEmailError] = useState<string | undefined>();
  const [loadingReset, setLoadingReset] = useState(false);

  const anyLoading = loadingEmail || loadingGuest || loadingOauth || loadingReset;

  const hasGoogleConfig = Boolean(
    OAUTH_CONFIG.googleWebClientId ||
      OAUTH_CONFIG.googleAndroidClientId ||
      OAUTH_CONFIG.googleIosClientId
  );
  const hasFacebookConfig = Boolean(OAUTH_CONFIG.facebookAppId);

  const validateLoginForm = (): boolean => {
    let valid = true;
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setEmailError('Alamat email wajib diisi.');
      valid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Format email tidak valid (contoh: nama@medicare.id).');
      valid = false;
    } else {
      setEmailError(undefined);
    }

    if (!password) {
      setPasswordError('Kata sandi wajib diisi.');
      valid = false;
    } else if (password.length < 6) {
      setPasswordError('Kata sandi minimal 6 karakter.');
      valid = false;
    } else {
      setPasswordError(undefined);
    }

    return valid;
  };

  const handleSignIn = async () => {
    setAlert(null);
    if (!validateLoginForm()) {
      return;
    }

    setLoadingEmail(true);
    try {
      await signInWithEmailAndPassword(FIREBASE_AUTH, email.trim(), password);
    } catch (error) {
      setAlert({
        tone: 'error',
        title: 'Gagal Masuk ke Portal',
        message: formatFirebaseAuthError(error),
      });
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleAnonymousSignIn = async () => {
    setAlert(null);
    setLoadingGuest(true);
    try {
      await signInAnonymously(FIREBASE_AUTH);
    } catch (error) {
      setAlert({
        tone: 'error',
        title: 'Akses Tamu Gagal',
        message: formatFirebaseAuthError(error),
      });
    } finally {
      setLoadingGuest(false);
    }
  };

  const openResetModal = () => {
    setResetEmail(email.trim());
    setResetEmailError(undefined);
    setResetModalVisible(true);
  };

  const handlePasswordReset = async () => {
    const trimmed = resetEmail.trim();
    if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
      setResetEmailError('Masukkan alamat email terdaftar yang valid.');
      return;
    }

    setResetEmailError(undefined);
    setLoadingReset(true);
    try {
      await sendPasswordResetEmail(FIREBASE_AUTH, trimmed);
      setResetModalVisible(false);
      setAlert({
        tone: 'success',
        title: 'Email Reset Terkirim',
        message: `Tautan pemulihan kata sandi telah dikirim ke ${trimmed}.`,
      });
    } catch (error) {
      setResetEmailError(formatFirebaseAuthError(error));
    } finally {
      setLoadingReset(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {/* Clean Compact Brand Header */}
            <View style={styles.brandHeader}>
              <View style={styles.logoBadge}>
                <Text style={styles.logoCross}>+</Text>
              </View>
              <Text style={MedicareTypography.headline}>MediCare+</Text>
              <Text style={[MedicareTypography.bodySmall, styles.brandSubtitle]}>
                Portal autentikasi pasien & layanan klinis
              </Text>
            </View>

            {alert ? (
              <AlertBanner
                tone={alert.tone}
                title={alert.title}
                message={alert.message}
                onDismiss={() => setAlert(null)}
              />
            ) : null}

            {/* Main Email/Password Card */}
            <MedicareCard elevated style={styles.mainCard}>
              <MedicareInput
                label="Email"
                required
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError(undefined);
                }}
                placeholder="nama@medicare.id"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="emailAddress"
                errorText={emailError}
                disabled={anyLoading}
              />

              <MedicareInput
                label="Kata Sandi"
                required
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError(undefined);
                }}
                placeholder="Minimal 6 karakter"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                textContentType="password"
                errorText={passwordError}
                disabled={anyLoading}
                rightElement={
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    style={styles.togglePasswordBtn}
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    <Text style={styles.togglePasswordText}>
                      {showPassword ? 'Tutup' : 'Lihat'}
                    </Text>
                  </Pressable>
                }
              />

              <View style={styles.forgotRow}>
                <Pressable
                  onPress={openResetModal}
                  disabled={anyLoading}
                  style={styles.forgotBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.forgotText}>Lupa kata sandi?</Text>
                </Pressable>
              </View>

              <MedicareButton
                title="Masuk"
                onPress={handleSignIn}
                variant="primary"
                size="medium"
                loading={loadingEmail}
                disabled={anyLoading}
              />

              <View style={styles.registerPromptRow}>
                <Text style={MedicareTypography.bodySmall}>Belum punya akun?</Text>
                <Pressable
                  onPress={() => navigation.navigate('Register')}
                  disabled={anyLoading}
                  style={styles.inlineLinkBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.inlineLinkText}>Daftar sekarang</Text>
                </Pressable>
              </View>
            </MedicareCard>

            {/* Compact OAuth Row */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ATAU MASUK DENGAN</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.oauthRow}>
              {hasGoogleConfig ? (
                <ConfiguredGoogleButton
                  disabled={anyLoading}
                  onLoadingChange={setLoadingOauth}
                  onAlert={setAlert}
                />
              ) : (
                <MedicareButton
                  title="Google"
                  leftBadge="G"
                  leftBadgeColor="#DB4437"
                  variant="secondary"
                  size="medium"
                  disabled={anyLoading}
                  onPress={() =>
                    setAlert({
                      tone: 'info',
                      title: 'Konfigurasi Google OAuth',
                      message:
                        'Isi googleWebClientId / googleAndroidClientId di FirebaseConfig.ts untuk membuka layar login akun Google secara langsung.',
                    })
                  }
                  style={styles.oauthHalfBtn}
                />
              )}

              {hasFacebookConfig ? (
                <ConfiguredFacebookButton
                  disabled={anyLoading}
                  onLoadingChange={setLoadingOauth}
                  onAlert={setAlert}
                />
              ) : (
                <MedicareButton
                  title="Facebook"
                  leftBadge="f"
                  leftBadgeColor="#1877F2"
                  variant="secondary"
                  size="medium"
                  disabled={anyLoading}
                  onPress={() =>
                    setAlert({
                      tone: 'info',
                      title: 'Konfigurasi Facebook OAuth',
                      message:
                        'Isi facebookAppId di FirebaseConfig.ts untuk membuka layar login akun Facebook secara langsung.',
                    })
                  }
                  style={styles.oauthHalfBtn}
                />
              )}
            </View>

            <View style={styles.guestWrap}>
              <MedicareButton
                title="Masuk sebagai Tamu (Anonymous)"
                variant="ghost"
                size="small"
                loading={loadingGuest}
                onPress={handleAnonymousSignIn}
                disabled={anyLoading}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Password Reset Modal */}
      <Modal
        visible={resetModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setResetModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, MedicareElevation.large]}>
            <Text style={MedicareTypography.subhead}>Reset Kata Sandi</Text>
            <Text style={[MedicareTypography.bodySmall, styles.modalDesc]}>
              Masukkan email terdaftar untuk menerima tautan pemulihan kata sandi.
            </Text>

            <MedicareInput
              label="Email Terdaftar"
              required
              value={resetEmail}
              onChangeText={(text) => {
                setResetEmail(text);
                if (resetEmailError) setResetEmailError(undefined);
              }}
              placeholder="nama@medicare.id"
              keyboardType="email-address"
              autoCapitalize="none"
              errorText={resetEmailError}
              disabled={loadingReset}
            />

            <View style={styles.modalActions}>
              <MedicareButton
                title="Batal"
                variant="ghost"
                size="medium"
                onPress={() => setResetModalVisible(false)}
                disabled={loadingReset}
                style={styles.modalActionItem}
              />
              <MedicareButton
                title="Kirim Tautan"
                variant="primary"
                size="medium"
                loading={loadingReset}
                onPress={handlePasswordReset}
                style={styles.modalActionItem}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Login;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: MedicareColors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: MedicareLayout.screenPaddingHorizontal,
    paddingVertical: MedicareSpacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: MedicareLayout.maxContentWidth,
    alignSelf: 'center',
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: MedicareSpacing.lg,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: MedicareRadius.lg,
    backgroundColor: MedicareColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: MedicareSpacing.sm,
  },
  logoCross: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '700',
    lineHeight: 27,
  },
  brandSubtitle: {
    marginTop: 2,
    textAlign: 'center',
  },
  mainCard: {
    marginBottom: MedicareSpacing.lg,
  },
  togglePasswordBtn: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  togglePasswordText: {
    fontFamily: MedicareFonts.headline,
    fontSize: 13,
    fontWeight: '600',
    color: MedicareColors.primary,
  },
  forgotRow: {
    alignItems: 'flex-end',
    marginTop: -6,
    marginBottom: MedicareSpacing.md,
  },
  forgotBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  forgotText: {
    fontFamily: MedicareFonts.headline,
    fontSize: 13,
    fontWeight: '600',
    color: MedicareColors.primary,
  },
  registerPromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: MedicareSpacing.md,
    paddingTop: MedicareSpacing.sm,
    borderTopWidth: 1,
    borderTopColor: MedicareColors.border,
  },
  inlineLinkBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  inlineLinkText: {
    fontFamily: MedicareFonts.headline,
    fontSize: 13.5,
    fontWeight: '700',
    color: MedicareColors.primary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: MedicareSpacing.sm,
    marginBottom: MedicareSpacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: MedicareColors.border,
  },
  dividerText: {
    ...MedicareTypography.overline,
    color: MedicareColors.textSecondary,
  },
  oauthRow: {
    flexDirection: 'row',
    gap: MedicareSpacing.sm,
  },
  oauthHalfBtn: {
    flex: 1,
  },
  guestWrap: {
    marginTop: MedicareSpacing.sm,
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: MedicareSpacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    backgroundColor: MedicareColors.surface,
    borderRadius: MedicareRadius.lg,
    borderWidth: 1,
    borderColor: MedicareColors.border,
    padding: MedicareSpacing.lg,
  },
  modalDesc: {
    marginTop: MedicareSpacing.xs,
    marginBottom: MedicareSpacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: MedicareSpacing.sm,
    marginTop: MedicareSpacing.xs,
  },
  modalActionItem: {
    flex: 1,
  },
});
