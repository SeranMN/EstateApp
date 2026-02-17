import { supabase } from './supabase';

export const addCredit = async (credit) => {
    const { employee_id, amount, date, description } = credit;
    const { data, error } = await supabase
        .from('credit_details')
        .insert([{
            employee_id,
            amount,
            date,
            description
        }])
        .select();

    if (error) throw error;
    return data[0].id;
};

export const getCredits = async (employeeId = null) => {
    let query = supabase
        .from('credit_details')
        .select(`
            *,
            employees (name)
        `)
        .order('date', { ascending: false });

    if (employeeId) {
        query = query.eq('employee_id', employeeId);
    } else {
        query = query.limit(50);
    }

    const { data, error } = await query;
    if (error) throw error;

    return data.map(item => ({
        ...item,
        employee_name: item.employees?.name
    }));
};
