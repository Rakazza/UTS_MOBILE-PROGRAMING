import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, ActivityIndicator, StatusBar, Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';
import { useActivities } from '../context/ActivitiesContext';
import { getWeatherByCoords } from '../services/weatherService';
import { evaluateDecision } from '../services/decisionService';
import { WEATHER_ICON_MAP } from '../constants/weatherRules';
import Toast from '../components/Toast';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { activities, saveDecision } = useActivities();
  const [weather, setWeather] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') =>
    setToast({ visible: true, message, type });

  const fetchWeather = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Lokasi', 'Izinkan akses lokasi untuk cek cuaca.');
        setLoading(false);
        setRefreshing(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const w = await getWeatherByCoords(loc.coords.latitude, loc.coords.longitude);
      setWeather(w);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchWeather(); }, [fetchWeather]);

  useEffect(() => {
    if (weather && activities.length > 0) {
      const results = activities.map(act => ({
        activity: act,
        ...evaluateDecision(act, weather),
      }));
      setDecisions(results);
    } else {
      setDecisions([]);
    }
  }, [activities, weather]);

  const onRefresh = () => { setRefreshing(true); fetchWeather(); };

  const handleSaveDecision = (item, manualDecision) => {
    saveDecision({
      activityId: item.activity.id,
      activityName: item.activity.name,
      activityIcon: item.activity.icon,
      decision: manualDecision || item.decision,
      reasons: item.reasons,
      weatherSnapshot: weather,
      date: new Date().toISOString().split('T')[0],
    }).catch(() => {});

    showToast(
      manualDecision === 'GO' ? `✅ ${item.activity.name}: GO disimpan!` : `❌ ${item.activity.name}: NO disimpan!`,
      manualDecision === 'GO' ? 'success' : 'error'
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Mengambil cuaca & aktivitas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#6366F1"
          />
        }
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>
              Halo, {user?.displayName?.split(' ')[0] || 'Kamu'} 👋
            </Text>
            <Text style={styles.subGreeting}>Yuk cek kondisi hari ini</Text>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Keluar</Text>
          </TouchableOpacity>
        </View>

        {/* Weather Card */}
        {weather && (
          <View style={styles.weatherCard}>
            <View style={styles.weatherTop}>
              <View>
                <View style={styles.cityRow}>
                  <View style={styles.cityDot} />
                  <Text style={styles.cityName}>{weather.city}</Text>
                </View>
                <Text style={styles.tempText}>{weather.temp}°</Text>
                <Text style={styles.weatherDesc}>{weather.description}</Text>
                <Text style={styles.feelsLike}>Terasa seperti {weather.feelsLike}°C</Text>
              </View>
              <Text style={styles.weatherEmoji}>
                {WEATHER_ICON_MAP[weather.condition] || '🌡️'}
              </Text>
            </View>

            <View style={styles.weatherStats}>
              {[
                { label: 'Lembab', value: `${weather.humidity}%` },
                { label: 'Angin', value: `${weather.windSpeed} km/h` },
                { label: 'Hujan', value: `${weather.rain} mm` },
              ].map(({ label, value }) => (
                <View style={styles.wStat} key={label}>
                  <Text style={styles.wStatVal}>{value}</Text>
                  <Text style={styles.wStatLabel}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Decision List */}
        <Text style={styles.sectionTitle}>AKTIVITAS HARI INI</Text>

        {decisions.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>⚡</Text>
            <Text style={styles.emptyText}>Belum ada aktivitas.</Text>
            <Text style={styles.emptySubText}>Tambah di tab Aktivitas!</Text>
          </View>
        ) : (
          decisions.map((item) => (
            <View
              key={item.activity.id}
              style={[
                styles.decisionCard,
                item.decision === 'GO' ? styles.cardGo : styles.cardNo,
              ]}
            >
              <View style={styles.decisionLeft}>
                <Text style={styles.actIcon}>{item.activity.icon}</Text>
                <View style={styles.actInfo}>
                  <Text style={styles.actName}>{item.activity.name}</Text>
                  <Text style={styles.actReason}>{item.reasons[0]}</Text>
                </View>
              </View>

              <View style={styles.decisionRight}>
                {/* Badge Rekomendasi */}
                <View style={[
                  styles.goBadge,
                  item.decision === 'GO' ? styles.badgeGo : styles.badgeNo,
                ]}>
                  <Text style={[
                    styles.badgeText,
                    item.decision === 'GO' ? styles.badgeTextGo : styles.badgeTextNo,
                  ]}>
                    Rek: {item.decision}
                  </Text>
                </View>

                {/* Tombol GO / NO */}
                <View style={styles.actionBtns}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.btnGo]}
                    onPress={() => handleSaveDecision(item, 'GO')}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.btnGoText}>GO ✅</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.btnNo]}
                    onPress={() => handleSaveDecision(item, 'NO')}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.btnNoText}>NO ❌</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}

        <Text style={styles.hint}>💡 Pilih GO atau NO untuk menyimpan ke riwayat</Text>
        <View style={{ height: 100 }} />
      </ScrollView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D1A' },
  center: {
    flex: 1, backgroundColor: '#0D0D1A',
    justifyContent: 'center', alignItems: 'center',
  },
  loadingText: { color: 'rgba(255,255,255,0.4)', marginTop: 12, fontSize: 13 },

  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
  },
  greeting: { fontSize: 22, fontWeight: '700', color: '#fff' },
  subGreeting: { fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 2 },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8,
  },
  logoutText: { color: 'rgba(255,255,255,0.5)', fontSize: 12 },

  weatherCard: {
    marginHorizontal: 20, marginBottom: 16,
    backgroundColor: 'rgba(99,102,241,0.12)',
    borderWidth: 0.5, borderColor: 'rgba(99,102,241,0.3)',
    borderRadius: 20, padding: 20,
  },
  weatherTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
  },
  cityRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  cityDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ade80' },
  cityName: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  tempText: {
    fontSize: 64, fontWeight: '800', color: '#fff',
    lineHeight: 70, letterSpacing: -2,
  },
  weatherDesc: {
    fontSize: 14, color: 'rgba(255,255,255,0.6)', textTransform: 'capitalize',
  },
  feelsLike: { fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 2 },
  weatherEmoji: { fontSize: 52, marginTop: 4 },

  weatherStats: {
    flexDirection: 'row', gap: 10, marginTop: 16,
    borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.08)', paddingTop: 16,
  },
  wStat: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12, padding: 10, alignItems: 'center',
  },
  wStatVal: { fontSize: 14, fontWeight: '600', color: '#fff' },
  wStatLabel: { fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 },

  summaryRow: {
    flexDirection: 'row', gap: 12,
    marginHorizontal: 20, marginBottom: 16,
  },
  summaryCard: {
    flex: 1, borderRadius: 14, padding: 14,
    alignItems: 'center', borderWidth: 0.5,
  },
  summaryGo: {
    backgroundColor: 'rgba(74,222,128,0.08)',
    borderColor: 'rgba(74,222,128,0.2)',
  },
  summaryNo: {
    backgroundColor: 'rgba(248,113,113,0.08)',
    borderColor: 'rgba(248,113,113,0.2)',
  },
  summaryNum: { fontSize: 28, fontWeight: '800', color: '#fff' },
  summaryLabel: { fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 },

  sectionTitle: {
    fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.3)',
    letterSpacing: 1.5, paddingHorizontal: 20, marginBottom: 10,
  },

  decisionCard: {
    marginHorizontal: 20, marginBottom: 10, borderRadius: 16,
    padding: 14, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', borderWidth: 0.5,
  },
  cardGo: {
    backgroundColor: 'rgba(74,222,128,0.07)',
    borderColor: 'rgba(74,222,128,0.2)',
  },
  cardNo: {
    backgroundColor: 'rgba(248,113,113,0.07)',
    borderColor: 'rgba(248,113,113,0.2)',
  },
  decisionLeft: {
    flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1,
  },
  actIcon: { fontSize: 28 },
  actInfo: { flex: 1 },
  actName: { fontSize: 14, fontWeight: '600', color: '#fff' },
  actReason: { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 3 },

  decisionRight: { alignItems: 'flex-end', gap: 8 },
  goBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
  badgeGo: { backgroundColor: 'rgba(74,222,128,0.15)' },
  badgeNo: { backgroundColor: 'rgba(248,113,113,0.15)' },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  badgeTextGo: { color: '#4ade80' },
  badgeTextNo: { color: '#f87171' },

  actionBtns: { flexDirection: 'row', gap: 6 },
  actionBtn: {
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 8, borderWidth: 0.5,
  },
  btnGo: {
    backgroundColor: 'rgba(74,222,128,0.1)',
    borderColor: 'rgba(74,222,128,0.3)',
  },
  btnGoText: { color: '#4ade80', fontSize: 11, fontWeight: '600' },
  btnNo: {
    backgroundColor: 'rgba(248,113,113,0.1)',
    borderColor: 'rgba(248,113,113,0.3)',
  },
  btnNoText: { color: '#f87171', fontSize: 11, fontWeight: '600' },

  emptyBox: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 36, marginBottom: 10 },
  emptyText: { fontSize: 15, color: 'rgba(255,255,255,0.5)', fontWeight: '500' },
  emptySubText: { fontSize: 13, color: 'rgba(255,255,255,0.3)', marginTop: 4 },

  hint: {
    textAlign: 'center', fontSize: 11,
    color: 'rgba(255,255,255,0.2)', marginTop: 8,
  },
});