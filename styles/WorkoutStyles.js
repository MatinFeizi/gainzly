import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container: {
        backgroundColor: '#000',
        padding: 24,
        flexGrow: 1,
    },
    title: {
        fontSize: 22,
        color: '#fff',

        marginBottom: 12,
    },
    timerText: {
        fontSize: 16,
        color: '#ccc',
        marginBottom: 20,
    },
    exerciseCard: {
        backgroundColor: '#111',
        borderRadius: 8,
        padding: 16,
        marginBottom: 20,
    },
    exerciseName: {
        fontSize: 18,
        color: '#fff',

        marginBottom: 8,
    },
    setRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        gap: 8,
    },
    setLabel: {
        color: '#aaa',
        width: 40,
        fontSize: 14,
    },
    input: {
        flex: 1,
        backgroundColor: '#222',
        color: '#fff',
        padding: 8,
        borderRadius: 6,
    },
    buttonWrapper: {
        marginTop: 30,
    },
    emptyText: {
        color: '#777',
        fontSize: 16,
        fontStyle: 'italic',
        textAlign: 'center',
        marginTop: 20,
    },
    loadingText: {
        color: '#fff',
        fontSize: 18,
        padding: 20,
        textAlign: 'center',
    },
    customButton: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20
    },
    greenButton: {
        backgroundColor: '#28a745',
    },
    blueButton: {
        backgroundColor: '#007bff',
    },
    buttonText: {

        color: '#fff',
        fontSize: 16,
    }
});
