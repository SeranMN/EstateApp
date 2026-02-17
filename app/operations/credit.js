import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, FlatList } from 'react-native';
import { TextInput, Button, Title, Card, Paragraph, Text, IconButton, Portal, Modal, FAB } from 'react-native-paper';
import SearchableSelect from '../../src/components/SearchableSelect';
import { getEmployees } from '../../src/db/employees';
import { addCredit, getCredits } from '../../src/db/credit';

export default function CreditScreen() {
    const [employees, setEmployees] = useState([]);
    const [credits, setCredits] = useState([]);
    const [loading, setLoading] = useState(false);
    const [visible, setVisible] = useState(false);

    // Form State
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        loadCredits();
    }, [selectedEmployeeId]);

    const loadData = async () => {
        try {
            const empData = await getEmployees();
            setEmployees(empData);
            loadCredits();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load employees');
        }
    };

    const loadCredits = async () => {
        try {
            const data = await getCredits(selectedEmployeeId);
            setCredits(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSave = async () => {
        if (!selectedEmployeeId || !amount || !date) {
            Alert.alert('Error', 'Employee, Amount and Date are required');
            return;
        }

        setLoading(true);
        try {
            await addCredit({
                employee_id: selectedEmployeeId,
                amount: parseFloat(amount),
                date: date,
                description: description
            });
            Alert.alert('Success', 'Credit saved');
            setAmount('');
            setDescription('');
            setVisible(false);
            loadCredits();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save credit');
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }) => (
        <Card style={styles.card}>
            <Card.Content>
                <Title>{item.employee_name}</Title>
                <Paragraph>Amount: {item.amount.toFixed(2)}</Paragraph>
                <Paragraph>{item.date} - {item.description}</Paragraph>
            </Card.Content>
        </Card>
    );

    return (
        <View style={styles.container}>
            <Title style={styles.title}>All Credits</Title>

            <Button mode="contained" icon="plus" onPress={() => setVisible(true)} style={styles.topButton}>
                Add New Credit
            </Button>

            <FlatList
                data={credits}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />

            <Portal>
                <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
                    <ScrollView>
                        <Title style={styles.modalTitle}>Add Credit</Title>

                        <Button mode="contained" onPress={handleSave} loading={loading} style={styles.modalButton}>
                            Save Credit
                        </Button>

                        <SearchableSelect
                            label="Employee"
                            items={employees}
                            value={selectedEmployeeId}
                            onSelect={setSelectedEmployeeId}
                        />

                        <TextInput
                            label="Amount"
                            value={amount}
                            onChangeText={setAmount}
                            keyboardType="numeric"
                            style={styles.input}
                        />

                        <TextInput
                            label="Description (Optional)"
                            value={description}
                            onChangeText={setDescription}
                            style={styles.input}
                        />

                        <TextInput
                            label="Date (YYYY-MM-DD)"
                            value={date}
                            onChangeText={setDate}
                            style={styles.input}
                        />

                        <Button onPress={() => setVisible(false)} style={styles.modalButton}>Cancel</Button>
                    </ScrollView>
                </Modal>
            </Portal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 10,
    },
    title: {
        marginBottom: 10,
        textAlign: 'center',
    },
    topButton: {
        marginBottom: 10,
    },
    list: {
        paddingBottom: 20,
    },
    card: {
        marginBottom: 10,
    },
    modal: {
        backgroundColor: 'white',
        padding: 20,
        margin: 20,
        borderRadius: 8,
        maxHeight: '80%',
    },
    modalTitle: {
        marginBottom: 15,
        textAlign: 'center',
    },
    input: {
        marginBottom: 15,
    },
    modalButton: {
        marginBottom: 15,
    }
});
