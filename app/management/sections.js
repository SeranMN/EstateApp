import { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Card, Title, IconButton, FAB, Dialog, Portal } from 'react-native-paper';
import { getSections, addSection, deleteSection } from '../../src/db/sections';

export default function SectionsScreen() {
    const [sections, setSections] = useState([]);
    const [visible, setVisible] = useState(false);
    const [newSectionName, setNewSectionName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadSections();
    }, []);

    const loadSections = async () => {
        try {
            const data = await getSections();
            setSections(data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load sections');
        }
    };

    const handleAddSection = async () => {
        if (!newSectionName.trim()) {
            Alert.alert('Error', 'Section name cannot be empty');
            return;
        }
        setLoading(true);
        try {
            await addSection(newSectionName);
            setNewSectionName('');
            setVisible(false);
            loadSections();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to add section: ' + (error.message || JSON.stringify(error)));
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSection = async (id) => {
        Alert.alert('Delete Section', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await deleteSection(id);
                        loadSections();
                    } catch (error) {
                        console.error(error);
                        Alert.alert('Error', 'Failed to delete section');
                    }
                }
            }
        ]);
    };

    const renderItem = ({ item }) => (
        <Card style={styles.card}>
            <Card.Content style={styles.cardContent}>
                <Title>{item.name}</Title>
                <IconButton icon="delete" onPress={() => handleDeleteSection(item.id)} />
            </Card.Content>
        </Card>
    );

    return (
        <View style={styles.container}>
            <Button mode="contained" icon="plus" onPress={() => setVisible(true)} style={styles.topButton}>
                Add New Section
            </Button>

            <FlatList
                data={sections}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />

            <Portal>
                <Dialog visible={visible} onDismiss={() => setVisible(false)}>
                    <Dialog.Title>Add New Section</Dialog.Title>
                    <Dialog.Content>
                        <TextInput
                            label="Section Name"
                            value={newSectionName}
                            onChangeText={setNewSectionName}
                        />
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setVisible(false)}>Cancel</Button>
                        <Button onPress={handleAddSection} loading={loading}>Add</Button>
                    </Dialog.Actions>
                </Dialog>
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
    cardContent: {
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
});
