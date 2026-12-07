import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from 'firebase/auth';
import { FIREBASE_AUTH } from '../../FirebaseConfig';
import {
  AlertBanner,
  MedicareButton,
  MedicareCard,
  MedicareCheckbox,
  MedicareInput,
} from '../components/MedicareUI';
import {
  MedicareColors,
  MedicareFonts,
  MedicareLayout,
  MedicareSpacing,
  MedicareTypography,
} from '../theme/medicareTheme';
import { AuthStackParamList } from '../types/navigation';
import { formatFirebaseAuthError } from '../utils/firebaseErrors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register: React.FC<Props> = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [nameError, setNameError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [formAlert, setFormAlert] = useState<{ title: string; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    let valid = true;
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 3) {
      setNameError('Nama lengkap minimal terdiri dari 3 karakter.');
      valid = false;
    } else {
      setNameError(undefined);
    }

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Masukkan alamat email yang valid.');
      valid = false;
    } else {
      setEmailError(undefined);
    }

    if (password.length < 6) {
      setPasswordError('Kata sandi minimal 6 karakter.');
      valid = false;
    } else {
      setPasswordError(undefined);
    }

    if (confirmPassword !== password) {
      setConfirmError('Konfirmasi kata sandi tidak cocok.');
      valid = false;
    } else {
      setConfirmError(undefined);
    }

    if (!acceptedTerms) {
      setFormAlert({
        title: 'Persetujuan Diperlukan',
        message: 'Harap centang persetujuan Kebijakan Privasi MediCare+ sebelum mendaftar.',
      });
      valid = false;
    }

    return valid;
  };

  const handleRegister = async () => {
    setFormAlert(null);
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(
        FIREBASE_AUTH,
        email.trim(),
        password
      );

      await updateProfile(credential.user, {
        displayName: fullName.trim(),
      });

      try {
        await sendEmailVerification(credential.user);
      } catch {
        // Verification email rate limit should not block sign-up
      }
    } catch (error) {
      setFormAlert({
        title: 'Pendaftaran Akun Gagal',
        message: formatFirebaseAuthError(error),
      });
    } finally {
      setLoading(false);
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
            <Pressable
              onPress={() => navigation.goBack()}
              disabled={loading}
              style={styles.backNavBtn}
              accessibilityRole="button"
            >
              <Text style={styles.backNavText}>{'\u2190'} Kembali ke Masuk</Text>
            </Pressable>

            <View style={styles.headerBlock}>
              <Text style={MedicareTypography.headline}>Buat Akun MediCare+</Text>
              <Text style={[MedicareTypography.bodySmall, styles.subtitle]}>
                Lengkapi data diri Anda untuk membuat akun portal pasien.
              </Text>
            </View>

            {formAlert ? (
              <AlertBanner
                tone="error"
                title={formAlert.title}
                message={formAlert.message}
                onDismiss={() => setFormAlert(null)}
              />
            ) : null}

            <MedicareCard elevated>
              <MedicareInput
                label="Nama Lengkap"
                required
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  if (nameError) setNameError(undefined);
                }}
                placeholder="Contoh: Budi Santoso"
                autoCapitalize="words"
                errorText={nameError}
                disabled={loading}
              />

              <MedicareInput
                label="Alamat Email"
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
                errorText={emailError}
                helperText="Email verifikasi akan dikirim otomatis setelah pendaftaran."
                disabled={loading}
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
                secureTextEntry
                autoCapitalize="none"
                errorText={passwordError}
                disabled={loading}
              />

              <MedicareInput
                label="Konfirmasi Kata Sandi"
                required
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (confirmError) setConfirmError(undefined);
                }}
                placeholder="Ulangi kata sandi"
                secureTextEntry
                autoCapitalize="none"
                errorText={confirmError}
                disabled={loading}
              />

              <MedicareCheckbox
                checked={acceptedTerms}
                onToggle={() => setAcceptedTerms((prev) => !prev)}
                label="Saya menyetujui Kebijakan Privasi & Keamanan Data MediCare+."
                disabled={loading}
              />

              <MedicareButton
                title="Daftarkan Akun"
                onPress={handleRegister}
                variant="primary"
                size="medium"
                loading={loading}
                disabled={loading}
              />
            </MedicareCard>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Register;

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
    paddingVertical: MedicareSpacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: MedicareLayout.maxContentWidth,
    alignSelf: 'center',
  },
  backNavBtn: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
    marginBottom: MedicareSpacing.xs,
  },
  backNavText: {
    fontFamily: MedicareFonts.headline,
    fontSize: 13.5,
    fontWeight: '600',
    color: MedicareColors.primary,
  },
  headerBlock: {
    marginBottom: MedicareSpacing.md,
  },
  subtitle: {
    marginTop: 4,
  },
});
