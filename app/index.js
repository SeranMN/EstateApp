import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { Button, Card, Title, Paragraph } from 'react-native-paper';

export default function Dashboard() {
    return (
        <ScrollView style={styles.container}>
            <View style={styles.grid}>
                <Card style={styles.card} onPress={() => router.push('/management/employees')}>
                    <Card.Content>
                        <Title>Employees</Title>
                        <Paragraph>Manage Staff</Paragraph>
                    </Card.Content>
                </Card>

                <Card style={styles.card} onPress={() => router.push('/management/sections')}>
                    <Card.Content>
                        <Title>Sections</Title>
                        <Paragraph>Manage Estate Sections</Paragraph>
                    </Card.Content>
                </Card>

                <Card style={styles.card} onPress={() => router.push('/management/work-types')}>
                    <Card.Content>
                        <Title>Work Types</Title>
                        <Paragraph>Rates & OT</Paragraph>
                    </Card.Content>
                </Card>

                <Card style={styles.card} onPress={() => router.push('/operations')}>
                    <Card.Content>
                        <Title>Work Logs</Title>
                        <Paragraph>View & Add Entries</Paragraph>
                    </Card.Content>
                </Card>

                <Card style={styles.card} onPress={() => router.push('/operations/credit')}>
                    <Card.Content>
                        <Title>Credit</Title>
                        <Paragraph>Advance/Loans</Paragraph>
                    </Card.Content>
                </Card>

                <Card style={styles.card} onPress={() => router.push('/reports/salary')}>
                    <Card.Content>
                        <Title>Salary</Title>
                        <Paragraph>Calculate & View</Paragraph>
                    </Card.Content>
                </Card>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
        backgroundColor: '#f5f5f5',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    card: {
        width: '48%',
        marginBottom: 15,
        elevation: 4,
    },
});
