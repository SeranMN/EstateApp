import { supabase } from './supabase';

export const getEmployees = async () => {
    const { data, error } = await supabase
        .from('employees')
        .select(`
            *,
            sections (
                name
            )
        `)
        .order('name', { ascending: true });

    if (error) throw error;

    // Flatten result to match previous structure (section_name)
    return data.map(emp => ({
        ...emp,
        section_name: emp.sections?.name
    }));
};

export const addEmployee = async (employee) => {
    const { name, tel_no, id_card_no, section_id } = employee;
    const { data, error } = await supabase
        .from('employees')
        .insert([{
            name,
            tel_no,
            id_card_no,
            section_id
        }])
        .select();

    if (error) throw error;
    return data[0].id;
};

export const deleteEmployee = async (id) => {
    const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', id);

    if (error) throw error;
};

export const getEmployeeById = async (id) => {
    const { data, error } = await supabase
        .from('employees')
        .select(`
            *,
            sections (
                name
            )
        `)
        .eq('id', id)
        .single();

    if (error) throw error;

    return {
        ...data,
        section_name: data.sections?.name
    };
};

export const updateEmployee = async (employee) => {
    const { id, name, tel_no, id_card_no, section_id } = employee;
    const { error } = await supabase
        .from('employees')
        .update({
            name,
            tel_no,
            id_card_no,
            section_id
        })
        .eq('id', id);

    if (error) throw error;
};
