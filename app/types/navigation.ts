export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DetailSection = 'auth-session' | 'patient-record';

export type InsideStackParamList = {
  home: undefined;
  detail: { section?: DetailSection } | undefined;
};
