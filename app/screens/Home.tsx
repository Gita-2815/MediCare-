import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { reload, sendEmailVerification, signOut } from 'firebase/auth';
import { FIREBASE_AUTH } from '../../FirebaseConfig';
import {
  AlertBanner,
  MedicareButton,
  MedicareCard,
  StatusChip,
} from '../components/MedicareUI';
import {
  MedicareColors,
  MedicareFonts,
  MedicareLayout,
  MedicareRadius,
  MedicareSpacing,
  MedicareTypography,
} from '../theme/medicareTheme';
import { DetailSection, InsideStackParamList } from '../types/navigation';
import { formatFirebaseAuthError, getAuthProviderLabel } from '../utils/firebaseErrors';

type Props = NativeStackScreenProps<InsideStackParamList, 'home'>;

const Home: React.FC<Props> = ({ navigation }) => {
  const [, setRefreshTick] = useState(0);
  const [loadingAction, setLoadingAction] = useState(false);
  const [banner, setBanner] = useState<{
    tone: 'success' | 'error' | 'info' | 'warning';
    title: string;
    message: string;
  } | null>(null);

  const user = FIREBASE_AUTH.currentUser;
  const displayName =
    user?.displayName || (user?.isAnonymous ? 'Pasien Tamu' : 'Pengguna MediCare+');
  const providerLabel = user
    ? getAuthProviderLabel(user.providerData, user.isAnonymous)
    : 'Firebase Auth';
  const medicalRecordNumber = user
    ? `RM-${user.uid.slice(0, 8).toUpperCase()}`
    : 'RM-00000000';

  const handleResendVerification = async () => {
    const currentUser = FIREBASE_AUTH.currentUser;
    if (!currentUser) return;

    setLoadingAction(true);
    try {
      await sendEmailVerification(currentUser);
      setBanner({
        tone: 'success',
        title: 'Email Verifikasi Terkirim',
        message: `Tautan verifikasi dikirim ke ${currentUser.email}.`,
      });
    } catch (error) {
      setBanner({
        tone: 'error',
        title: 'Gagal Mengirim Verifikasi',
        message: formatFirebaseAuthError(error),
      });
    } finally {
      setLoadingAction(false);
    }
  };

  const handleRefreshUser = async () => {
    const currentUser = FIREBASE_AUTH.currentUser;
    if (!currentUser) return;

    setLoadingAction(true);
    try {
      await reload(currentUser);
      setRefreshTick((tick) => tick + 1);
      setBanner({
        tone: currentUser.emailVerified ? 'success' : 'info',
        title: 'Status Sesi Diperbarui',
        message: currentUser.emailVerified
          ? 'Email Anda kini telah terverifikasi.'
          : 'Email masih berstatus belum terverifikasi.',
      });
    } catch (error) {
      setBanner({
        tone: 'error',
        title: 'Gagal Memuat Ulang Sesi',
        message: formatFirebaseAuthError(error),
      });
    } finally {
      setLoadingAction(false);
    }
  };

  const handleLogout = async () => {
    setLoadingAction(true);
    try {
      await signOut(FIREBASE_AUTH);
    } catch (error) {
      setBanner({
        tone: 'error',
        title: 'Gagal Keluar',
        message: formatFirebaseAuthError(error),
      });
      setLoadingAction(false);
    }
  };

  const openDetail = (section: DetailSection) => {
    navigation.navigate('detail', { section });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.innerContainer}>
        {/* Identity Card */}
        <MedicareCard elevated style={styles.heroCard}>
          <View style={styles.chipRow}>
            <StatusChip label={providerLabel} tone="info" icon={'\u2695'} />
            {user?.isAnonymous ? (
              <StatusChip label="AKSES TAMU" tone="warning" />
            ) : user?.emailVerified ? (
              <StatusChip label="TERVERIFIKASI" tone="success" />
            ) : (
              <StatusChip label="BELUM VERIFIKASI" tone="warning" />
            )}
          </View>

          <Text style={[MedicareTypography.headline, styles.greeting]}>{displayName}</Text>
          <Text style={MedicareTypography.bodySmall}>
            {user?.email ?? 'Sesi tamu sementara tanpa alamat email'}
          </Text>

          <View style={styles.recordBox}>
            <View style={styles.recordCol}>
              <Text style={MedicareTypography.overline}>NO. REKAM MEDIS</Text>
              <Text style={MedicareTypography.code}>{medicalRecordNumber}</Text>
            </View>
            <View style={styles.recordDivider} />
            <View style={styles.recordCol}>
              <Text style={MedicareTypography.overline}>STATUS PORTAL</Text>
              <Text style={[MedicareTypography.code, { color: MedicareColors.success }]}>AKTIF</Text>
            </View>
          </View>
        </MedicareCard>

        {banner ? (
          <AlertBanner
            tone={banner.tone}
            title={banner.title}
            message={banner.message}
            onDismiss={() => setBanner(null)}
          />
        ) : null}

        {/* Email Verification Card (only for non-anonymous unverified users) */}
        {user && !user.isAnonymous && !user.emailVerified ? (
          <MedicareCard style={styles.verifyCard}>
            <Text style={[MedicareTypography.subhead, styles.verifyTitle]}>
              Verifikasi Email
            </Text>
            <Text style={[MedicareTypography.bodySmall, styles.verifyDesc]}>
              Verifikasi email Anda untuk memastikan keamanan akses portal klinis.
            </Text>
            <View style={styles.verifyActions}>
              <MedicareButton
                title="Kirim Ulang"
                variant="secondary"
                size="small"
                loading={loadingAction}
                onPress={handleResendVerification}
                style={styles.flexItem}
              />
              <MedicareButton
                title="Periksa Status"
                variant="primary"
                size="small"
                loading={loadingAction}
                onPress={handleRefreshUser}
                style={styles.flexItem}
              />
            </View>
          </MedicareCard>
        ) : null}

        {/* Navigation List */}
        <Text style={[MedicareTypography.overline, styles.sectionLabel]}>MENU PORTAL</Text>
        <MedicareCard style={styles.listCard}>
          <Pressable
            onPress={() => openDetail('auth-session')}
            style={({ pressed }) => [
              styles.listItem,
              styles.listItemBorder,
              pressed && styles.listItemPressed,
            ]}
            accessibilityRole="button"
          >
            <View style={styles.leadingBadge}>
              <Text style={styles.leadingBadgeText}>ID</Text>
            </View>
            <View style={styles.listTextWrap}>
              <Text style={styles.listTitle}>Detail Sesi Firebase Auth</Text>
              <Text style={styles.listSubtext}>UID, metode provider, dan waktu masuk</Text>
            </View>
            <Text style={styles.chevron}>{'>'}</Text>
          </Pressable>

          <Pressable
            onPress={() => openDetail('patient-record')}
            style={({ pressed }) => [
              styles.listItem,
              pressed && styles.listItemPressed,
            ]}
            accessibilityRole="button"
          >
            <View style={styles.leadingBadge}>
              <Text style={styles.leadingBadgeText}>RM</Text>
            </View>
            <View style={styles.listTextWrap}>
              <Text style={styles.listTitle}>Ringkasan Rekam Klinis</Text>
              <Text style={styles.listSubtext}>Tanda vital, kode ICD-10, dan catatan dosis</Text>
            </View>
            <Text style={styles.chevron}>{'>'}</Text>
          </Pressable>
        </MedicareCard>

        <View style={styles.logoutWrap}>
          <MedicareButton
            title="Keluar dari Akun"
            onPress={handleLogout}
            variant="destructive"
            size="medium"
            loading={loadingAction}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: MedicareColors.background,
  },
  scrollContent: {
    paddingHorizontal: MedicareLayout.screenPaddingHorizontal,
    paddingVertical: MedicareSpacing.lg,
    paddingBottom: MedicareSpacing.xxl,
  },
  innerContainer: {
    width: '100%',
    maxWidth: MedicareLayout.maxContentWidth,
    alignSelf: 'center',
  },
  heroCard: {
    marginBottom: MedicareSpacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: MedicareSpacing.sm,
    marginBottom: MedicareSpacing.sm,
  },
  greeting: {
    marginBottom: 2,
  },
  recordBox: {
    marginTop: MedicareSpacing.md,
    paddingTop: MedicareSpacing.md,
    borderTopWidth: 1,
    borderTopColor: MedicareColors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordCol: {
    flex: 1,
    gap: 3,
  },
  recordDivider: {
    width: 1,
    height: 32,
    backgroundColor: MedicareColors.border,
    marginHorizontal: MedicareSpacing.md,
  },
  verifyCard: {
    marginBottom: MedicareSpacing.md,
    backgroundColor: MedicareColors.warningBg,
    borderColor: MedicareColors.warningBorder,
  },
  verifyTitle: {
    color: MedicareColors.warning,
    marginBottom: 4,
  },
  verifyDesc: {
    color: MedicareColors.textPrimary,
    marginBottom: MedicareSpacing.md,
  },
  verifyActions: {
    flexDirection: 'row',
    gap: MedicareSpacing.sm,
  },
  flexItem: {
    flex: 1,
  },
  sectionLabel: {
    color: MedicareColors.textSecondary,
    marginTop: MedicareSpacing.xs,
    marginBottom: MedicareSpacing.sm,
  },
  listCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: MedicareSpacing.lg,
  },
  listItem: {
    minHeight: 58,
    paddingVertical: 12,
    paddingHorizontal: MedicareSpacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: MedicareSpacing.md,
    backgroundColor: MedicareColors.surface,
  },
  listItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: MedicareColors.border,
  },
  listItemPressed: {
    backgroundColor: MedicareColors.surfaceTintActive,
  },
  leadingBadge: {
    width: 34,
    height: 34,
    borderRadius: MedicareRadius.md,
    backgroundColor: MedicareColors.surfaceTint,
    borderWidth: 1,
    borderColor: MedicareColors.infoBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadingBadgeText: {
    fontFamily: MedicareFonts.headline,
    fontSize: 12,
    fontWeight: '700',
    color: MedicareColors.primary,
  },
  listTextWrap: {
    flex: 1,
  },
  listTitle: {
    fontFamily: MedicareFonts.headline,
    fontSize: 14.5,
    fontWeight: '600',
    color: MedicareColors.textPrimary,
  },
  listSubtext: {
    fontFamily: MedicareFonts.body,
    fontSize: 12.5,
    color: MedicareColors.textSecondary,
    marginTop: 2,
  },
  chevron: {
    fontSize: 16,
    fontWeight: '600',
    color: MedicareColors.primary,
  },
  logoutWrap: {
    marginTop: MedicareSpacing.xs,
  },
});
