import { Stack } from 'expo-router';

export default function ReportsLayout() {
    return (
        <Stack>
            <Stack.Screen name="salary" options={{ title: 'Salary Reports' }} />
        </Stack>
    );
}
