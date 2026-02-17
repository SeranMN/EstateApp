import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { Card, Title, Paragraph, IconButton, FAB, Button, Text } from 'react-native-paper';
import { useRouter, useFocusEffect } from 'expo-router';
import { getWorkLogs, deleteWorkLog } from '../../src/db/workLogs';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function WorkLogListScreen() {
    const router = useRouter();
    const [logs, setLogs] = useState([]);
    const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    const [endDate, setEndDate] = useState(new Date());
    const [showStart, setShowStart] = useState(false);
    const [showEnd, setShowEnd] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadLogs();
        }, [startDate, endDate])
    );

    const loadLogs = async () => {
        try {
            const startStr = startDate.toISOString().split('T')[0];
            const endStr = endDate.toISOString().split('T')[0];
            const data = await getWorkLogs(startStr, endStr);
            setLogs(data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load logs');
        }
    };

    const handleDelete = (id) => {
        Alert.alert('Delete Log', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await deleteWorkLog(id);
                        loadLogs();
                    } catch (error) {
                        console.error(error);
                        Alert.alert('Error', 'Failed to delete log');
                    }
                }
            }
        ]);
    };

    const handleEdit = (item) => {
        // Navigate to work-log screen with params
        router.push({
            pathname: '/operations/work-log',
            params: {
                id: item.id,
                employee_id: item.employee_id,
                work_type_id: item.work_type_id,
                section_id: item.section_id,
                weight_or_count: item.weight_or_count,
                date: item.date,
                target_weight: item.target_weight
            }
        });
    };

    const onChangeStart = (event, selectedDate) => {
        setShowStart(false);
        if (selectedDate) {
            setStartDate(selectedDate);
        }
    };

    const onChangeEnd = (event, selectedDate) => {
        setShowEnd(false);
        if (selectedDate) {
            setEndDate(selectedDate);
        }
    };

    const renderItem = ({ item }) => (
        <Card style={styles.card} onPress={() => handleEdit(item)}>
            <Card.Content>
                <View style={styles.row}>
                    <Title>{item.employee_name}</Title>
                    <Text style={styles.date}>{item.date}</Text>
                </View>
                <Paragraph>{item.work_type_name} - {item.section_name}</Paragraph>
                <View style={styles.row}>
                    <Paragraph>Amt: {item.weight_or_count} {item.target_weight ? `(Target: ${item.target_weight})` : ''}</Paragraph>
                    <IconButton icon="delete" size={20} onPress={() => handleDelete(item.id)} />
                </View>
            </Card.Content>
        </Card>
    );

    return (
        <View style={styles.container}>
            <View style={styles.filterContainer}>
                <Button onPress={() => setShowStart(true)} mode="outlined" style={styles.dateBtn}>
                    {startDate.toISOString().split('T')[0]}
                </Button>
                <Text style={styles.toText}>to</Text>
                <Button onPress={() => setShowEnd(true)} mode="outlined" style={styles.dateBtn}>
                    {endDate.toISOString().split('T')[0]}
                </Button>
            </View>

            {showStart && (
                <DateTimePicker
                    value={startDate}
                    mode="date"
                    display="default"
                    onChange={onChangeStart}
                />
            )}
            {showEnd && (
                <DateTimePicker
                    value={endDate}
                    mode="date"
                    display="default"
                    onChange={onChangeEnd}
                />
            )}

            <FlatList
                data={logs}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />

            <FAB
                style={styles.fab}
                icon="plus"
                onPress={() => router.push('/operations/work-log')}
                label="New Log"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    filterContainer: {
        flexDirection: 'row',
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        elevation: 2,
    },
    dateBtn: {
        flex: 1,
        marginHorizontal: 5,
    },
    toText: {
        marginHorizontal: 5,
    },
    list: {
        padding: 10,
        paddingBottom: 80,
    },
    card: {
        marginBottom: 10,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    date: {
        fontSize: 12,
        color: '#666',
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
    },
});
