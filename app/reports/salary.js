import { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, FlatList } from 'react-native';
import { TextInput, Button, Title, Card, Paragraph, Modal, Portal, Divider, Text } from 'react-native-paper';
import { calculateSalaries, saveSalaryRecord } from '../../src/db/salary';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function SalaryScreen() {
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modal State
    const [selectedResult, setSelectedResult] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);

    const handleCalculate = async () => {
        setLoading(true);
        try {
            const data = await calculateSalaries(startDate, endDate);
            setResults(data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to calculate salaries');
        } finally {
            setLoading(false);
        }
    };

    const selectedResultWithDates = selectedResult ? { ...selectedResult, startDate, endDate } : null;

    const handleSaveRecord = async () => {
        if (!selectedResultWithDates) return;
        try {
            await saveSalaryRecord(selectedResultWithDates);
            Alert.alert('Success', 'Salary record saved/updated');
            setModalVisible(false);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save record');
        }
    };

    const showDetails = (item) => {
        setSelectedResult(item);
        setModalVisible(true);
    };

    const renderItem = ({ item }) => (
        <Card style={styles.card} onPress={() => showDetails(item)}>
            <Card.Content>
                <Title>{item.employee.name}</Title>
                <Paragraph>Net Salary: {item.netSalary.toFixed(2)}</Paragraph>
                <Paragraph style={styles.subText}>Work: {item.totalWorkMetric.toFixed(2)} | Earned: {item.totalEarning.toFixed(2)} | Ded: {item.totalDeduction.toFixed(2)}</Paragraph>
            </Card.Content>
        </Card>
    );

    const generatePdf = async () => {
        if (results.length === 0) {
            Alert.alert('No Data', 'Please calculate salaries first');
            return;
        }

        const htmlContent = `
            <html>
            <head>
                <style>
                    body { font-family: Helvetica, sans-serif; padding: 20px; }
                    h1 { text-align: center; }
                    p { text-align: center; color: #666; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                    .total { font-weight: bold; }
                </style>
            </head>
            <body>
                <h1>Salary Report</h1>
                <p>Period: ${startDate} to ${endDate}</p>
                <table>
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Total Work</th>
                            <th>Total Earnings</th>
                            <th>Deductions</th>
                            <th>Net Pay</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${results.map(r => `
                            <tr>
                                <td>${r.employee.name}</td>
                                <td>${r.totalWorkMetric.toFixed(2)}</td>
                                <td>${r.totalEarning.toFixed(2)}</td>
                                <td>${r.totalDeduction.toFixed(2)}</td>
                                <td>${r.netSalary.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </body>
            </html>
        `;

        try {
            const { uri } = await Print.printToFileAsync({ html: htmlContent });
            await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to generate PDF');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.filters}>
                <TextInput
                    label="Start Date (YYYY-MM-DD)"
                    value={startDate}
                    onChangeText={setStartDate}
                    style={styles.input}
                />
                <TextInput
                    label="End Date (YYYY-MM-DD)"
                    value={endDate}
                    onChangeText={setEndDate}
                    style={styles.input}
                />
                <View style={styles.buttonRow}>
                    <Button mode="contained" onPress={handleCalculate} loading={loading} style={styles.flexButton}>
                        Calculate
                    </Button>
                    <Button mode="outlined" onPress={generatePdf} disabled={results.length === 0} style={[styles.flexButton, styles.pdfButton]}>
                        Export PDF
                    </Button>
                </View>
            </View>

            <FlatList
                data={results}
                keyExtractor={(item) => item.employee.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />

            <Portal>
                <Modal visible={modalVisible} onDismiss={() => setModalVisible(false)} contentContainerStyle={styles.modal}>
                    <ScrollView>
                        {selectedResult && (
                            <>
                                <Title>{selectedResult.employee.name}</Title>
                                <Divider style={styles.divider} />

                                <Title style={styles.sectionTitle}>Earnings</Title>
                                {selectedResult.breakdown.map((item, index) => (
                                    <View key={index} style={styles.row}>
                                        <Text style={styles.detailText}>{item.details}</Text>
                                        <Text style={styles.amountText}>{item.amount.toFixed(2)}</Text>
                                    </View>
                                ))}

                                <Divider style={styles.divider} />

                                <Title style={styles.sectionTitle}>Deductions (Credit)</Title>
                                {selectedResult.credits.map((item, index) => (
                                    <View key={index} style={styles.row}>
                                        <Text style={styles.detailText}>{item.date}: {item.description || 'Credit'}</Text>
                                        <Text style={styles.amountText}>{item.amount.toFixed(2)}</Text>
                                    </View>
                                ))}

                                <Divider style={styles.divider} />

                                <View style={[styles.row, styles.totalRow]}>
                                    <Title>Net Salary</Title>
                                    <Title>{selectedResult.netSalary.toFixed(2)}</Title>
                                </View>

                                <Button mode="contained" onPress={handleSaveRecord} style={styles.saveButton}>
                                    Save / Update Record
                                </Button>

                                <Button onPress={() => setModalVisible(false)} style={styles.closeButton}>Close</Button>
                            </>
                        )}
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
    },
    filters: {
        padding: 15,
        backgroundColor: 'white',
        elevation: 2,
    },
    input: {
        marginBottom: 10,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 5,
    },
    flexButton: {
        flex: 1,
        marginHorizontal: 5,
    },
    pdfButton: {
        borderColor: '#6200ee',
    },
    list: {
        padding: 10,
    },
    card: {
        marginBottom: 10,
    },
    subText: {
        fontSize: 12,
        color: '#666',
    },
    modal: {
        backgroundColor: 'white',
        padding: 20,
        margin: 20,
        borderRadius: 8,
        maxHeight: '80%',
    },
    divider: {
        marginVertical: 10,
    },
    sectionTitle: {
        fontSize: 16,
        marginTop: 10,
        marginBottom: 5,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    detailText: {
        flex: 1,
        fontSize: 14,
    },
    amountText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    totalRow: {
        marginTop: 10,
    },
    saveButton: {
        marginTop: 20,
        backgroundColor: '#4CAF50',
    },
    closeButton: {
        marginTop: 10,
    }
});
