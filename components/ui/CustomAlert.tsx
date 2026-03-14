// src/components/ui/CustomAlert.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CustomAlert = ({
                         visible,
                         title,
                         message,
                         type = 'info',
                         onClose,
                         buttonText = "Okay",
                         showCancel = false,           // <-- New prop for dual buttons
                         onCancel = () => {},         // <-- New prop for cancel action
                         cancelText = "Cancel"
                     }) => {

    const getAlertConfig = () => {
        switch (type) {
            case 'success': return { icon: 'checkmark', color: '#10B981', bgColor: '#D1FAE5' };
            case 'error': return { icon: 'close', color: '#EF4444', bgColor: '#FEE2E2' };
            case 'warning': return { icon: 'warning', color: '#D97706', bgColor: '#FEF3C7' };
            default: return { icon: 'information', color: '#003366', bgColor: '#E0E7FF' };
        }
    };

    const config = getAlertConfig();

    return (
        <Modal transparent={true} animationType="fade" visible={visible} onRequestClose={showCancel ? onCancel : onClose}>
            <View style={styles.backdrop}>
                <View style={styles.alertCard}>

                    <View style={[styles.iconContainer, { backgroundColor: config.bgColor }]}>
                        <Ionicons name={config.icon} size={32} color={config.color} />
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    {/* Button Layout: Row for Confirmations, Single for Alerts */}
                    <View style={styles.buttonRow}>
                        {showCancel && (
                            <TouchableOpacity
                                style={[styles.button, styles.cancelButton]}
                                activeOpacity={0.8}
                                onPress={onCancel}
                            >
                                <Text style={styles.cancelButtonText}>{cancelText}</Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: config.color, flex: 1 }]}
                            activeOpacity={0.8}
                            onPress={onClose}
                        >
                            <Text style={styles.buttonText}>{buttonText}</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.65)', justifyContent: 'center', alignItems: 'center', padding: 20 },
    alertCard: { backgroundColor: '#FFFFFF', width: '85%', borderRadius: 24, padding: 24, paddingTop: 40, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 10 },
    iconContainer: { position: 'absolute', top: -35, width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#FFFFFF', elevation: 5 },
    title: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginBottom: 8, marginTop: 10, textAlign: 'center' },
    message: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
    buttonRow: { flexDirection: 'row', width: '100%', gap: 12 },
    button: { paddingVertical: 14, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    cancelButton: { flex: 1, backgroundColor: '#F1F5F9' },
    cancelButtonText: { color: '#64748B', fontSize: 15, fontWeight: 'bold' },
    buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', letterSpacing: 0.5 }
});

export default CustomAlert;