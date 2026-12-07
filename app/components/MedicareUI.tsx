import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import {
  MedicareColors,
  MedicareElevation,
  MedicareFonts,
  MedicareRadius,
  MedicareSpacing,
  MedicareTypography,
} from '../theme/medicareTheme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'small' | 'medium' | 'large';

interface MedicareButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  leftBadge?: string;
  leftBadgeColor?: string;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export const MedicareButton: React.FC<MedicareButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  leftBadge,
  leftBadgeColor,
  style,
  accessibilityLabel,
}) => {
  const isDisabled = disabled || loading;

  const sizeStyles: Record<ButtonSize, { minHeight: number; pv: number; ph: number; fontSize: number }> = {
    small: { minHeight: 38, pv: 8, ph: 14, fontSize: 13 },
    medium: { minHeight: 44, pv: 10, ph: 18, fontSize: 14.5 },
    large: { minHeight: 48, pv: 12, ph: 24, fontSize: 15 },
  };
  const dim = sizeStyles[size];

  const getContainerStyle = (pressed: boolean): ViewStyle => {
    if (isDisabled) {
      return {
        backgroundColor: MedicareColors.disabledBg,
        borderColor: 'transparent',
        borderWidth: 0,
      };
    }

    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: pressed ? MedicareColors.surfaceTintActive : MedicareColors.surface,
          borderColor: MedicareColors.borderInput,
          borderWidth: 1.5,
        };
      case 'ghost':
        return {
          backgroundColor: pressed ? MedicareColors.surfaceTintActive : 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
        };
      case 'destructive':
        return {
          backgroundColor: pressed ? MedicareColors.errorActive : MedicareColors.error,
          borderColor: 'transparent',
          borderWidth: 0,
        };
      case 'primary':
      default:
        return {
          backgroundColor: pressed ? MedicareColors.primaryActive : MedicareColors.primary,
          borderColor: 'transparent',
          borderWidth: 0,
        };
    }
  };

  const textColor = isDisabled
    ? MedicareColors.disabledText
    : variant === 'secondary'
      ? MedicareColors.textPrimary
      : variant === 'ghost'
        ? MedicareColors.primary
        : '#FFFFFF';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.buttonBase,
        {
          minHeight: dim.minHeight,
          paddingVertical: dim.pv,
          paddingHorizontal: dim.ph,
        },
        getContainerStyle(pressed),
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.buttonContent}>
          {leftBadge ? (
            <View
              style={[
                styles.buttonBadge,
                {
                  backgroundColor: leftBadgeColor ?? MedicareColors.surfaceTint,
                },
              ]}
            >
              <Text
                style={[
                  styles.buttonBadgeText,
                  { color: leftBadgeColor ? '#FFFFFF' : MedicareColors.primary },
                ]}
              >
                {leftBadge}
              </Text>
            </View>
          ) : null}
          <Text
            numberOfLines={1}
            style={[styles.buttonText, { color: textColor, fontSize: dim.fontSize }]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

interface MedicareCardProps {
  children: React.ReactNode;
  elevated?: boolean;
  style?: ViewStyle;
}

export const MedicareCard: React.FC<MedicareCardProps> = ({ children, elevated = false, style }) => {
  return (
    <View
      style={[
        styles.cardBase,
        elevated ? MedicareElevation.medium : MedicareElevation.subtle,
        style,
      ]}
    >
      {children}
    </View>
  );
};

interface MedicareInputProps extends TextInputProps {
  label: string;
  required?: boolean;
  helperText?: string;
  errorText?: string;
  disabled?: boolean;
  rightElement?: React.ReactNode;
}

export const MedicareInput: React.FC<MedicareInputProps> = ({
  label,
  required = false,
  helperText,
  errorText,
  disabled = false,
  rightElement,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(errorText);

  const ringColor = hasError
    ? 'rgba(220, 38, 38, 0.16)'
    : focused
      ? 'rgba(0, 119, 182, 0.16)'
      : 'transparent';

  const borderColor = disabled
    ? MedicareColors.border
    : hasError
      ? MedicareColors.error
      : focused
        ? MedicareColors.primary
        : MedicareColors.borderInput;

  return (
    <View style={styles.inputWrapper}>
      <Text style={styles.inputLabel}>
        {label}
        {required ? <Text style={styles.requiredAsterisk}> *</Text> : null}
      </Text>

      <View style={[styles.inputHalo, { borderColor: ringColor }]}>
        <View
          style={[
            styles.inputContainer,
            {
              borderColor,
              backgroundColor: disabled ? MedicareColors.surfaceMuted : MedicareColors.surface,
              opacity: disabled ? 0.6 : 1,
            },
          ]}
        >
          <TextInput
            editable={!disabled}
            placeholderTextColor={MedicareColors.textMuted}
            style={[styles.textInput, style]}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            {...rest}
          />
          {rightElement ? <View style={styles.inputRight}>{rightElement}</View> : null}
        </View>
      </View>

      {hasError ? (
        <Text style={styles.errorHelperText} accessibilityLiveRegion="polite">
          {'\u26A0'} {errorText}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

export type StatusTone = 'success' | 'warning' | 'info' | 'error';

interface StatusChipProps {
  label: string;
  tone: StatusTone;
  icon?: string;
}

const CHIP_PALETTE: Record<StatusTone, { bg: string; text: string; border: string; defaultIcon: string }> = {
  success: {
    bg: MedicareColors.successBg,
    text: MedicareColors.success,
    border: MedicareColors.successBorder,
    defaultIcon: '\u2713',
  },
  warning: {
    bg: MedicareColors.warningBg,
    text: MedicareColors.warning,
    border: MedicareColors.warningBorder,
    defaultIcon: '\u26A0',
  },
  info: {
    bg: MedicareColors.infoBg,
    text: MedicareColors.info,
    border: MedicareColors.infoBorder,
    defaultIcon: '\u2139',
  },
  error: {
    bg: MedicareColors.errorBg,
    text: MedicareColors.error,
    border: MedicareColors.errorBorder,
    defaultIcon: '!',
  },
};

export const StatusChip: React.FC<StatusChipProps> = ({ label, tone, icon }) => {
  const palette = CHIP_PALETTE[tone];
  return (
    <View
      style={[
        styles.statusChip,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
    >
      <Text style={[styles.statusChipText, { color: palette.text }]}>
        {icon ?? palette.defaultIcon} {label}
      </Text>
    </View>
  );
};

interface AlertBannerProps {
  tone: StatusTone;
  title: string;
  message: string;
  onDismiss?: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ tone, title, message, onDismiss }) => {
  const palette = CHIP_PALETTE[tone];
  return (
    <View
      style={[
        styles.alertBanner,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
      accessibilityRole="alert"
    >
      <View style={styles.alertBody}>
        <Text style={[styles.alertTitle, { color: palette.text }]}>
          {palette.defaultIcon} {title}
        </Text>
        <Text style={styles.alertMessage}>{message}</Text>
      </View>
      {onDismiss ? (
        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Tutup notifikasi"
          style={styles.alertDismissBtn}
        >
          <Text style={[styles.alertDismissText, { color: palette.text }]}>Tutup</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

interface MedicareCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  disabled?: boolean;
}

export const MedicareCheckbox: React.FC<MedicareCheckboxProps> = ({
  checked,
  onToggle,
  label,
  disabled = false,
}) => {
  return (
    <Pressable
      onPress={onToggle}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      style={styles.checkboxRow}
    >
      <View
        style={[
          styles.checkboxBox,
          {
            backgroundColor: disabled
              ? MedicareColors.surfaceMuted
              : checked
                ? MedicareColors.primary
                : MedicareColors.surface,
            borderColor: checked ? MedicareColors.primary : MedicareColors.borderInput,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        {checked ? <Text style={styles.checkboxMark}>{'\u2713'}</Text> : null}
      </View>
      <Text style={styles.checkboxLabel}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  buttonBase: {
    borderRadius: MedicareRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: MedicareSpacing.sm,
  },
  buttonBadge: {
    width: 22,
    height: 22,
    borderRadius: MedicareRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonBadgeText: {
    fontFamily: MedicareFonts.headline,
    fontSize: 12,
    fontWeight: '700',
  },
  buttonText: {
    fontFamily: MedicareFonts.headline,
    fontWeight: '600',
  },
  cardBase: {
    backgroundColor: MedicareColors.surface,
    borderWidth: 1,
    borderColor: MedicareColors.border,
    borderRadius: MedicareRadius.md,
    padding: 18,
  },
  inputWrapper: {
    marginBottom: 12,
  },
  inputLabel: {
    fontFamily: MedicareFonts.body,
    fontSize: 13.5,
    fontWeight: '600',
    color: MedicareColors.textPrimary,
    marginBottom: 5,
  },
  requiredAsterisk: {
    color: MedicareColors.error,
    fontWeight: '700',
  },
  inputHalo: {
    borderWidth: 2,
    borderRadius: MedicareRadius.md + 2,
    padding: 1,
  },
  inputContainer: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: MedicareRadius.md,
    paddingHorizontal: 12,
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    fontFamily: MedicareFonts.body,
    fontSize: 15,
    color: MedicareColors.textPrimary,
    paddingVertical: 6,
  },
  inputRight: {
    marginLeft: MedicareSpacing.sm,
  },
  helperText: {
    fontFamily: MedicareFonts.body,
    fontSize: 12.5,
    fontWeight: '400',
    color: MedicareColors.textSecondary,
    marginTop: 4,
    lineHeight: 17,
  },
  errorHelperText: {
    fontFamily: MedicareFonts.body,
    fontSize: 12.5,
    fontWeight: '500',
    color: MedicareColors.error,
    marginTop: 4,
    lineHeight: 17,
  },
  statusChip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: MedicareRadius.sm,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  statusChipText: {
    fontFamily: MedicareFonts.body,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  alertBanner: {
    borderWidth: 1,
    borderRadius: MedicareRadius.md,
    padding: 12,
    marginBottom: MedicareSpacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: MedicareSpacing.sm,
  },
  alertBody: {
    flex: 1,
  },
  alertTitle: {
    fontFamily: MedicareFonts.headline,
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  alertMessage: {
    ...MedicareTypography.bodySmall,
    color: MedicareColors.textPrimary,
  },
  alertDismissBtn: {
    minHeight: 36,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  alertDismissText: {
    fontFamily: MedicareFonts.headline,
    fontSize: 12.5,
    fontWeight: '700',
  },
  checkboxRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: MedicareSpacing.md,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderRadius: MedicareRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxMark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
  checkboxLabel: {
    flex: 1,
    marginLeft: 10,
    fontFamily: MedicareFonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: MedicareColors.textPrimary,
  },
});
