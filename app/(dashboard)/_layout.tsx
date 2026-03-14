// app/(dashboard)/_layout.tsx
import { Drawer } from 'expo-router/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Matching your exact path from the screenshot!
import SideBar from '../../components/ui/SideBar';

export default function DashboardLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            {/* By adding screenOptions={{ headerShown: false }} right here,
              it hides the default Expo header for EVERY screen inside this folder!
            */}
            <Drawer
                drawerContent={(props) => <SideBar {...props} />}
                screenOptions={{ headerShown: false }}
            >
                <Drawer.Screen
                    name="index"
                    options={{ drawerLabel: 'Dashboard' }}
                />

                <Drawer.Screen
                    name="create-agent"
                    options={{ drawerLabel: 'Create Agent' }}
                />
                <Drawer.Screen
                    name="manage-agent"
                    options={{ drawerLabel: 'Manage Agent' }}
                />

            </Drawer>
        </GestureHandlerRootView>
    );
}