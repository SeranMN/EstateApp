import React, { useState } from 'react';
import { View, Modal, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { TextInput, Button, Text, Card, Title, IconButton } from 'react-native-paper';

export default function SearchableSelect({ items, value, onSelect, label, itemLabelField = 'name' }) {
    const [visible, setVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const safeItems = items || [];
    const filteredItems = safeItems.filter(item =>
        item[itemLabelField]?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const selectedItem = safeItems.find(item => item.id === value);
    const selectedLabel = selectedItem ? selectedItem[itemLabelField] : `Select ${label}`;

    const handleSelect = (item) => {
        onSelect(item.id);
        setVisible(false);
        setSearchQuery('');
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={() => setVisible(true)} style={styles.selector}>
                <Text style={styles.selectorText}>{selectedLabel}</Text>
                <IconButton icon="chevron-down" size={20} />
            </TouchableOpacity>

            <Modal visible={visible} animationType="slide" onRequestClose={() => setVisible(false)}>
                <View style={styles.modalContainer}>
                    <View style={styles.header}>
                        <Title>Select {label}</Title>
                        <IconButton icon="close" onPress={() => setVisible(false)} />
                    </View>

                    <TextInput
                        placeholder="Search..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        style={styles.searchInput}
                        mode="outlined"
                    />

                    <FlatList
                        data={filteredItems}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity onPress={() => handleSelect(item)}>
                                <Card style={styles.itemCard}>
                                    <Card.Content>
                                        <Text>{item[itemLabelField]}</Text>
                                    </Card.Content>
                                </Card>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={<Text style={styles.emptyText}>No items found</Text>}
                    />
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 15,
    },
    selector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        padding: 10,
        backgroundColor: '#fff',
    },
    selectorText: {
        fontSize: 16,
    },
    modalContainer: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    searchInput: {
        marginBottom: 15,
    },
    itemCard: {
        marginBottom: 8,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#666',
    },
});
