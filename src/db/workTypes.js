import { supabase } from './supabase';

export const getWorkTypes = async () => {
    const { data, error } = await supabase
        .from('work_types')
        .select('*')
        .order('type_name', { ascending: true });

    if (error) throw error;
    return data;
};

export const addWorkType = async (workType) => {
    const { type_name, rate, weight_per_rate, is_average, ot_rate } = workType;
    const { data, error } = await supabase
        .from('work_types')
        .insert([{
            type_name,
            rate,
            weight_per_rate,
            is_average: is_average ? 1 : 0,
            ot_rate
        }])
        .select();

    if (error) throw error;
    return data[0].id;
};

export const updateWorkType = async (workType) => {
    const { id, type_name, rate, weight_per_rate, is_average, ot_rate } = workType;
    const { error } = await supabase
        .from('work_types')
        .update({
            type_name,
            rate,
            weight_per_rate,
            is_average: is_average ? 1 : 0,
            ot_rate
        })
        .eq('id', id);

    if (error) throw error;
};

export const deleteWorkType = async (id) => {
    const { error } = await supabase
        .from('work_types')
        .delete()
        .eq('id', id);

    if (error) throw error;
};
