// app/(dashboard)/hoarding-details.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from '../../components/ui/Header';
import { getCampaignHoardingsAPI } from '../../api/campaignService'; // Adjust path

export default function HoardingDetailsScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const [hoardings, setHoardings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHoardings = async () => {
            try {
                const vendorData = JSON.parse(await AsyncStorage.getItem('vendorInfo'));
                const { ok, data } = await getCampaignHoardingsAPI(params.campaignId, vendorData.id);
                if (ok) setHoardings(data.data);
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        fetchHoardings();
    }, [params.campaignId]);

    const HoardingCard = ({ item, index }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.idContainer}>
                    <Text style={styles.index}>#{index + 1}</Text>
                    <Text style={styles.hoardingId}>ID: {item.hoarding_id}</Text>
                </View>
                <View style={styles.sizeBadge}>
                    <Text style={styles.sizeText}>{item.height} x {item.width}</Text>
                </View>
            </View>

            <View style={styles.locationBox}>
                <Ionicons name="location" size={16} color="#EF4444" />
                <Text style={styles.locationText}>{item.location || 'Location Not Specified'}</Text>
            </View>

            <View style={styles.catGrid}>
                <View style={styles.catBox}>
                    <Text style={styles.catLabel}>CATEGORY</Text>
                    <Text style={styles.catValue}>{item.category || 'N/A'}</Text>
                </View>
                <View style={styles.catBox}>
                    <Text style={styles.catLabel}>SUB-CATEGORY</Text>
                    <Text style={styles.catValue}>{item.subcategory || 'N/A'}</Text>
                </View>
            </View>

            <View style={styles.buttonRow}>
                <TouchableOpacity style={[styles.actionBtn, styles.designBtn]}>
                    <Ionicons name="color-palette-outline" size={16} color="#6366F1" />
                    <Text style={styles.designBtnText}>Update Design</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, styles.historyBtn]}>
                    <MaterialCommunityIcons name="history" size={16} color="#64748B" />
                    <Text style={styles.historyBtnText}>History</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Header title="Hoarding Details" />

            <View style={styles.subHeader}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={20} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.subHeaderTitle} numberOfLines={1}>{params.campaignName}</Text>
            </View>

            {loading ? <ActivityIndicator style={{marginTop: 50}} size="large" color="#003366" /> : (
                <FlatList
                    data={hoardings}
                    keyExtractor={(item, idx) => item.hoarding_id + idx.toString()}
                    contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                    renderItem={({ item, index }) => <HoardingCard item={item} index={index} />}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    subHeader: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#E2E8F0' },
    backBtn: { marginRight: 15, padding: 5 },
    subHeaderTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: '#0F172A' },

    card: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0', elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    idContainer: { flexDirection: 'row', alignItems: 'center' },
    index: { fontSize: 12, fontWeight: '800', color: '#94A3B8', marginRight: 8 },
    hoardingId: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
    sizeBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    sizeText: { fontSize: 11, fontWeight: '700', color: '#475569' },

    locationBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', padding: 10, borderRadius: 8, marginBottom: 12 },
    locationText: { marginLeft: 8, fontSize: 13, color: '#991B1B', fontWeight: '600', flex: 1 },

    catGrid: { flexDirection: 'row', gap: 10, marginBottom: 15 },
    catBox: { flex: 1, borderLeftWidth: 3, borderLeftColor: '#003366', paddingLeft: 10 },
    catLabel: { fontSize: 10, color: '#64748B', fontWeight: 'bold' },
    catValue: { fontSize: 13, color: '#1E293B', fontWeight: '700', marginTop: 2 },

    buttonRow: { flexDirection: 'row', gap: 10 },
    actionBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 12, borderRadius: 8, borderWidth: 1 },
    designBtn: { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' },
    designBtnText: { marginLeft: 6, color: '#4F46E5', fontWeight: '700', fontSize: 13 },
    historyBtn: { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' },
    historyBtnText: { marginLeft: 6, color: '#475569', fontWeight: '700', fontSize: 13 }
});