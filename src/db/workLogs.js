import { supabase } from './supabase';

export const addWorkLog = async (log) => {
    const { employee_id, work_type_id, section_id, weight_or_count, date, target_weight } = log;
    const { data, error } = await supabase
        .from('work_logs')
        .insert([{
            employee_id,
            work_type_id,
            section_id,
            weight_or_count,
            date,
            target_weight
        }])
        .select();

    if (error) throw error;
    return data[0].id;
};

export const updateWorkLog = async (log) => {
    const { id, employee_id, work_type_id, section_id, weight_or_count, date, target_weight } = log;
    const { error } = await supabase
        .from('work_logs')
        .update({
            employee_id,
            work_type_id,
            section_id,
            weight_or_count,
            date,
            target_weight
        })
        .eq('id', id);

    if (error) throw error;
};

export const deleteWorkLog = async (id) => {
    const { error } = await supabase
        .from('work_logs')
        .delete()
        .eq('id', id);

    if (error) throw error;
};

export const getWorkLogs = async (startDate, endDate) => {
    const { data, error } = await supabase
        .from('work_logs')
        .select(`
            *,
            employees (name),
            work_types (type_name),
            sections (name)
        `)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false });

    if (error) throw error;

    return data.map(log => ({
        ...log,
        employee_name: log.employees?.name,
        work_type_name: log.work_types?.type_name,
        section_name: log.sections?.name
    }));
};

export const getWorkLogsByEmployee = async (employeeId) => {
    const { data, error } = await supabase
        .from('work_logs')
        .select(`
            *,
            employees (name),
            work_types (type_name),
            sections (name)
        `)
        .eq('employee_id', employeeId)
        .order('date', { ascending: false })
        .limit(50);

    if (error) throw error;

    return data.map(log => ({
        ...log,
        work_type_name: log.work_types?.type_name,
        section_name: log.sections?.name
    }));
};
