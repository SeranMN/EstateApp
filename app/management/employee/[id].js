import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, FlatList, useWindowDimensions } from 'react-native';
import { TextInput, Button, Title, Card, Paragraph, Text, ActivityIndicator } from 'react-native-paper';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import SearchableSelect from '../../../src/components/SearchableSelect';
import { getEmployeeById, updateEmployee } from '../../../src/db/employees';
import { getSections } from '../../../src/db/sections';
import { getWorkLogsByEmployee } from '../../../src/db/workLogs';
import { getCredits } from '../../../src/db/credit';

export default function EmployeeDetailsScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const layout = useWindowDimensions();

    const [loading, setLoading] = useState(true);
    const [employee, setEmployee] = useState(null);
    const [sections, setSections] = useState([]);
    const [workLogs, setWorkLogs] = useState([]);
    const [credits, setCredits] = useState([]);

    // Tab State
    const [index, setIndex] = useState(0);
    const [routes] = useState([
        { key: 'general', title: 'General' },
        { key: 'logs', title: 'Work Logs' },
        { key: 'credits', title: 'Credits' },
    ]);

    // Edit Form State
    const [name, setName] = useState('');
    const [telNo, setTelNo] = useState('');
    const [idCardNo, setIdCardNo] = useState('');
    const [selectedSectionId, setSelectedSectionId] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (id) {
            loadData();
        }
    }, [id]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [empData, sectData, logData, creditData] = await Promise.all([
                getEmployeeById(id),
                getSections(),
                getWorkLogsByEmployee(id),
                getCredits(id)
            ]);

            setEmployee(empData);
            setSections(sectData);
            setWorkLogs(logData);
            setCredits(creditData);

            // Init Form
            if (empData) {
                setName(empData.name);
                setTelNo(empData.tel_no || '');
                setIdCardNo(empData.id_card_no || '');
                setSelectedSectionId(empData.section_id);
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load employee details');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!name || !selectedSectionId) {
            Alert.alert('Error', 'Name and Section are required');
            return;
        }

        setSaving(true);
        try {
            await updateEmployee({
                id: id,
                name,
                tel_no: telNo,
                id_card_no: idCardNo,
                section_id: selectedSectionId
            });
            Alert.alert('Success', 'Employee updated');
            loadData(); // Reload to refresh data
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to update employee');
        } finally {
            setSaving(false);
        }
    };

    const GenericRoute = () => (
        <ScrollView style={styles.tabContent}>
            <TextInput
                label="Name"
                value={name}
                onChangeText={setName}
                style={styles.input}
            />
            <TextInput
                label="Tel No"
                value={telNo}
                onChangeText={setTelNo}
                keyboardType="phone-pad"
                style={styles.input}
            />
            <TextInput
                label="ID Card No"
                value={idCardNo}
                onChangeText={setIdCardNo}
                style={styles.input}
            />
            <SearchableSelect
                label="Section"
                items={sections}
                value={selectedSectionId}
                onSelect={setSelectedSectionId}
            />
            <Button mode="contained" onPress={handleUpdate} loading={saving} style={styles.button}>
                Update Details
            </Button>
        </ScrollView>
    );

    const LogsRoute = () => (
        <FlatList
            data={workLogs}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
                <Card style={styles.card}>
                    <Card.Content>
                        <Title>{item.date}</Title>
                        <Paragraph>{item.work_type_name} - {item.weight_or_count} ({item.section_name})</Paragraph>
                        {item.target_weight && <Paragraph>Target: {item.target_weight}</Paragraph>}
                    </Card.Content>
                </Card>
            )}
            contentContainerStyle={styles.list}
        />
    );

    const CreditsRoute = () => (
        <FlatList
            data={credits}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
                <Card style={styles.card}>
                    <Card.Content>
                        <Title>{item.amount.toFixed(2)}</Title>
                        <Paragraph>{item.date} - {item.description}</Paragraph>
                    </Card.Content>
                </Card>
            )}
            contentContainerStyle={styles.list}
        />
    );

    const renderScene = SceneMap({
        general: GenericRoute,
        logs: LogsRoute,
        credits: CreditsRoute,
    });

    if (loading) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" /></View>;
    }

    if (!employee) {
        return <View style={styles.container}><Text>Employee not found</Text></View>;
    }

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: employee.name }} />
            <TabView
                navigationState={{ index, routes }}
                renderScene={renderScene}
                onIndexChange={setIndex}
                initialLayout={{ width: layout.width }}
                renderTabBar={props => <TabBar {...props} style={{ backgroundColor: '#6200ee' }} />}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    tabContent: {
        padding: 20,
    },
    input: {
        marginBottom: 15,
    },
    button: {
        marginTop: 10,
    },
    list: {
        padding: 10,
    },
    card: {
        marginBottom: 10,
    }
});
