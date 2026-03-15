// app/(dashboard)/_layout.tsx
import { Drawer } from 'expo-router/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import SideBar from '../../components/ui/SideBar';

export default function DashboardLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <Drawer
                drawerContent={(props) => <SideBar {...props} />}
                screenOptions={{ headerShown: false }}
            >
                <Drawer.Screen
                    name="index"
                    options={{ drawerLabel: 'Dashboard' }}
                />

                {/* Field Agent Screens */}
                <Drawer.Screen
                    name="create-agent"
                    options={{ drawerLabel: 'Create Agent' }}
                />
                <Drawer.Screen
                    name="manage-agents" // <-- FIX: Changed to plural to match your filename!
                    options={{ drawerLabel: 'Manage Agents' }}
                />

                {/* Campaign Screens we just added! */}
                <Drawer.Screen
                    name="assigned-campaigns"
                    options={{ drawerLabel: 'Assigned Campaigns' }}
                />
                <Drawer.Screen
                    name="hoarding-details"
                    options={{ drawerLabel: 'Hoarding Details' }}
                />

                {/* For the next screen we build */}
                <Drawer.Screen
                    name="assign-field-agent"
                    options={{ drawerLabel: 'Assign Field Agent' }}
                />

            </Drawer>
        </GestureHandlerRootView>
    );
}