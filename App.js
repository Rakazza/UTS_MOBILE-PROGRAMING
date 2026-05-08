import { useEffect } from 'react';
import { AuthProvider } from './src/context/AuthContext';
import { ActivitiesProvider } from './src/context/ActivitiesContext';
import Navigation from './src/navigation';
import {
  registerForPushNotifications,
  setupScheduledNotifications,
} from './src/services/notificationService';

export default function App() {
  useEffect(() => {
    const init = async () => {
      await registerForPushNotifications();
      await setupScheduledNotifications();
    };
    init();
  }, []);

  return (
    <AuthProvider>
      <ActivitiesProvider>
        <Navigation />
      </ActivitiesProvider>
    </AuthProvider>
  );
}