// app/(dashboard)/create-agent.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, ActivityIndicator, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router'; // <-- Imported useFocusEffect

import { createFieldAgentAPI, updateAgentAPI } from '../../api/agentService';
import Header from '../../components/ui/Header';
import CustomAlert from '../../components/ui/CustomAlert';

const InputField = ({ icon, placeholder, value, onChangeText, keyboardType = 'default', isPassword = false, onFocus, maxLength }) => {
    const [showPassword, setShowPassword] = useState(false);
    return (
        <View style={styles.inputContainer}>
            <View style={styles.iconContainer}><Ionicons name={icon} size={20} color="#64748B" /></View>
            <TextInput
                style={styles.input}
                placeholder={placeholder} placeholderTextColor="#94A3B8"
                value={value} onChangeText={onChangeText}
                secureTextEntry={isPassword && !showPassword}
                keyboardType={keyboardType} autoCapitalize={isPassword ? 'none' : 'words'}
                onFocus={onFocus} maxLength={maxLength}
            />
            {isPassword && (
                <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#94A3B8" />
                </TouchableOpacity>
            )}
        </View>
    );
};

export default function CreateAgentScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();

    const [isEditMode, setIsEditMode] = useState(false);
    const [currentAgentId, setCurrentAgentId] = useState(null);

    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [keyboardPadding, setKeyboardPadding] = useState(0);
    const scrollViewRef = useRef(null);

    const [alertConfig, setAlertConfig] = useState({ visible: false, title: '', message: '', type: 'info', onConfirm: null });

    // FIX 1: useFocusEffect checks the mode EVERY time the screen is opened.
    // If you click "Create Agent" from the sidebar, it wipes the form clean!
    useFocusEffect(
        useCallback(() => {
            if (params.isEdit === 'true') {
                setIsEditMode(true);
                setCurrentAgentId(params.agentId);
                setName(params.agentName || '');
                setContact(params.agentNumber || '');
                setPassword(params.agentPass || '');
                setConfirmPassword(params.agentPass || '');
            } else {
                setIsEditMode(false);
                setCurrentAgentId(null);
                setName('');
                setContact('');
                setPassword('');
                setConfirmPassword('');
            }
        }, [params.isEdit, params.agentId, params.agentName, params.agentNumber, params.agentPass])
    );

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
        const showListener = Keyboard.addListener(showEvent, (e) => setKeyboardPadding(e.endCoordinates.height));
        const hideListener = Keyboard.addListener(hideEvent, () => {
            setKeyboardPadding(0);
            scrollViewRef.current?.scrollTo({ y: 0, animated: true });
        });
        return () => { showListener.remove(); hideListener.remove(); };
    }, []);

    const closeAlert = () => {
        const { onConfirm } = alertConfig;
        setAlertConfig({ ...alertConfig, visible: false });
        if (onConfirm) onConfirm();
    };

    const handleAction = async () => {
        if (!name || !contact || !password || !confirmPassword) {
            setAlertConfig({ visible: true, title: "Missing Fields", message: "Fill all fields.", type: "warning", onConfirm: null });
            return;
        }

        setIsLoading(true);
        try {
            const vendorDataString = await AsyncStorage.getItem('vendorInfo');
            const vendorData = vendorDataString ? JSON.parse(vendorDataString) : null;

            let res;

            if (isEditMode) {
                res = await updateAgentAPI(currentAgentId, { name, number: contact, password, status: 1 });
            } else {
                res = await createFieldAgentAPI(vendorData.id, name, contact, password);
            }

            if (res.ok) {
                setAlertConfig({
                    visible: true,
                    title: "Success",
                    message: isEditMode ? "Agent details successfully updated!" : "New agent registered!",
                    type: "success",
                    onConfirm: () => {
                        // FIX 2: Physically clear the state immediately on success
                        setName(''); setContact(''); setPassword(''); setConfirmPassword('');
                        setIsEditMode(false);

                        if (isEditMode) {
                            // Erase the old data from the URL so it doesn't get stuck!
                            router.setParams({ isEdit: '', agentId: '', agentName: '', agentNumber: '', agentPass: '' });
                            router.push('/(dashboard)/manage-agents');
                        }
                    }
                });
            } else {
                setAlertConfig({ visible: true, title: "Failed", message: res.data?.message || "Something went wrong.", type: "error", onConfirm: null });
            }
        } catch (error) {
            setAlertConfig({ visible: true, title: "Error", message: "Network request failed.", type: "error", onConfirm: null });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <Header title={isEditMode ? "Update Field Agent" : "Create Field Agent"} />

            <CustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={closeAlert}
            />

            <ScrollView
                ref={scrollViewRef}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 + keyboardPadding }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerTextContainer}>
                    <Text style={styles.pageTitle}>{isEditMode ? 'Modify Agent Details' : 'New Agent Details'}</Text>
                    <Text style={styles.pageSubtitle}>
                        {isEditMode ? 'Update the information below to keep your team records accurate.' : 'Fill in the information below to register a new field agent to your team.'}
                    </Text>
                </View>

                <View style={styles.formCard}>
                    <Text style={styles.inputLabel}>Full Name</Text>
                    <InputField icon="person-outline" placeholder="e.g. Bhupesh Sahu" value={name} onChangeText={setName} />

                    <Text style={styles.inputLabel}>Contact Number</Text>
                    <InputField
                        icon="call-outline"
                        placeholder="e.g. 9876543210"
                        value={contact}
                        onChangeText={(t) => setContact(t.replace(/[^0-9]/g, ''))}
                        keyboardType="phone-pad"
                        maxLength={10}
                    />

                    <Text style={styles.inputLabel}>Password</Text>
                    <InputField icon="lock-closed-outline" placeholder="Create a password" value={password} onChangeText={setPassword} isPassword={true} />

                    <Text style={styles.inputLabel}>Confirm Password</Text>
                    <InputField icon="shield-checkmark-outline" placeholder="Re-enter password" value={confirmPassword} onChangeText={setConfirmPassword} isPassword={true} />
                </View>

                <TouchableOpacity
                    style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
                    onPress={handleAction}
                    disabled={isLoading}
                    activeOpacity={0.8}
                >
                    {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitButtonText}>{isEditMode ? 'UPDATE DETAILS' : 'REGISTER AGENT'}</Text>}
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    scrollContent: { padding: 20 },
    headerTextContainer: { marginBottom: 25, marginTop: 10 },
    pageTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
    pageSubtitle: { fontSize: 14, color: '#64748B', marginTop: 5, lineHeight: 20 },
    formCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, elevation: 4, marginBottom: 20, shadowColor: '#64748B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.06, shadowRadius: 16 },
    inputLabel: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 8, marginLeft: 4 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, marginBottom: 15, height: 52 },
    iconContainer: { width: 50, justifyContent: 'center', alignItems: 'center', borderRightWidth: 1, borderRightColor: '#E2E8F0' },
    input: { flex: 1, height: '100%', paddingHorizontal: 15, fontSize: 15, color: '#0F172A', fontWeight: '500' },
    eyeIcon: { padding: 10, marginRight: 5 },
    submitButton: { backgroundColor: '#003366', padding: 16, borderRadius: 6, alignItems: 'center', marginTop: 10 },
    submitButtonDisabled: { backgroundColor: '#94A3B8' },
    submitButtonText: { color: '#FFF', fontSize: 15, fontWeight: 'bold', letterSpacing: 1 }
});