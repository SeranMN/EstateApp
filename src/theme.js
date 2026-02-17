import { MD3LightTheme } from 'react-native-paper';

export const theme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: '#2E7D32', // Forest Green
        onPrimary: '#FFFFFF',
        primaryContainer: '#A5D6A7', // Light Green
        secondary: '#5D4037', // Earthy Brown
        onSecondary: '#FFFFFF',
        secondaryContainer: '#D7CCC8', // Light Brown
        background: '#F1F8E9', // Very Light Green Tint
        surface: '#FFFFFF',
        error: '#BA1A1A',
    },
};
