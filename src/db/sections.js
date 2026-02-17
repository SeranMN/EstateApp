import { supabase } from './supabase';

export const getSections = async () => {
    const { data, error } = await supabase
        .from('sections')
        .select('*')
        .order('name', { ascending: true });

    if (error) throw error;
    return data;
};

export const addSection = async (name) => {
    const { data, error } = await supabase
        .from('sections')
        .insert([{ name }])
        .select();

    if (error) throw error;
    return data[0].id;
};

export const deleteSection = async (id) => {
    const { error } = await supabase
        .from('sections')
        .delete()
        .eq('id', id);

    if (error) throw error;
};
