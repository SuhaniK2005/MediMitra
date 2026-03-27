export type RootStackParamList = {
  Splash: undefined;
  RoleSelect: undefined;
  Login: { role: string };
  ResetPassword: undefined;
  ShopkeeperTabs: undefined;
  ShopkeeperDashboard: undefined;
  ScanScreen: undefined;
  ScanResult: { status: 'valid' | 'warning' | 'expired' };
  PushToPatient: undefined;
  PatientDashboard: undefined;
  DoseTracker: undefined;
  GuardianDashboard: undefined;
  SetReminder: { patientName: string; medId?: string };
  PrescriptionUpload: undefined;
  PatientHistory: undefined;
  GuardianHistory: undefined;
  Profile: undefined;
};
