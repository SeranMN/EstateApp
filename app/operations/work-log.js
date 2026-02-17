import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Title, Text } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import SearchableSelect from '../../src/components/SearchableSelect';
import { getEmployees } from '../../src/db/employees';
import { getWorkTypes } from '../../src/db/workTypes';
import { getSections } from '../../src/db/sections';
import { addWorkLog, updateWorkLog } from '../../src/db/workLogs';

export default function WorkLogScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const isEditing = !!params.id;

    const [employees, setEmployees] = useState([]);
    const [workTypes, setWorkTypes] = useState([]);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(false);

    // Form State
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(params.employee_id ? parseInt(params.employee_id) : null);
    const [selectedWorkTypeId, setSelectedWorkTypeId] = useState(params.work_type_id ? parseInt(params.work_type_id) : null);
    const [selectedSectionId, setSelectedSectionId] = useState(params.section_id ? parseInt(params.section_id) : null);
    const [weightOrCount, setWeightOrCount] = useState(params.weight_or_count ? params.weight_or_count.toString() : '');
    const [date, setDate] = useState(params.date || new Date().toISOString().split('T')[0]);
    const [targetWeight, setTargetWeight] = useState(params.target_weight && params.target_weight !== 'null' ? params.target_weight.toString() : '');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [empData, wtData, sectData] = await Promise.all([
                getEmployees(),
                getWorkTypes(),
                getSections()
            ]);
            setEmployees(empData);
            setWorkTypes(wtData);
            setSections(sectData);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load data');
        }
    };

    const handleSave = async () => {
        if (!selectedEmployeeId || !selectedWorkTypeId || !selectedSectionId || !weightOrCount || !date) {
            Alert.alert('Error', 'All fields are required');
            return;
        }

        setLoading(true);
        try {
            const selectedWorkType = workTypes.find(w => w.id === selectedWorkTypeId);
            // Default to work type's weight if input is empty
            const finalTargetWeight = targetWeight ? parseFloat(targetWeight) : (selectedWorkType?.weight_per_rate || null);

            const logData = {
                employee_id: selectedEmployeeId,
                work_type_id: selectedWorkTypeId,
                section_id: selectedSectionId,
                weight_or_count: parseFloat(weightOrCount),
                date: date,
                target_weight: finalTargetWeight
            };

            if (isEditing) {
                await updateWorkLog({ ...logData, id: params.id });
                Alert.alert('Success', 'Work log updated');
                router.back();
            } else {
                await addWorkLog(logData);
                Alert.alert('Success', 'Work log saved');
                // Reset common fields for faster entry
                setWeightOrCount('');
                setTargetWeight('');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save log: ' + (error.message || JSON.stringify(error)));
        } finally {
            setLoading(false);
        }
    };


    return (
        <ScrollView style={styles.container}>
            <Title style={styles.title}>{isEditing ? 'Edit Work Log' : 'New Work Log'}</Title>

            <Button mode="contained" onPress={handleSave} loading={loading} style={styles.topButton}>
                {isEditing ? 'Update Log' : 'Save Log'}
            </Button>

            <SearchableSelect
                label="Employee"
                items={employees}
                value={selectedEmployeeId}
                onSelect={setSelectedEmployeeId}
            />

            <SearchableSelect
                label="Work Type"
                items={workTypes}
                value={selectedWorkTypeId}
                onSelect={setSelectedWorkTypeId}
                itemLabelField="type_name"
            />

            <SearchableSelect
                label="Section"
                items={sections}
                value={selectedSectionId}
                onSelect={setSelectedSectionId}
            />

            <TextInput
                label="Weight or Count"
                value={weightOrCount}
                onChangeText={setWeightOrCount}
                keyboardType="numeric"
                style={styles.input}
            />

            <TextInput
                label="Date (YYYY-MM-DD)"
                value={date}
                onChangeText={setDate}
                style={styles.input}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff',
    },
    title: {
        marginBottom: 20,
        textAlign: 'center',
    },
    input: {
        marginBottom: 15,
    },
    topButton: {
        marginBottom: 20,
    }
});
