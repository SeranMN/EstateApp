import { Stack } from 'expo-router';

export default function OperationsLayout() {
    return (
        <Stack>
            <Stack.Screen name="index" options={{ title: 'Work Logs' }} />
            <Stack.Screen name="work-log" options={{ title: 'Log Entry' }} />
            <Stack.Screen name="credit" options={{ title: 'Credit Details' }} />
        </Stack>
    );
}
