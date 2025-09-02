// Common components for EyeShot application
export { LoadingSpinner, InlineSpinner, PageLoadingSpinner } from './loading-spinner';
export { ErrorMessage, InlineError, ErrorToast } from './error-message';
export { 
  ConfirmDialog, 
  DeleteConfirmDialog, 
  SaveConfirmDialog, 
  WarningConfirmDialog 
} from './confirm-dialog';
export { 
  StatCard, 
  PatientCountCard, 
  InjectionCountCard, 
  InsuranceCoverageCard, 
  RecentInjectionCard 
} from './stat-card';
export { EyeShotTabNavigation } from './tab-navigation';

// Type exports
export type { StatCardProps } from './stat-card';