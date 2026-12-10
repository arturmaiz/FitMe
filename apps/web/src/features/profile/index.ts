// Public API of the `profile` feature. Other layers import from here only.
export { useProfile } from './api/profile.queries';
export type { Profile } from './api/profile.api';
export { HealthConsentCard } from './components/HealthConsentCard';
export { ProfilePage } from './pages/ProfilePage';
