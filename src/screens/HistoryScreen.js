import React, { useState } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useActivities } from '../context/ActivitiesContext';
import { WEATHER_ICON_MAP } from '../constants/weatherRules';
import Toast from '../components/Toast';

export default function HistoryScreen() {
    const { user } = useAuth();
    const { decisions, loading, removeDecision, clearHistory } = useActivities();
    const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

    const showToast = (message, type = 'success') => setToast({ visible: true, message, type });

    const handleDelete = (item) => {
        Alert.alert(
            'Hapus Riwayat',
            `Yakin hapus riwayat "${item.activityName}"?`,
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: async () => {
                        showToast('Riwayat dihapus', 'error');
                        try {
                            await removeDecision(item.id);
                        } catch {
                            showToast('Gagal menghapus riwayat', 'error');
                        }
                    },
                },
            ]
        );
    };

    const handleDeleteAll = () => {
        if (decisions.length === 0) return;
        Alert.alert(
            'Hapus Semua Riwayat',
            'Yakin ingin menghapus semua riwayat? Tindakan ini tidak dapat dibatalkan.',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus Semua',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await clearHistory();
                            showToast('Semua riwayat dihapus', 'error');
                        } catch {
                            showToast('Gagal menghapus semua riwayat', 'error');
                        }
                    },
                },
            ]
        );
    };

    const formatDate = (iso) => {
        if (!iso) return '';
        const d = new Date(iso);
        return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const goCount = decisions.filter(d => d.decision === 'GO').length;
    const noCount = decisions.filter(d => d.decision === 'NO').length;

    const renderItem = ({ item }) => {
        const isGo = item.decision === 'GO';
        const w = item.weatherSnapshot;
        return (
            <View style={[styles.card, isGo ? styles.cardGo : styles.cardNo]}>
                <View style={styles.cardHeader}>
                    <View style={styles.cardLeft}>
                        <Text style={styles.cardIcon}>{item.activityIcon}</Text>
                        <View>
                            <Text style={styles.cardName}>{item.activityName}</Text>
                            <Text style={styles.cardDate}>{formatDate(item.date)}</Text>
                        </View>
                    </View>
                    <View style={styles.cardRight}>
                        <View style={[styles.badge, isGo ? styles.badgeGo : styles.badgeNo]}>
                            <Text style={[styles.badgeText, isGo ? styles.badgeTextGo : styles.badgeTextNo]}>
                                {item.decision}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={styles.delItemBtn}
                            onPress={() => handleDelete(item)}
                        >
                            <Text style={styles.delItemText}>🗑️</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {w && (
                    <View style={styles.weatherRow}>
                        <Text style={styles.weatherEmoji}>
                            {WEATHER_ICON_MAP[w.condition] || '🌡️'}
                        </Text>
                        <Text style={styles.weatherInfo}>
                            {w.temp}°C · {w.condition} · 💨 {w.windSpeed} km/h · 💧 {w.rain}mm
                        </Text>
                    </View>
                )}

                <Text style={styles.reasonText}>{item.reasons?.[0]}</Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>Riwayat</Text>
                    <Text style={styles.subtitle}>{decisions.length} keputusan tersimpan</Text>
                </View>
                {decisions.length > 0 && (
                    <TouchableOpacity style={styles.delAllBtn} onPress={handleDeleteAll}>
                        <Text style={styles.delAllText}>Hapus Semua</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Stats */}
            {decisions.length > 0 && (
                <View style={styles.statsRow}>
                    <View style={[styles.statCard, styles.statGo]}>
                        <Text style={styles.statNum}>{goCount}</Text>
                        <Text style={styles.statLabel}>Total GO</Text>
                    </View>
                    <View style={[styles.statCard, styles.statNo]}>
                        <Text style={styles.statNum}>{noCount}</Text>
                        <Text style={styles.statLabel}>Total NO</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNum}>
                            {decisions.length > 0 ? Math.round((goCount / decisions.length) * 100) : 0}%
                        </Text>
                        <Text style={styles.statLabel}>GO Rate</Text>
                    </View>
                </View>
            )}

            {/* Content */}
            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#6366F1" />
                    <Text style={styles.loadingText}>Memuat riwayat...</Text>
                </View>
            ) : decisions.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyIcon}>📋</Text>
                    <Text style={styles.emptyText}>Belum ada riwayat</Text>
                    <Text style={styles.emptySubText}>
                        Tahan card aktivitas di Home untuk menyimpan keputusan
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={decisions}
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
        paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    },
    title: { fontSize: 26, fontWeight: '800', color: '#fff' },
    subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.35)', marginTop: 2 },
    delAllBtn: {
        backgroundColor: 'rgba(248,113,113,0.1)',
        paddingHorizontal: 12, paddingVertical: 8,
        borderRadius: 8, borderWidth: 0.5, borderColor: 'rgba(248,113,113,0.3)',
    },
    delAllText: { color: '#f87171', fontSize: 12, fontWeight: '600' },

    statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 16 },
    statCard: {
        flex: 1, backgroundColor: 'rgba(255,255,255,0.04)',
        borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.08)',
        borderRadius: 14, padding: 12, alignItems: 'center',
    },
    statGo: { backgroundColor: 'rgba(74,222,128,0.07)', borderColor: 'rgba(74,222,128,0.2)' },
    statNo: { backgroundColor: 'rgba(248,113,113,0.07)', borderColor: 'rgba(248,113,113,0.2)' },
    statNum: { fontSize: 22, fontWeight: '800', color: '#fff' },
    statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 2 },

    card: { borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 0.5 },
    cardGo: { backgroundColor: 'rgba(74,222,128,0.07)', borderColor: 'rgba(74,222,128,0.2)' },
    cardNo: { backgroundColor: 'rgba(248,113,113,0.07)', borderColor: 'rgba(248,113,113,0.2)' },
    cardHeader: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 10,
    },
    cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
    cardIcon: { fontSize: 26 },
    cardName: { fontSize: 14, fontWeight: '600', color: '#fff' },
    cardDate: { fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 2 },
    cardRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
    badgeGo: { backgroundColor: 'rgba(74,222,128,0.15)' },
    badgeNo: { backgroundColor: 'rgba(248,113,113,0.15)' },
    badgeText: { fontSize: 11, fontWeight: '700' },
    badgeTextGo: { color: '#4ade80' },
    badgeTextNo: { color: '#f87171' },
    delItemBtn: {
        backgroundColor: 'rgba(248,113,113,0.1)',
        borderWidth: 0.5, borderColor: 'rgba(248,113,113,0.2)',
        borderRadius: 8, padding: 6,
    },
    delItemText: { fontSize: 14 },

    weatherRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
    weatherEmoji: { fontSize: 16 },
    weatherInfo: { fontSize: 11, color: 'rgba(255,255,255,0.4)' },
    reasonText: { fontSize: 12, color: 'rgba(255,255,255,0.35)', fontStyle: 'italic' },

    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyText: { fontSize: 17, fontWeight: '600', color: 'rgba(255,255,255,0.5)' },
    emptySubText: {
        fontSize: 13, color: 'rgba(255,255,255,0.3)',
        marginTop: 6, textAlign: 'center', lineHeight: 20,
    },
});