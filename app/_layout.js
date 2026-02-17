import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { PaperProvider, ActivityIndicator } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { supabase } from '../src/db/supabase';
import { theme } from '../src/theme';

export default function RootLayout() {
    const [session, setSession] = useState(null);
    const [initialized, setInitialized] = useState(false);
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        // Check initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setInitialized(true);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (!initialized) return;

        const inAuthGroup = segments[0] === 'login';

        if (session && inAuthGroup) {
            // Redirect to home if logged in and trying to access login
            router.replace('/');
        } else if (!session && !inAuthGroup) {
            // Redirect to login if not logged in
            router.replace('/login');
        }
    }, [session, initialized, segments]);

    if (!initialized) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <SafeAreaProvider>
            <PaperProvider theme={theme}>
                <Stack
                    screenOptions={{
                        headerStyle: {
                            backgroundColor: theme.colors.primary,
                        },
                        headerTintColor: theme.colors.onPrimary,
                        headerTitleStyle: {
                            fontWeight: 'bold',
                        },
                    }}
                >
                    <Stack.Screen name="index" options={{ title: 'Dashboard' }} />
                    <Stack.Screen name="login" options={{ title: 'Login', headerShown: false }} />
                    <Stack.Screen name="management" options={{ title: 'Management', headerShown: false }} />
                    <Stack.Screen name="operations" options={{ title: 'Operations', headerShown: false }} />
                    <Stack.Screen name="reports" options={{ title: 'Reports', headerShown: false }} />
                </Stack>
            </PaperProvider>
        </SafeAreaProvider>
    );
}
