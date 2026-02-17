import { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Card, Title, Paragraph, IconButton, FAB, Portal, Modal, Switch, Text } from 'react-native-paper';
import { getWorkTypes, addWorkType, deleteWorkType, updateWorkType } from '../../src/db/workTypes';

export default function WorkTypesScreen() {
    const [workTypes, setWorkTypes] = useState([]);
    const [visible, setVisible] = useState(false);
    const [loading, setLoading] = useState(false);

    // Form State
    const [editingId, setEditingId] = useState(null);
    const [typeName, setTypeName] = useState('');
    const [rate, setRate] = useState('');
    const [weightPerRate, setWeightPerRate] = useState('');
    const [otRate, setOtRate] = useState('');
    const [isAverage, setIsAverage] = useState(false);

    useEffect(() => {
        loadWorkTypes();
    }, []);

    const loadWorkTypes = async () => {
        try {
            const data = await getWorkTypes();
            setWorkTypes(data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load work types');
        }
    };

    const handleSaveWorkType = async () => {
        if (!typeName || !rate || !otRate) {
            Alert.alert('Error', 'Name, Rate, and OT Rate are required');
            return;
        }

        setLoading(true);
        try {
            const workTypeData = {
                type_name: typeName,
                rate: parseFloat(rate),
                weight_per_rate: weightPerRate ? parseFloat(weightPerRate) : null,
                is_average: isAverage,
                ot_rate: parseFloat(otRate)
            };

            if (editingId) {
                await updateWorkType({ ...workTypeData, id: editingId });
            } else {
                await addWorkType(workTypeData);
            }

            resetForm();
            setVisible(false);
            loadWorkTypes();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save work type: ' + (error.message || JSON.stringify(error)));
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setTypeName('');
        setRate('');
        setWeightPerRate('');
        setOtRate('');
        setIsAverage(false);
    };

    const handleEdit = (item) => {
        setEditingId(item.id);
        setTypeName(item.type_name);
        setRate(item.rate.toString());
        setWeightPerRate(item.weight_per_rate ? item.weight_per_rate.toString() : '');
        setOtRate(item.ot_rate ? item.ot_rate.toString() : '');
        setIsAverage(item.is_average === 1);
        setVisible(true);
    };

    const handleDelete = async (id) => {
        Alert.alert('Delete', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await deleteWorkType(id);
                        loadWorkTypes();
                    } catch (e) {
                        console.error(e);
                    }
                }
            }
        ]);
    };

    const renderItem = ({ item }) => (
        <Card style={styles.card} onPress={() => handleEdit(item)}>
            <Card.Content>
                <View style={styles.row}>
                    <Title>{item.type_name}</Title>
                    <IconButton icon="delete" onPress={() => handleDelete(item.id)} />
                </View>
                <Paragraph>Rate: {item.rate} | OT: {item.ot_rate}</Paragraph>
                {item.is_average === 1 && <Paragraph>Weight/Rate: {item.weight_per_rate} (Avg)</Paragraph>}
            </Card.Content>
        </Card>
    );

    return (
        <View style={styles.container}>
            <Button mode="contained" icon="plus" onPress={() => { resetForm(); setVisible(true); }} style={styles.topButton}>
                Add Work Type
            </Button>

            <FlatList
                data={workTypes}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />

            <Portal>
                <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
                    <ScrollView>
                        <Title style={styles.modalTitle}>{editingId ? 'Edit Work Type' : 'Add Work Type'}</Title>
                        <TextInput
                            label="Work Type Name"
                            value={typeName}
                            onChangeText={setTypeName}
                            style={styles.input}
                        />
                        <TextInput
                            label="Rate (Currency)"
                            value={rate}
                            onChangeText={setRate}
                            keyboardType="numeric"
                            style={styles.input}
                        />
                        <TextInput
                            label="OT Rate"
                            value={otRate}
                            onChangeText={setOtRate}
                            keyboardType="numeric"
                            style={styles.input}
                        />
                        <TextInput
                            label="Target Weight (Daily Goal)"
                            value={weightPerRate}
                            onChangeText={setWeightPerRate}
                            keyboardType="numeric"
                            style={styles.input}
                        />
                        <View style={styles.switchContainer}>
                            <Text>Is Average Calculation?</Text>
                            <Switch value={isAverage} onValueChange={setIsAverage} />
                        </View>

                        <Button mode="contained" onPress={handleSaveWorkType} loading={loading} style={styles.button}>
                            {editingId ? 'Update Work Type' : 'Save Work Type'}
                        </Button>
                        <Button onPress={() => setVisible(false)} style={styles.button}>Cancel</Button>
                    </ScrollView>
                </Modal>
            </Portal>

            <FAB
                style={styles.fab}
                icon="plus"
                onPress={() => { resetForm(); setVisible(true); }}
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
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    button: {
        marginTop: 10,
    }
});
