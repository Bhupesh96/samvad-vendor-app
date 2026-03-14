import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { loginVendorAPI } from '../api/authService';
import { useRouter } from 'expo-router';

import CustomAlert from '../components/ui/CustomAlert'; // <-- Import our beautiful Custom Alert!

const LoginScreen = () => {
    const router = useRouter();
    const [loginMethod, setLoginMethod] = useState('password');
    const [language, setLanguage] = useState('EN');

    const [contact, setContact] = useState('');
    const [password, setPassword] = useState('');
    const [mobile, setMobile] = useState('');

    const [isLoading, setIsLoading] = useState(false);

    // Custom Alert State
    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: null // Used to trigger navigation AFTER they click okay
    });

    // Helper to easily trigger alerts
    const triggerAlert = (title, message, type = 'info', onConfirm = null) => {
        setAlertConfig({ visible: true, title, message, type, onConfirm });
    };

    // Helper to close the alert and run any pending actions (like navigating!)
    const closeAlert = () => {
        const { onConfirm } = alertConfig;
        setAlertConfig({ ...alertConfig, visible: false });
        if (onConfirm) {
            onConfirm();
        }
    };

    const toggleLanguage = () => {
        setLanguage(language === 'EN' ? 'HI' : 'EN');
    };

    const handleLogin = async () => {
        if (loginMethod === 'password') {
            if (!contact || !password) {
                triggerAlert("Validation Error", "Please enter both Contact Number and Password.", "warning");
                return;
            }

            setIsLoading(true);

            try {
                const { ok, data } = await loginVendorAPI(contact, password);

                if (ok && data.success) {
                    // Save Token and Vendor Data to device storage
                    await AsyncStorage.setItem('userToken', data.token);
                    await AsyncStorage.setItem('vendorInfo', JSON.stringify(data.vendor));

                    // Show success alert, and pass a function to navigate once they click Okay!
                    triggerAlert("Welcome", data.message, "success", () => {
                        router.replace('/(dashboard)');
                    });
                } else {
                    // Backend rejected the login (wrong password, inactive vendor, etc.)
                    triggerAlert("Login Failed", data.message || "Invalid credentials.", "error");
                }
            } catch (error) {
                // Catch network crashes
                triggerAlert("Network Error", "Unable to connect to the server. Please check your internet connection.", "error");
            } finally {
                setIsLoading(false);
            }
        } else {
            triggerAlert("Coming Soon", "OTP login will be integrated soon.", "info");
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.container}
        >
            <StatusBar style="dark" backgroundColor="transparent" translucent={true} />

            {/* Custom Alert Component */}
            <CustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={closeAlert}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
            >
                {/* Top Bar - Language Toggle */}
                <View style={styles.topBar}>
                    <TouchableOpacity onPress={toggleLanguage} style={styles.langButton}>
                        <Text style={styles.langText}>{language === 'EN' ? 'A/अ' : 'अ/A'}</Text>
                        <Text style={styles.langLabel}>{language === 'EN' ? ' English' : ' हिंदी'}</Text>
                    </TouchableOpacity>
                </View>

                {/* Header Section */}
                <View style={styles.headerSection}>
                    <View style={styles.logoPlaceholder}>
                        <Text style={styles.logoText}>सत्यमेव जयते</Text>
                    </View>
                    <Text style={styles.title}>{language === 'EN' ? 'SAMVAD' : 'संवाद'}</Text>
                    <Text style={styles.subtitle}>
                        {language === 'EN' ? 'Gov-Vendor Procurement Portal' : 'सरकारी विक्रेता खरीद पोर्टल'}
                    </Text>
                </View>

                {/* Form Section */}
                <View style={styles.formCard}>
                    <View style={styles.tabContainer}>
                        <TouchableOpacity
                            style={[styles.tab, loginMethod === 'password' && styles.activeTab]}
                            onPress={() => setLoginMethod('password')}
                        >
                            <Text style={[styles.tabText, loginMethod === 'password' && styles.activeTabText]}>
                                Password
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, loginMethod === 'otp' && styles.activeTab]}
                            onPress={() => setLoginMethod('otp')}
                        >
                            <Text style={[styles.tabText, loginMethod === 'otp' && styles.activeTabText]}>
                                OTP
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {loginMethod === 'password' ? (
                        <>
                            <Text style={styles.label}>Registered Contact Number</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter Contact Number"
                                value={contact}
                                onChangeText={setContact}
                                keyboardType="phone-pad"
                                autoCapitalize="none"
                            />
                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />
                            <TouchableOpacity style={styles.forgotPass}>
                                <Text style={styles.forgotPassText}>Forgot Password?</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <Text style={styles.label}>Registered Mobile Number</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="+91"
                                value={mobile}
                                onChangeText={setMobile}
                                keyboardType="phone-pad"
                                maxLength={10}
                            />
                        </>
                    )}

                    {/* Action Button */}
                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#FFF" size="small" />
                        ) : (
                            <Text style={styles.loginButtonText}>
                                {loginMethod === 'password' ? 'SECURE LOGIN' : 'GET OTP'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Footer Section */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Need assistance? </Text>
                    <TouchableOpacity>
                        <Text style={styles.helpText}>Contact Support Desk</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.govNote}>Digital India | Ministry of Procurement</Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F0F4F8' },
    scrollContainer: { flexGrow: 1, padding: 20, paddingTop: 50 },
    topBar: { alignItems: 'flex-end', marginBottom: 20 },
    langButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E2E8F0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    langText: { fontWeight: 'bold', color: '#003366' },
    langLabel: { fontSize: 12, color: '#333' },
    headerSection: { alignItems: 'center', marginBottom: 30 },
    logoPlaceholder: { width: 70, height: 70, backgroundColor: '#003366', borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderWidth: 2, borderColor: '#D97706' },
    logoText: { color: '#FFF', fontSize: 9, fontWeight: 'bold' },
    title: { fontSize: 26, fontWeight: '800', color: '#1E293B', letterSpacing: 1 },
    subtitle: { fontSize: 14, color: '#475569', marginTop: 4 },
    formCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 10, borderTopWidth: 4, borderTopColor: '#003366', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6 },
    tabContainer: { flexDirection: 'row', marginBottom: 20, borderRadius: 8, backgroundColor: '#F1F5F9', padding: 4 },
    tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 6 },
    activeTab: { backgroundColor: '#FFF', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
    tabText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
    activeTabText: { color: '#003366' },
    label: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 6, textTransform: 'uppercase' },
    input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, padding: 12, marginBottom: 16, fontSize: 16, backgroundColor: '#F8FAFC', color: '#0F172A' },
    forgotPass: { alignSelf: 'flex-end', marginBottom: 20 },
    forgotPassText: { color: '#0284C7', fontWeight: '600', fontSize: 13 },
    loginButton: { backgroundColor: '#003366', padding: 16, borderRadius: 6, alignItems: 'center', marginTop: 10 },
    loginButtonText: { color: '#FFF', fontSize: 15, fontWeight: 'bold', letterSpacing: 1 },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
    footerText: { color: '#64748B', fontSize: 13 },
    helpText: { color: '#003366', fontWeight: 'bold', fontSize: 13, textDecorationLine: 'underline' },
    govNote: { textAlign: 'center', marginTop: 35, fontSize: 11, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.5 }
});

export default LoginScreen;