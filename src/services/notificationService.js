import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export const registerForPushNotifications = async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        return null;
    }

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    if (!Device.isDevice) {
        return null;
    }

    try {
        const token = (await Notifications.getExpoPushTokenAsync()).data;
        return token;
    } catch (e) {
        return null;
    }
};

export const setupScheduledNotifications = async () => {
    try {
        const { status } = await Notifications.getPermissionsAsync();
        if (status !== 'granted') return;

        // 1. Notifikasi Awal (Muncul 5 detik setelah aplikasi dibuka)
        // Kita beri identifier agar jika app dibuka berulang kali, tidak spam
        await Notifications.scheduleNotificationAsync({
            identifier: 'initial-greeting',
            content: {
                title: "GoOrNo Siap Beraksi! 🚀",
                body: "Cek aktivitasmu sekarang dan lihat apa kata cuaca!",
                sound: true,
                priority: Notifications.AndroidNotificationPriority.MAX,
            },
            trigger: {
                seconds: 5,
                channelId: 'default'
            },
        });

        // 2. Notifikasi Rutin (Tiap 3 jam sekali)
        // Identifier memastikan hanya ada SATU jadwal rutin yang aktif
        await Notifications.scheduleNotificationAsync({
            identifier: 'periodic-reminder',
            content: {
                title: "Waktunya Cek Hari Ini! 🌤️",
                body: "Buka GoOrNo untuk melihat apakah cuaca hari ini cocok buat aktivitasmu!",
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
            },
            trigger: {
                seconds: 10800, // 3 Jam
                repeats: true,
                channelId: 'default'
            },
        });

        console.log('Notifications setup completed (Initial + Periodic)');
    } catch (e) {
        console.log('Error scheduling notifications:', e);
    }
};
