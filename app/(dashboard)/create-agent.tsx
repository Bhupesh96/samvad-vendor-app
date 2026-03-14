// app/(dashboard)/create-agent.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Platform,
    Alert,
    ActivityIndicator,
    Keyboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { createFieldAgentAPI } from '../../api/agentService';
import Header from '../../components/ui/Header';
import CustomAlert from '../../components/ui/CustomAlert';

// Input Component (Now accepts maxLength!)
const InputField = ({ icon, placeholder, value, onChangeText, keyboardType = 'default', isPassword = false, onFocus, maxLength }) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <View style={styles.inputContainer}>
            <View style={styles.iconContainer}>
                <Ionicons name={icon} size={20} color="#64748B" />
            </View>
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor="#94A3B8"
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={isPassword && !showPassword}
                keyboardType={keyboardType}
                autoCapitalize={isPassword ? 'none' : 'words'}
                onFocus={onFocus}
                maxLength={maxLength} // <-- Added here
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
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Custom Alert State
    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info'
    });

    const [keyboardPadding, setKeyboardPadding] = useState(0);
    const scrollViewRef = useRef(null);

    // Helper function to easily trigger our custom alert
    const triggerAlert = (title, message, type = 'info') => {
        setAlertConfig({ visible: true, title, message, type });
    };

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

        const keyboardDidShowListener = Keyboard.addListener(showEvent, (e) => {
            setKeyboardPadding(e.endCoordinates.height);
        });

        const keyboardDidHideListener = Keyboard.addListener(hideEvent, () => {
            setKeyboardPadding(0);
            scrollViewRef.current?.scrollTo({ y: 0, animated: true });
        });

        return () => {
            keyboardDidShowListener.remove();
            keyboardDidHideListener.remove();
        };
    }, []);

    const scrollToBottom = () => {
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    const handleCreateAgent = async () => {
        if (!name || !contact || !password || !confirmPassword) {
            triggerAlert("Missing Fields", "Please fill out all fields.", "warning");
            return;
        }
        if (contact.length < 10) {
            triggerAlert("Invalid Contact", "Please enter a valid 10-digit phone number.", "warning");
            return;
        }
        if (password !== confirmPassword) {
            triggerAlert("Password Mismatch", "Your passwords do not match. Please try again.", "error");
            return;
        }

        setIsLoading(true);

        try {
            const vendorDataString = await AsyncStorage.getItem('vendorInfo');
            const vendorData = vendorDataString ? JSON.parse(vendorDataString) : null;

            if (!vendorData || !vendorData.id) {
                triggerAlert("Authentication Error", "Could not identify your vendor account. Please log in again.", "error");
                setIsLoading(false);
                return;
            }

            const { ok, data } = await createFieldAgentAPI(vendorData.id, name, contact, password);

            if (ok && data.success) {
                triggerAlert("Success!", data.message, "success");
                setName('');
                setContact('');
                setPassword('');
                setConfirmPassword('');

                Keyboard.dismiss();
                scrollViewRef.current?.scrollTo({ y: 0, animated: true });
            } else {
                triggerAlert("Registration Failed", data.message || "Could not create agent.", "error");
            }
        } catch (error) {
            triggerAlert("Network Error", "Unable to reach the server. Please check your connection.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    // Strip out any non-numeric characters just in case users paste text
    const handleContactChange = (text) => {
        const numericValue = text.replace(/[^0-9]/g, '');
        setContact(numericValue);
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <Header title="Create Field Agent" />

            {/* Render the Custom Alert! */}
            <CustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
            />

            <ScrollView
                ref={scrollViewRef}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 + keyboardPadding }]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                automaticallyAdjustKeyboardInsets={true}
            >
                <View style={styles.headerTextContainer}>
                    <Text style={styles.pageTitle}>New Agent Details</Text>
                    <Text style={styles.pageSubtitle}>Fill in the information below to register a new field agent to your team.</Text>
                </View>

                <View style={styles.formCard}>
                    <Text style={styles.inputLabel}>Full Name</Text>
                    <InputField
                        icon="person-outline"
                        placeholder="e.g. Bhupesh Sahu"
                        value={name}
                        onChangeText={setName}
                    />

                    <Text style={styles.inputLabel}>Contact Number</Text>
                    <InputField
                        icon="call-outline"
                        placeholder="e.g. 9876543210"
                        value={contact}
                        onChangeText={handleContactChange} // <-- Use our numeric-only handler
                        keyboardType="phone-pad"
                        maxLength={10} // <-- Stops typing at 10 digits
                    />

                    <Text style={styles.inputLabel}>Password</Text>
                    <InputField
                        icon="lock-closed-outline"
                        placeholder="Create a password"
                        value={password}
                        onChangeText={setPassword}
                        isPassword={true}
                        onFocus={scrollToBottom}
                    />

                    <Text style={styles.inputLabel}>Confirm Password</Text>
                    <InputField
                        icon="shield-checkmark-outline"
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        isPassword={true}
                        onFocus={scrollToBottom}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
                    activeOpacity={0.8}
                    onPress={handleCreateAgent}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#FFF" size="small" />
                    ) : (
                        <Text style={styles.submitButtonText}>REGISTER AGENT</Text>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    scrollContent: {
        padding: 20,
    },
    headerTextContainer: {
        marginBottom: 25,
        marginTop: 10,
    },
    pageTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 6,
    },
    pageSubtitle: {
        fontSize: 14,
        color: '#64748B',
        lineHeight: 20,
    },
    formCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#64748B',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
        elevation: 4,
        marginBottom: 30,
    },
    inputLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 8,
        marginLeft: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        marginBottom: 20,
        height: 52,
    },
    iconContainer: {
        width: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: 1,
        borderRightColor: '#E2E8F0',
    },
    input: {
        flex: 1,
        height: '100%',
        paddingHorizontal: 15,
        fontSize: 15,
        color: '#0F172A',
        fontWeight: '500',
    },
    eyeIcon: {
        padding: 10,
        marginRight: 5,
    },
    submitButton: {
        backgroundColor: '#003366',
        padding: 16,
        borderRadius: 6,
        alignItems: 'center',
        marginTop: 10
    },
    submitButtonDisabled: {
        backgroundColor: '#94A3B8',
    },
    submitButtonText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: 'bold',
        letterSpacing: 1
    }
});