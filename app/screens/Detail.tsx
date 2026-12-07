import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FIREBASE_AUTH } from '../../FirebaseConfig';
import { MedicareButton, MedicareCard, StatusChip } from '../components/MedicareUI';
import {
  MedicareColors,
  MedicareFonts,
  MedicareLayout,
  MedicareRadius,
  MedicareSpacing,
  MedicareTypography,
} from '../theme/medicareTheme';
import { DetailSection, InsideStackParamList } from '../types/navigation';
import { getAuthProviderLabel } from '../utils/firebaseErrors';

type Props = NativeStackScreenProps<InsideStackParamList, 'detail'>;

interface DataRowProps {
  label: string;
  value: string;
  mono?: boolean;
  isLast?: boolean;
}

const DataRow: React.FC<DataRowProps> = ({ label, value, mono = false, isLast = false }) => (
  <View style={[styles.dataRow, isLast && styles.dataRowLast]}>
    <Text style={styles.dataLabel}>{label}</Text>
    <Text style={mono ? MedicareTypography.code : MedicareTypography.body} selectable>
      {value}
    </Text>
  </View>
);

const Detail: React.FC<Props> = ({ navigation, route }) => {
  const initialSection: DetailSection = route.params?.section ?? 'auth-session';
  const [section, setSection] = useState<DetailSection>(initialSection);

  const user = FIREBASE_AUTH.currentUser;
  const providerLabel = user
    ? getAuthProviderLabel(user.providerData, user.isAnonymous)
    : 'Tidak diketahui';
  const mrn = user ? `RM-${user.uid.slice(0, 8).toUpperCase()}` : 'RM-00000000';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.innerContainer}>
        {/* Compact Segmented Filter Chips */}
        <View style={styles.chipBar}>
          <Pressable
            onPress={() => setSection('auth-session')}
            style={[
              styles.filterChip,
              section === 'auth-session' && styles.filterChipSelected,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: section === 'auth-session' }}
          >
            <Text
              style={[
                styles.filterChipText,
                section === 'auth-session' && styles.filterChipTextSelected,
              ]}
            >
              Sesi Auth
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSection('patient-record')}
            style={[
              styles.filterChip,
              section === 'patient-record' && styles.filterChipSelected,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: section === 'patient-record' }}
          >
            <Text
              style={[
                styles.filterChipText,
                section === 'patient-record' && styles.filterChipTextSelected,
              ]}
            >
              Rekam Klinis
            </Text>
          </Pressable>
        </View>

        {section === 'auth-session' ? (
          <MedicareCard elevated>
            <View style={styles.cardHeader}>
              <Text style={MedicareTypography.subhead}>Metadata Autentikasi</Text>
              <StatusChip label={providerLabel} tone="info" />
            </View>

            <DataRow label="Firebase UID" value={user?.uid ?? '-'} mono />
            <DataRow label="No. Rekam Medis" value={mrn} mono />
            <DataRow label="Nama Tampilan" value={user?.displayName ?? 'Belum diatur'} />
            <DataRow label="Alamat Email" value={user?.email ?? 'Sesi Anonymous'} />
            <DataRow
              label="Verifikasi Email"
              value={
                user?.isAnonymous
                  ? 'Tidak Berlaku (Tamu)'
                  : user?.emailVerified
                    ? 'Terverifikasi'
                    : 'Belum Terverifikasi'
              }
            />
            <DataRow
              label="Waktu Pembuatan Akun"
              value={user?.metadata?.creationTime ?? '-'}
              mono
            />
            <DataRow
              label="Login Terakhir"
              value={user?.metadata?.lastSignInTime ?? '-'}
              mono
              isLast
            />
          </MedicareCard>
        ) : (
          <MedicareCard elevated>
            <View style={styles.cardHeader}>
              <Text style={MedicareTypography.subhead}>Ringkasan Pemeriksaan</Text>
              <StatusChip label="STABIL" tone="success" />
            </View>

            <DataRow label="No. Rekam Medis (MRN)" value={mrn} mono />
            <DataRow label="Kode Diagnosis (ICD-10)" value="Z00.0 - Pemeriksaan Medis Umum" mono />
            <DataRow label="Tekanan Darah" value="118 / 76 mmHg" mono />
            <DataRow label="Denyut Nadi" value="72 bpm" mono />
            <DataRow label="Suhu Tubuh" value="36.6 °C" mono />
            <DataRow label="Saturasi Oksigen (SpO2)" value="99 %" mono />
            <DataRow
              label="Catatan Resep / Dosis"
              value="Vitamin D3 1000 IU — 1x sehari sesudah makan"
              mono
              isLast
            />
          </MedicareCard>
        )}

        <View style={styles.backButtonWrap}>
          <MedicareButton
            title="Kembali ke Dashboard"
            variant="secondary"
            size="medium"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default Detail;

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
  chipBar: {
    flexDirection: 'row',
    gap: MedicareSpacing.sm,
    marginBottom: MedicareSpacing.md,
  },
  filterChip: {
    minHeight: 38,
    justifyContent: 'center',
    backgroundColor: MedicareColors.surfaceTint,
    borderWidth: 1,
    borderColor: MedicareColors.borderInput,
    borderRadius: MedicareRadius.full,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  filterChipSelected: {
    backgroundColor: MedicareColors.primary,
    borderColor: MedicareColors.primary,
  },
  filterChipText: {
    fontFamily: MedicareFonts.headline,
    fontSize: 13,
    fontWeight: '600',
    color: MedicareColors.textSecondary,
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: MedicareSpacing.sm,
    marginBottom: MedicareSpacing.sm,
    paddingBottom: MedicareSpacing.md,
    borderBottomWidth: 1,
    borderBottomColor: MedicareColors.border,
  },
  dataRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: MedicareColors.border,
    gap: 3,
  },
  dataRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  dataLabel: {
    fontFamily: MedicareFonts.body,
    fontSize: 11.5,
    fontWeight: '600',
    color: MedicareColors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  backButtonWrap: {
    marginTop: MedicareSpacing.lg,
  },
});
