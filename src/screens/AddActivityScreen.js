import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useActivities } from '../context/ActivitiesContext';
import { ACTIVITY_ICONS } from '../constants/weatherRules';
import Toast from '../components/Toast';

const CATEGORIES = ['olahraga', 'kerja', 'hobi', 'kewajiban', 'lainnya'];

export default function AddActivityScreen({ navigation }) {
  const { user } = useAuth();
  const { addActivity } = useActivities();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🏃');
  const [category, setCategory] = useState('olahraga');
  const [minTemp, setMinTemp] = useState('18');
  const [maxTemp, setMaxTemp] = useState('33');
  const [maxRain, setMaxRain] = useState('0');
  const [maxWind, setMaxWind] = useState('20');
  const [allowedConditions, setAllowedConditions] = useState(['Clear', 'Clouds']);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const showToast = (message, type = 'success') => setToast({ visible: true, message, type });

  const CONDITIONS = ['Clear', 'Clouds', 'Drizzle', 'Rain', 'Thunderstorm'];

  const toggleCondition = (cond) => {
    setAllowedConditions(prev =>
      prev.includes(cond) ? prev.filter(c => c !== cond) : [...prev, cond]

    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      showToast('Nama aktivitas wajib diisi', 'error');
      return;
    }
    if (allowedConditions.length === 0) {
      showToast('Pilih minimal 1 kondisi cuaca', 'error');
      return;
    }

    try {
      // Optimistic update handled in ActivitiesContext
      addActivity({
        name: name.trim(), icon, category,
        minTemp: Number(minTemp), maxTemp: Number(maxTemp),
        maxRain: Number(maxRain), maxWindSpeed: Number(maxWind),
        allowedConditions,
      }).catch(err => console.log('Add error:', err));

      showToast('Aktivitas tersimpan!', 'success');

      setTimeout(() => {
        navigation.goBack();
      }, 600);
    } catch (e) {
      showToast('Gagal menyimpan aktivitas', 'error');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Kembali</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Tambah Aktivitas</Text>
          <Text style={styles.subtitle}>Atur kondisi cuaca idealmu</Text>
        </View>

        <View style={styles.body}>
          {/* Nama */}
          <View style={styles.section}>
            <Text style={styles.label}>Nama Aktivitas</Text>
            <TextInput
              style={styles.input}
              placeholder="cth: Lari Pagi"
              placeholderTextColor="rgba(255,255,255,0.25)"
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Icon */}
          <View style={styles.section}>
            <Text style={styles.label}>Pilih Ikon</Text>
            <View style={styles.iconGrid}>
              {ACTIVITY_ICONS.map(ic => (
                <TouchableOpacity
                  key={ic}
                  style={[styles.iconOpt, icon === ic && styles.iconOptSelected]}
                  onPress={() => setIcon(ic)}
                >
                  <Text style={styles.iconText}>{ic}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Category */}
          <View style={styles.section}>
            <Text style={styles.label}>Kategori</Text>
            <View style={styles.categoryRow}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catBtn, category === cat && styles.catBtnSelected]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catText, category === cat && styles.catTextSelected]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Suhu */}
          <View style={styles.section}>
            <Text style={styles.label}>Rentang Suhu (°C)</Text>
            <View style={styles.rangeRow}>
              <View style={styles.rangeWrap}>
                <Text style={styles.rangeLabel}>Min</Text>
                <TextInput
                  style={styles.rangeInput}
                  value={minTemp}
                  onChangeText={setMinTemp}
                  keyboardType="numeric"
                  placeholder="18"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                />
              </View>
              <Text style={styles.rangeSep}>–</Text>
              <View style={styles.rangeWrap}>
                <Text style={styles.rangeLabel}>Max</Text>
                <TextInput
                  style={styles.rangeInput}
                  value={maxTemp}
                  onChangeText={setMaxTemp}
                  keyboardType="numeric"
                  placeholder="33"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                />
              </View>
            </View>
          </View>

          {/* Rain & Wind */}
          <View style={styles.section}>
            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Maks Hujan (mm)</Text>
                <TextInput
                  style={styles.input}
                  value={maxRain}
                  onChangeText={setMaxRain}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Maks Angin (km/h)</Text>
                <TextInput
                  style={styles.input}
                  value={maxWind}
                  onChangeText={setMaxWind}
                  keyboardType="numeric"
                  placeholder="20"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                />
              </View>
            </View>
          </View>

          {/* Kondisi Cuaca */}
          <View style={styles.section}>
            <Text style={styles.label}>Kondisi Cuaca yang OK</Text>
            <View style={styles.condRow}>
              {CONDITIONS.map(cond => {
                const selected = allowedConditions.includes(cond);
                return (
                  <TouchableOpacity
                    key={cond}
                    style={[styles.condBtn, selected && styles.condBtnSelected]}
                    onPress={() => toggleCondition(cond)}
                  >
                    <Text style={[styles.condText, selected && styles.condTextSelected]}>
                      {cond}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Save */}
          <TouchableOpacity
            style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.saveBtnText}>Simpan Aktivitas →</Text>
            }
          </TouchableOpacity>
        </View>
        <View style={{ height: 60 }} />
      </ScrollView>

      {/* Toast di root level supaya tampil sebagai overlay */}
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
  header: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 20 },
  backBtn: { marginBottom: 16 },
  backText: { color: 'rgba(255,255,255,0.4)', fontSize: 14 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.35)', marginTop: 4 },
  body: { paddingHorizontal: 20 },
  section: { marginBottom: 22 },
  label: {
    fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12,
    color: '#fff', fontSize: 14,
  },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconOpt: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center',
  },
  iconOptSelected: {
    backgroundColor: 'rgba(99,102,241,0.2)',
    borderColor: '#6366F1', borderWidth: 1.5,
  },
  iconText: { fontSize: 22 },
  categoryRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  catBtn: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)',
  },
  catBtnSelected: { backgroundColor: 'rgba(99,102,241,0.2)', borderColor: '#6366F1' },
  catText: { fontSize: 13, color: 'rgba(255,255,255,0.4)', textTransform: 'capitalize' },
  catTextSelected: { color: '#818cf8', fontWeight: '600' },
  rangeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rangeWrap: { flex: 1 },
  rangeLabel: { fontSize: 10, color: 'rgba(255,255,255,0.3)', marginBottom: 6 },
  rangeInput: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12,
    color: '#fff', fontSize: 14, textAlign: 'center',
  },
  rangeSep: { fontSize: 18, color: 'rgba(255,255,255,0.3)', marginTop: 16 },
  twoCol: { flexDirection: 'row', gap: 12 },
  condRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  condBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)',
  },
  condBtnSelected: { backgroundColor: 'rgba(74,222,128,0.15)', borderColor: 'rgba(74,222,128,0.4)' },
  condText: { fontSize: 12, color: 'rgba(255,255,255,0.4)' },
  condTextSelected: { color: '#4ade80', fontWeight: '600' },
  saveBtn: {
    backgroundColor: '#6366F1', borderRadius: 16,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
});