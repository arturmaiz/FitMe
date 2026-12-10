import { usePushDevice } from '../../hooks/usePushDevice';

/** Renders nothing; re-registers this browser's push subscription once per session. */
export const PushSync = () => {
  usePushDevice();
  return null;
};
