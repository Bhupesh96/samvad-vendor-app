// app/(dashboard)/manage-agents.tsx
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Animated,
    Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar'; // <-- FIXED: Added the missing import
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

import Header from '../../components/ui/Header';
import CustomAlert from '../../components/ui/CustomAlert';
import { getVendorAgentsAPI, updateAgentAPI } from '../../api/agentService';

// --- CUSTOM PREMIUM TOGGLE COMPONENT ---
const PremiumToggle = ({ isActive, onToggle }) => {
    const [animation] = useState(new Animated.Value(isActive ? 1 : 0));

    useEffect(() => {
        Animated.spring(animation, {
            toValue: isActive ? 1 : 0,
            useNativeDriver: false,
            friction: 8,
            tension: 50
        }).start();
    }, [isActive]);

    const translateX = animation.interpolate({
        inputRange: [0, 1],
        outputRange: [2, 22]
    });

    const backgroundColor = animation.interpolate({
        inputRange: [0, 1],
        outputRange: ['#CBD5E1', '#10B981']
    });

    return (
        <TouchableOpacity activeOpacity={0.9} onPress={onToggle}>
            <Animated.View style={[styles.toggleTrack, { backgroundColor }]}>
                <Animated.View style={[styles.toggleThumb, { transform: [{ translateX }] }]} />
            </Animated.View>
        </TouchableOpacity>
    );
};

const AgentCard = ({ agent, index, onEdit, onToggleStatus }) => {
    const [showPass, setShowPass] = useState(false);

    return (
        <View style={styles.card}>
            <View style={styles.cardTopBar}>
                <View style={styles.indexBadge}>
                    <Text style={styles.indexText}>{index + 1 < 10 ? `0${index + 1}` : index + 1}</Text>
                </View>
                <TouchableOpacity style={styles.premiumEditBtn} onPress={() => onEdit(agent)}>

                    <Text style={styles.premiumEditText}>UPDATE</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.mainContent}>
                <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarInitial}>{agent.name.charAt(0)}</Text>
                </View>
                <View style={styles.nameContainer}>
                    <Text style={styles.agentName}>{agent.name}</Text>
                    <View style={styles.roleTag}>
                        <Text style={styles.roleText}>FIELD AGENT</Text>
                    </View>
                </View>
                <PremiumToggle
                    isActive={agent.status === 1}
                    onToggle={() => onToggleStatus(agent)}
                />
            </View>

            <View style={styles.premiumDivider} />

            <View style={styles.cardFooter}>
                <View style={styles.footerItem}>
                    <Ionicons name="call" size={14} color="#94A3B8" />
                    <Text style={styles.footerValue}>{agent.number}</Text>
                </View>

                <View style={[styles.footerItem, styles.passwordContainer]}>
                    <Ionicons name="lock-closed" size={14} color="#94A3B8" />
                    <Text style={styles.footerValue}>
                        {showPass ? agent.password : '••••••••'}
                    </Text>
                    <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeIconWrap}>
                        <Ionicons name={showPass ? "eye-off" : "eye"} size={16} color="#6366F1" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

export default function ManageAgentsScreen() {
    const router = useRouter();
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [alert, setAlert] = useState({ visible: false, title: '', message: '', type: 'info' });

    const fetchAgents = async () => {
        try {
            const vendorDataString = await AsyncStorage.getItem('vendorInfo');
            if (vendorDataString) {
                const vendorData = JSON.parse(vendorDataString);
                const { ok, data } = await getVendorAgentsAPI(vendorData.id);
                if (ok) setAgents(data.data);
            }
        } catch (e) {
            setAlert({ visible: true, title: 'Sync Error', message: 'Unable to fetch team data.', type: 'error' });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchAgents(); }, []);

    const handleToggleStatus = async (agent) => {
        const newStatus = agent.status === 1 ? 0 : 1;
        try {
            const { ok } = await updateAgentAPI(agent.id, { ...agent, status: newStatus });
            if (ok) fetchAgents();
        } catch (e) {
            setAlert({ visible: true, title: 'Error', message: 'Status update failed.', type: 'error' });
        }
    };

    const handleEdit = (agent) => {
        router.push({
            pathname: '/(dashboard)/edit-agent',
            params: { agentData: JSON.stringify(agent) }
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <Header title="Team Management" />
            <CustomAlert
                visible={alert.visible}
                title={alert.title}
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert({ ...alert, visible: false })}
            />

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#003366" />
                    <Text style={styles.loadingText}>Synchronizing Team...</Text>
                </View>
            ) : (
                <FlatList
                    data={agents}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAgents(); }} tintColor="#003366" />
                    }
                    ListHeaderComponent={
                        <Text style={styles.listHeader}>ACTIVE FIELD STAFF ({agents.length})</Text>
                    }
                    renderItem={({ item, index }) => (
                        <AgentCard
                            agent={item}
                            index={index}
                            onEdit={handleEdit}
                            onToggleStatus={handleToggleStatus}
                        />
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F1F5F9' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 12, color: '#64748B', fontWeight: '600', fontSize: 13 },
    listContainer: { padding: 20, paddingBottom: 120 },
    listHeader: { fontSize: 12, fontWeight: '800', color: '#94A3B8', letterSpacing: 1.5, marginBottom: 15 },

    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(226, 232, 240, 0.8)',
        ...Platform.select({
            ios: { shadowColor: '#64748B', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.08, shadowRadius: 15 },
            android: { elevation: 4 }
        })
    },
    cardTopBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    indexBadge: { backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
    indexText: { fontSize: 11, fontWeight: '800', color: '#94A3B8' },
    premiumEditBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EEF2FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
    premiumEditText: { marginLeft: 5, fontSize: 10, fontWeight: '900', color: '#6366F1', letterSpacing: 0.5 },

    mainContent: { flexDirection: 'row', alignItems: 'center' },
    avatarPlaceholder: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#003366', justifyContent: 'center', alignItems: 'center' },
    avatarInitial: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
    nameContainer: { flex: 1, marginLeft: 15 },
    agentName: { fontSize: 17, fontWeight: '800', color: '#1E293B', marginBottom: 2 },
    roleTag: { alignSelf: 'flex-start', backgroundColor: '#F1F5F9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    roleText: { fontSize: 9, fontWeight: '700', color: '#64748B' },

    toggleTrack: { width: 48, height: 26, borderRadius: 13, padding: 2, justifyContent: 'center' },
    toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFF', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },

    premiumDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 16 },

    cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
    footerItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    passwordContainer: { justifyContent: 'flex-end' },
    footerValue: { marginLeft: 8, fontSize: 13, fontWeight: '600', color: '#475569' },
    eyeIconWrap: { marginLeft: 8, padding: 4 }
});