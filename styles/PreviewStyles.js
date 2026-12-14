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
        marginBottom: 20,
        textAlign: 'center',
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
        marginBottom: 6,
    },
    setsReps: {
        fontSize: 14,
        color: '#ccc',
        marginBottom: 10,

    },
    previewButton: {
        paddingVertical: 12,
        borderRadius: 8,
        backgroundColor: '#1e90ff',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    buttonText: {

        fontSize: 16,
        color: '#fff',
    },
    modalContent: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        padding: 24,
    },
    closeButton: {
        marginTop: 24,
        paddingVertical: 12,
        borderRadius: 8,
        backgroundColor: '#cc0000',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    }
});
