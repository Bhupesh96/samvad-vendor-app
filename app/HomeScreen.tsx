import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Import the Header component we created earlier
// Adjust the path based on your folder structure
import Header from '../components/ui/Header';

const HomeScreen = ({ navigation }) => {
    const [vendorName, setVendorName] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Fetch the vendor's name from storage when the screen loads
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const vendorData = await AsyncStorage.getItem('vendorInfo');
                if (vendorData) {
                    const parsedData = JSON.parse(vendorData);
                    setVendorName(parsedData.name || 'Vendor');
                }
            } catch (error) {
                console.error("Failed to load user data", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserData();
    }, []);

    // A reusable component for the Stat Cards
    const StatCard = ({ title, count, icon, color }) => (
        <View style={[styles.statCard, { borderBottomColor: color }]}>
            <View style={[styles.iconWrapper, { backgroundColor: color + '20' }]}>
                <Ionicons name={icon} size={24} color={color} />
            </View>
            <Text style={styles.statCount}>{count}</Text>
            <Text style={styles.statTitle}>{title}</Text>
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#003366" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* The Custom Header */}
            <Header title="Dashboard" navigation={navigation} />

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Welcome Section */}
                <View style={styles.welcomeSection}>
                    <Text style={styles.greeting}>Welcome back,</Text>
                    <Text style={styles.vendorName}>{vendorName}</Text>
                    <Text style={styles.dateText}>
                        {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </Text>
                </View>

                {/* KPI / Stats Grid */}
                <Text style={styles.sectionTitle}>Overview</Text>
                <View style={styles.statsGrid}>
                    <StatCard title="Active Campaigns" count="12" icon="megaphone-outline" color="#0284C7" />
                    <StatCard title="Pending Approvals" count="3" icon="time-outline" color="#D97706" />
                    <StatCard title="Completed" count="45" icon="checkmark-circle-outline" color="#16A34A" />
                    <StatCard title="New Tenders" count="8" icon="document-text-outline" color="#DC2626" />
                </View>

                {/* Recent Activity / Announcements Section */}
                <View style={styles.activityHeader}>
                    <Text style={styles.sectionTitle}>Recent Announcements</Text>
                    <TouchableOpacity>
                        <Text style={styles.viewAllText}>View All</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.activityCard}>
                    <View style={styles.activityItem}>
                        <View style={[styles.activityDot, { backgroundColor: '#0284C7' }]} />
                        <View style={styles.activityTextContent}>
                            <Text style={styles.activityTitle}>New PR Campaign Released</Text>
                            <Text style={styles.activityTime}>Ministry of Health • 2 hours ago</Text>
                        </View>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.activityItem}>
                        <View style={[styles.activityDot, { backgroundColor: '#16A34A' }]} />
                        <View style={styles.activityTextContent}>
                            <Text style={styles.activityTitle}>Payment Processed: Invoice #9021</Text>
                            <Text style={styles.activityTime}>Finance Dept • 1 day ago</Text>
                        </View>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.activityItem}>
                        <View style={[styles.activityDot, { backgroundColor: '#D97706' }]} />
                        <View style={styles.activityTextContent}>
                            <Text style={styles.activityTitle}>Update your KYC Documents</Text>
                            <Text style={styles.activityTime}>System Admin • 3 days ago</Text>
                        </View>
                    </View>
                </View>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F0F4F8',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F0F4F8',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    welcomeSection: {
        marginBottom: 25,
    },
    greeting: {
        fontSize: 16,
        color: '#64748B',
        fontWeight: '500',
    },
    vendorName: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#0F172A',
        marginTop: 2,
    },
    dateText: {
        fontSize: 13,
        color: '#94A3B8',
        marginTop: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 15,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    statCard: {
        backgroundColor: '#FFF',
        width: '48%', // Leaves a small gap between cards
        padding: 15,
        borderRadius: 12,
        marginBottom: 15,
        borderBottomWidth: 4, // Adds a nice color accent at the bottom
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
    },
    iconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    statCount: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    statTitle: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
        marginTop: 2,
    },
    activityHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    viewAllText: {
        color: '#003366',
        fontWeight: '600',
        fontSize: 14,
    },
    activityCard: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
    },
    activityDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 15,
    },
    activityTextContent: {
        flex: 1,
    },
    activityTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 3,
    },
    activityTime: {
        fontSize: 12,
        color: '#94A3B8',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginVertical: 5,
    }
});

export default HomeScreen;