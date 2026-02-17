import { Stack } from 'expo-router';

export default function ManagementLayout() {
    return (
        <Stack>
            <Stack.Screen name="sections" options={{ title: 'Sections' }} />
            <Stack.Screen name="work-types" options={{ title: 'Work Types' }} />
            <Stack.Screen name="employees" options={{ title: 'Employees' }} />
        </Stack>
    );
}
