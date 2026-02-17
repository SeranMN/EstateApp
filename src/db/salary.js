import { supabase } from './supabase';
import { getEmployees } from './employees';

export const calculateSalaries = async (startDate, endDate) => {
    // 1. Get Employees (Supabase)
    const employees = await getEmployees();

    // 2. Get Logs (Supabase)
    const { data: logs, error: logError } = await supabase
        .from('work_logs')
        .select(`
            *,
            work_types (
                type_name, rate, weight_per_rate, is_average, ot_rate
            )
        `)
        .gte('date', startDate)
        .lte('date', endDate);

    if (logError) throw logError;

    // Flatten logs for easier processing
    const processedLogs = logs.map(l => ({
        ...l,
        type_name: l.work_types?.type_name,
        rate: l.work_types?.rate,
        weight_per_rate: l.work_types?.weight_per_rate,
        is_average: l.work_types?.is_average,
        ot_rate: l.work_types?.ot_rate
    }));

    // 3. Get Credits (Supabase)
    const { data: credits, error: creditError } = await supabase
        .from('credit_details')
        .select('*')
        .gte('date', startDate)
        .lte('date', endDate);

    if (creditError) throw creditError;

    const results = [];

    for (const emp of employees) {
        const empLogs = processedLogs.filter(l => l.employee_id === emp.id);
        const empCredits = credits.filter(c => c.employee_id === emp.id);

        let totalEarning = 0;
        const breakdown = [];

        // Group by Work Type
        const workTypeGroups = {};
        empLogs.forEach(log => {
            if (!workTypeGroups[log.work_type_id]) {
                workTypeGroups[log.work_type_id] = {
                    ...log, // Store work type info
                    totalWeightOrCount: 0
                };
            }
            workTypeGroups[log.work_type_id].totalWeightOrCount += log.weight_or_count;
        });

        for (const wtId in workTypeGroups) {
            const group = workTypeGroups[wtId];
            let earning = 0;
            let details = '';

            if (group.is_average === 1) {
                // Average Logic
                const logsForType = empLogs.filter(l => l.work_type_id == wtId);

                let earningForType = 0;
                let totalWork = 0;
                let totalExpected = 0;

                logsForType.forEach(log => {
                    const weight = log.weight_or_count;
                    const target = log.target_weight || group.weight_per_rate;
                    const rate = group.rate;
                    const otRate = group.ot_rate || 0;

                    if (target > 0) {
                        const quotient = Math.floor(weight / target);
                        const remainder = weight - (quotient * target);
                        const logEarning = (quotient * rate) + (remainder * otRate);
                        earningForType += logEarning;
                        totalWork += weight;
                        totalExpected += target;
                    }
                });

                earning = earningForType;
                details = `${group.type_name}: ${totalWork.toFixed(2)} total weight. Calculated based on daily targets.`;

            } else {
                // Normal Logic: Count * Rate
                earning = group.totalWeightOrCount * group.rate;
                details = `${group.type_name}: ${group.totalWeightOrCount} x ${group.rate}`;
            }

            totalEarning += earning;
            breakdown.push({
                type: group.type_name,
                amount: earning,
                details: details
            });
        }

        const totalDeduction = empCredits.reduce((sum, c) => sum + c.amount, 0);
        const totalWorkMetric = empLogs.reduce((sum, log) => sum + log.weight_or_count, 0);

        results.push({
            employee: emp,
            totalEarning,
            totalDeduction,
            netSalary: totalEarning - totalDeduction,
            totalWorkMetric,
            breakdown,
            credits: empCredits
        });
    }

    return results;
};

export const saveSalaryRecord = async (record) => {
    const { employee, startDate, endDate, netSalary, breakdown, credits } = record;
    const details = JSON.stringify({ breakdown, credits });

    const { error } = await supabase
        .from('salary_records')
        .upsert({
            employee_id: employee.id,
            start_date: startDate,
            end_date: endDate,
            total_amount: netSalary,
            details_json: details
        }, { onConflict: 'employee_id, start_date, end_date' });

    if (error) throw error;
};
