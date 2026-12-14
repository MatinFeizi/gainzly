import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        padding: 24,
        justifyContent: 'center',
    },
    title: {
        fontSize: 24,
        color: '#fff',

        textAlign: 'center',
        marginBottom: 24,
    },
    input: {
        backgroundColor: '#222',
        color: '#fff',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
        fontSize: 16,
    },
    customButton: {
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginVertical: 8,
        borderWidth: 2,
        borderColor: '#fff',
    },
    greenButton: {
        backgroundColor: '#28a745',
    },
    buttonText: {

        fontSize: 16,
        color: '#fff',
    },
    link: {
        color: '#1e90ff',

        textAlign: 'center',
        marginTop: 20,
    },
});
