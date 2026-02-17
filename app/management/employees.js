import { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Card, Title, Paragraph, IconButton, FAB, Portal, Modal, Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import SearchableSelect from '../../src/components/SearchableSelect';
import { getEmployees, addEmployee, deleteEmployee } from '../../src/db/employees';
import { getSections } from '../../src/db/sections';

export default function EmployeesScreen() {
    const router = useRouter();
    const [employees, setEmployees] = useState([]);
    const [sections, setSections] = useState([]);
    const [visible, setVisible] = useState(false);
    const [loading, setLoading] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [telNo, setTelNo] = useState('');
    const [idCardNo, setIdCardNo] = useState('');
    const [selectedSectionId, setSelectedSectionId] = useState(null);

    // Menu State

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [empData, sectData] = await Promise.all([getEmployees(), getSections()]);
            setEmployees(empData);
            setSections(sectData);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load data');
        }
    };

    const handleAddEmployee = async () => {
        if (!name || !selectedSectionId) {
            Alert.alert('Error', 'Name and Section are required');
            return;
        }

        setLoading(true);
        try {
            await addEmployee({
                name,
                tel_no: telNo,
                id_card_no: idCardNo,
                section_id: selectedSectionId
            });
            resetForm();
            setVisible(false);
            loadData();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to add employee: ' + (error.message || JSON.stringify(error)));
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setName('');
        setTelNo('');
        setIdCardNo('');
        setSelectedSectionId(null);
    };

    const handleDelete = async (id) => {
        Alert.alert('Delete', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await deleteEmployee(id);
                        loadData();
                    } catch (e) {
                        console.error(e);
                    }
                }
            }
        ]);
    };

    const renderItem = ({ item }) => (
        <Card style={styles.card} onPress={() => router.push(`/management/employee/${item.id}`)}>
            <Card.Content>
                <View style={styles.row}>
                    <Title>{item.name}</Title>
                    <IconButton icon="delete" onPress={() => handleDelete(item.id)} />
                </View>
                <Paragraph>Section: {item.section_name}</Paragraph>
                <Paragraph>Tel: {item.tel_no} | ID: {item.id_card_no}</Paragraph>
            </Card.Content>
        </Card>
    );

    return (
        <View style={styles.container}>
            <Button mode="contained" icon="plus" onPress={() => setVisible(true)} style={styles.topButton}>
                Add New Employee
            </Button>

            <FlatList
                data={employees}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />

            <Portal>
                <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
                    <ScrollView>
                        <Title style={styles.modalTitle}>Add Employee</Title>
                        <TextInput
                            label="Name (Mandatory)"
                            value={name}
                            onChangeText={setName}
                            style={styles.input}
                        />
                        <TextInput
                            label="Tel No (Optional)"
                            value={telNo}
                            onChangeText={setTelNo}
                            keyboardType="phone-pad"
                            style={styles.input}
                        />
                        <TextInput
                            label="ID Card No (Optional)"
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

                        <Button mode="contained" onPress={handleAddEmployee} loading={loading} style={styles.button}>
                            Save Employee
                        </Button>
                        <Button onPress={() => setVisible(false)} style={styles.button}>Cancel</Button>
                    </ScrollView>
                </Modal>
            </Portal>

            <FAB
                style={styles.fab}
                icon="plus"
                onPress={() => setVisible(true)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    topButton: {
        margin: 10,
    },
    list: {
        padding: 10,
    },
    card: {
        marginBottom: 10,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
    },
    modal: {
        backgroundColor: 'white',
        padding: 20,
        margin: 20,
        borderRadius: 8,
    },
    modalTitle: {
        marginBottom: 15,
        textAlign: 'center',
    },
    input: {
        marginBottom: 10,
    },
    button: {
        marginTop: 10,
    }
});
