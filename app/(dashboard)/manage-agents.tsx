// app/(dashboard)/manage-agents.tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    ActivityIndicator, RefreshControl, Animated, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router'; // <-- Added useFocusEffect

import Header from '../../components/ui/Header';
import CustomAlert from '../../components/ui/CustomAlert';
import { getVendorAgentsAPI, updateAgentAPI } from '../../api/agentService';

const PremiumToggle = ({ isActive, onToggle }) => {
    const [animation] = useState(new Animated.Value(isActive ? 1 : 0));

    useEffect(() => {
        Animated.spring(animation, {
            toValue: isActive ? 1 : 0,
            useNativeDriver: false,
            friction: 10,
            tension: 40
        }).start();
    }, [isActive]);

    const translateX = animation.interpolate({
        inputRange: [0, 1],
        outputRange: [2, 18]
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
            <View style={styles.cardTop}>
                <Text style={styles.indexText}>AGENT #{index + 1 < 10 ? `0${index + 1}` : index + 1}</Text>

                <TouchableOpacity style={styles.updateBtn} onPress={() => onEdit(agent)}>
                    <Text style={styles.updateBtnText}>UPDATE</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.mainRow}>
                <View style={styles.avatar}><Text style={styles.avText}>{agent.name.charAt(0)}</Text></View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.agentName}>{agent.name}</Text>
                    <Text style={styles.agentNum}>{agent.number}</Text>
                </View>

                <PremiumToggle isActive={agent.status === 1} onToggle={() => onToggleStatus(agent)} />
            </View>

            <View style={styles.premiumDivider} />

            <View style={styles.cardFooter}>
                <View style={styles.footerItem}>
                    <Ionicons name="call" size={14} color="#94A3B8" />
                    <Text style={styles.footerValue}>{agent.number}</Text>
                </View>

                <TouchableOpacity
                    style={[styles.footerItem, styles.passwordContainer]}
                    onPress={() => setShowPass(!showPass)}
                    activeOpacity={0.6}
                >
                    <Ionicons name="lock-closed" size={14} color="#94A3B8" />
                    <Text style={styles.footerValue}>
                        {showPass ? agent.password : '••••••••'}
                    </Text>
                    <View style={styles.eyeIconWrap}>
                        <Ionicons name={showPass ? "eye-off" : "eye"} size={16} color="#6366F1" />
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default function ManageAgentsScreen() {
    const router = useRouter();
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [alert, setAlert] = useState({
        visible: false, title: '', message: '', type: 'info', onConfirm: null, showCancel: false
    });

    const fetchAgents = async () => {
        try {
            const vendorDataString = await AsyncStorage.getItem('vendorInfo');
            if (vendorDataString) {
                const vendorData = JSON.parse(vendorDataString);
                const { ok, data } = await getVendorAgentsAPI(vendorData.id);
                if (ok) setAgents(data.data);
            }
        } catch (e) {
            setAlert({ visible: true, title: 'Sync Error', message: 'Unable to fetch data.', type: 'error', showCancel: false, onConfirm: null });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // FIX: useFocusEffect automatically refreshes the list when returning from the update screen!
    useFocusEffect(
        useCallback(() => {
            fetchAgents();
        }, [])
    );

    const confirmUpdateRedirect = (agent) => {
        setAlert({
            visible: true,
            title: 'Update Agent?',
            message: `Do you want to edit details for ${agent.name}?`,
            type: 'info',
            showCancel: true,
            onConfirm: () => {
                setAlert({ ...alert, visible: false });

                router.push({
                    pathname: '/(dashboard)/create-agent',
                    params: {
                        agentId: agent.id,
                        agentName: agent.name,
                        agentNumber: agent.number,
                        agentPass: agent.password,
                        isEdit: 'true'
                    }
                });
            }
        });
    };

    const handleToggleStatus = async (agent) => {
        const newStatus = agent.status === 1 ? 0 : 1;
        try {
            const { ok } = await updateAgentAPI(agent.id, { ...agent, status: newStatus });
            if (ok) fetchAgents();
        } catch (e) {
            setAlert({ visible: true, title: 'Error', message: 'Update failed.', type: 'error', showCancel: false, onConfirm: null });
        }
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
                showCancel={alert.showCancel}
                onCancel={() => setAlert({ ...alert, visible: false })}
                onClose={alert.onConfirm ? alert.onConfirm : () => setAlert({ ...alert, visible: false })}
            />

            {loading ? (
                <View style={styles.center}><ActivityIndicator size="large" color="#003366" /></View>
            ) : (
                <FlatList
                    data={agents}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContainer}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAgents(); }} />}
                    renderItem={({ item, index }) => (
                        <AgentCard
                            agent={item}
                            index={index}
                            onEdit={confirmUpdateRedirect}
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
    listContainer: { padding: 20, paddingBottom: 100 },
    card: { backgroundColor: '#FFF', borderRadius: 15, padding: 15, marginBottom: 15, elevation: 2 },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    indexText: { fontSize: 10, fontWeight: '800', color: '#94A3B8', letterSpacing: 1 },

    updateBtn: { backgroundColor: '#F8FAFC', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: '#6366F1' },
    updateBtnText: { color: '#6366F1', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },

    mainRow: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#003366', justifyContent: 'center', alignItems: 'center' },
    avText: { color: '#FFF', fontWeight: 'bold' },
    agentName: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
    agentNum: { fontSize: 13, color: '#64748B' },

    toggleTrack: { width: 40, height: 22, borderRadius: 11, padding: 2 },
    toggleThumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#FFF' },

    premiumDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 16 },

    cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
    footerItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    passwordContainer: { justifyContent: 'flex-end' },
    footerValue: { marginLeft: 8, fontSize: 13, fontWeight: '600', color: '#475569' },
    eyeIconWrap: { marginLeft: 8, padding: 4 }
});