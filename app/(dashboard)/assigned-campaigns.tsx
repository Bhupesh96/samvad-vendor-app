// app/(dashboard)/assigned-campaigns.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router';
import Header from '../../components/ui/Header';
import { getAssignedCampaignsAPI } from '../../api/campaignService'; // Adjust path

export default function AssignedCampaignsScreen() {
    const router = useRouter();
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCampaigns = async () => {
        try {
            const vendorData = JSON.parse(await AsyncStorage.getItem('vendorInfo'));
            const { ok, data } = await getAssignedCampaignsAPI(vendorData.id);
            if (ok) setCampaigns(data.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(useCallback(() => { fetchCampaigns(); }, []));

    // Formatter for Dates
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const d = new Date(dateString);
        return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
    };

    const CampaignCard = ({ item, index }) => (
        <View style={styles.card}>
            {/* Header: S.No & Status */}
            <View style={styles.cardHeader}>
                <View style={styles.badge}><Text style={styles.badgeText}>#{index + 1}</Text></View>
                <View style={[styles.statusBadge, item.status.toLowerCase() === 'active' ? styles.statusActive : styles.statusDraft]}>
                    <Text style={[styles.statusText, item.status.toLowerCase() === 'active' ? styles.statusTextActive : styles.statusTextDraft]}>
                        {item.status.toUpperCase()}
                    </Text>
                </View>
            </View>

            {/* Campaign Name */}
            <Text style={styles.campaignName}>{item.campaign_name}</Text>

            {/* Dates Grid */}
            <View style={styles.dateGrid}>
                <View style={styles.dateBox}>
                    <Text style={styles.dateLabel}>START DATE</Text>
                    <Text style={styles.dateValue}>{formatDate(item.start_date)}</Text>
                </View>
                <View style={styles.dateBox}>
                    <Text style={styles.dateLabel}>END DATE</Text>
                    <Text style={styles.dateValue}>{formatDate(item.end_date)}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Assets Row */}
            <View style={styles.assetRow}>
                <View style={styles.assetItem}>
                    <Ionicons name="image-outline" size={16} color="#64748B" />
                    <Text style={styles.assetText}>{item.images ? 'Image Attached' : 'No Image'}</Text>
                </View>
                <View style={styles.assetItem}>
                    <Ionicons name="document-text-outline" size={16} color="#64748B" />
                    <Text style={styles.assetText}>{item.pdf ? 'PDF Attached' : 'No PDF'}</Text>
                </View>
            </View>

            {/* Workorder */}
            <View style={styles.workorderBox}>
                <Text style={styles.workorderLabel}>WORKORDER ID</Text>
                <Text style={styles.workorderValue}>{item.workorder || 'Not Generated'}</Text>
            </View>

            {/* Action Button */}
            <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push({ pathname: '/(dashboard)/hoarding-details', params: { campaignId: item.id, campaignName: item.campaign_name }})}
            >
                <Text style={styles.actionBtnText}>VIEW HOARDING DETAILS</Text>
                <Ionicons name="arrow-forward" size={16} color="#FFF" />
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <Header title="Assigned Campaigns" />
            {loading ? <ActivityIndicator style={{marginTop: 50}} size="large" color="#003366" /> : (
                <FlatList
                    data={campaigns}
                    keyExtractor={item => item.id.toString()}
                    contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                    renderItem={({ item, index }) => <CampaignCard item={item} index={index} />}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F1F5F9' },
    card: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, marginBottom: 16, elevation: 3 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    badge: { backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
    badgeText: { fontSize: 11, fontWeight: '800', color: '#94A3B8' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusActive: { backgroundColor: '#D1FAE5' }, statusDraft: { backgroundColor: '#FEF3C7' },
    statusText: { fontSize: 10, fontWeight: 'bold' },
    statusTextActive: { color: '#059669' }, statusTextDraft: { color: '#D97706' },
    campaignName: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 15 },
    dateGrid: { flexDirection: 'row', gap: 10, marginBottom: 15 },
    dateBox: { flex: 1, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#F1F5F9' },
    dateLabel: { fontSize: 10, color: '#94A3B8', fontWeight: 'bold', marginBottom: 4 },
    dateValue: { fontSize: 14, color: '#1E293B', fontWeight: '700' },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 15 },
    assetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
    assetItem: { flexDirection: 'row', alignItems: 'center' },
    assetText: { fontSize: 12, color: '#64748B', marginLeft: 6, fontWeight: '500' },
    workorderBox: { backgroundColor: '#EEF2FF', padding: 12, borderRadius: 10, marginBottom: 15, borderLeftWidth: 4, borderLeftColor: '#6366F1' },
    workorderLabel: { fontSize: 10, color: '#6366F1', fontWeight: 'bold' },
    workorderValue: { fontSize: 13, color: '#1E293B', fontWeight: '700', marginTop: 2 },
    actionBtn: { backgroundColor: '#003366', padding: 14, borderRadius: 10, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
    actionBtnText: { color: '#FFF', fontWeight: 'bold', marginRight: 8, fontSize: 13, letterSpacing: 0.5 }
});