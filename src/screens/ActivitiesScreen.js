import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, ActivityIndicator, Alert, ScrollView
} from 'react-native';
import { useActivities } from '../context/ActivitiesContext';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

export default function ActivitiesScreen({ navigation }) {
  const { user } = useAuth();
  const { activities, loading, removeActivity } = useActivities();
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Hapus Aktivitas',
      `Yakin hapus "${item.name}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            // Optimistic update: Langsung sembunyikan dari UI
            const previousActivities = activities;
            // Di ActivitiesContext, kita tidak bisa langsung setActivities (karena onSnapshot yang mengaturnya).
            // Tapi karena removeActivity (deleteDoc) sangat cepat secara lokal, UI akan ter-update otomatis.
            removeActivity(item.id).catch(() => {});
            showToast(`"${item.name}" dihapus`, 'error');
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.cardIcon}>{item.icon}</Text>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardCategory}>{item.category}</Text>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('EditActivity', { activity: item })}
          >
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.deleteBtnText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.condRow}>
        {[
          `🌡️ ${item.minTemp}–${item.maxTemp}°C`,
          `💧 Maks ${item.maxRain}mm`,
          `💨 Maks ${item.maxWindSpeed} km/h`,
        ].map(pill => (
          <View style={styles.pill} key={pill}>
            <Text style={styles.pillText}>{pill}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const uniqueCategories = ['Semua', ...new Set(activities.map(a => a.category).filter(Boolean))];
  const filteredActivities = selectedCategory === 'Semua'
    ? activities
    : activities.filter(a => a.category === selectedCategory);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Aktivitasku</Text>
          <Text style={styles.subtitle}>{activities.length} aktivitas terdaftar</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddActivity')}
        >
          <Text style={styles.addBtnText}>+ Tambah</Text>
        </TouchableOpacity>
      </View>

      {activities.length > 0 && (
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {uniqueCategories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.filterChip,
                  selectedCategory === cat && styles.filterChipSelected
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[
                  styles.filterChipText,
                  selectedCategory === cat && styles.filterChipTextSelected
                ]}>
                  {cat === 'Semua' ? 'Semua Kategori' : cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Memuat aktivitas...</Text>
        </View>
      ) : activities.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>⚡</Text>
          <Text style={styles.emptyText}>Belum ada aktivitas</Text>
          <Text style={styles.emptySubText}>Tap "+ Tambah" untuk mulai</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.navigate('AddActivity')}
          >
            <Text style={styles.emptyBtnText}>Tambah Aktivitas Pertama →</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredActivities}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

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
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: 'rgba(255,255,255,0.4)', fontSize: 13 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 20,
  },
  title: { fontSize: 26, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.35)', marginTop: 2 },
  addBtn: {
    backgroundColor: '#6366F1', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  filterScroll: { paddingHorizontal: 20, paddingBottom: 16, gap: 8 },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)',
  },
  filterChipSelected: { backgroundColor: 'rgba(99,102,241,0.2)', borderColor: '#6366F1' },
  filterChipText: { fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: '500', textTransform: 'capitalize' },
  filterChipTextSelected: { color: '#818cf8', fontWeight: '700' },

  card: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16, padding: 14, marginBottom: 10,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardIcon: { fontSize: 30, marginRight: 12 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#fff' },
  cardCategory: { fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 2, textTransform: 'capitalize' },
  cardActions: { flexDirection: 'row', gap: 8 },
  editBtn: {
    backgroundColor: 'rgba(99,102,241,0.15)',
    borderWidth: 0.5, borderColor: 'rgba(99,102,241,0.3)',
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
  },
  editBtnText: { color: '#818cf8', fontSize: 12, fontWeight: '600' },
  deleteBtn: {
    backgroundColor: 'rgba(248,113,113,0.1)',
    borderWidth: 0.5, borderColor: 'rgba(248,113,113,0.2)',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
  },
  deleteBtnText: { fontSize: 14 },
  condRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4,
  },
  pillText: { fontSize: 10, color: 'rgba(255,255,255,0.45)' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 17, fontWeight: '600', color: 'rgba(255,255,255,0.5)' },
  emptySubText: { fontSize: 13, color: 'rgba(255,255,255,0.3)', marginTop: 4, marginBottom: 24 },
  emptyBtn: { backgroundColor: '#6366F1', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});