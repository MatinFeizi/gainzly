import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container: {
        padding: 24,
        backgroundColor: '#000',
        flexGrow: 1
    },
    title: {
        fontSize: 24,

        color: '#fff',
        marginBottom: 24,
        textAlign: 'center',
    },
    input: {
        backgroundColor: '#111',
        color: '#fff',
        padding: 12,
        marginBottom: 16,
        borderRadius: 8,

        fontSize: 16,
    },
    label: {
        color: '#fff',
        fontSize: 14,
        marginBottom: 8,
        marginTop: 12,

    },
    optionButton: {
        padding: 14,
        borderRadius: 8,
        backgroundColor: '#222',
        marginBottom: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#fff',
    },
    selectedOption: {
        backgroundColor: '#333',
        borderColor: '#0f0',
    },
    optionText: {
        color: '#fff',
        fontSize: 16,

    },
    buttonWrapper: {
        marginTop: 16,
    },
    inputSmall: {
        backgroundColor: '#222',
        color: '#fff',
        padding: 10,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#888',
        flex: 1,
        minWidth: 80,
        textAlign: 'center',

    },

    customButton: {
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginVertical: 8,
        borderWidth: 2,
        borderColor: '#fff',
    },
    buttonText: {

        fontSize: 16,
        color: '#fff',
    },
    greenButton: {
        backgroundColor: '#28a745',
    },
    blueButton: {
        backgroundColor: '#1e90ff',
    },
    redButton: {
        backgroundColor: '#cc0000',
    },
    blackButton: {
        backgroundColor: '#000000',
    },
});
