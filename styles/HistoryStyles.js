import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container: {
        backgroundColor: '#000',
        padding: 24,
        paddingBottom: 100,
        flexGrow: 1
    },
    title: {
        fontSize: 20,

        color: '#fff',
        textAlign: 'center',
        marginBottom: 20
    },
    card: {
        backgroundColor: '#111',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        borderColor: '#fff',
        borderWidth: 1
    },
    date: {
        color: '#39f',

        fontSize: 14,
        marginBottom: 8
    },
    detail: {
        color: '#fff',

        fontSize: 13,
        marginBottom: 4
    },
    exerciseName: {
        color: '#0f0',

        fontSize: 14,
        marginTop: 8
    },
    setDetail: {
        color: '#ccc',

        fontSize: 13,
        paddingLeft: 10
    },
    loadingText: {
        color: '#fff',

        fontSize: 16,
        textAlign: 'center',
        marginTop: 40
    },
    emptyText: {
        color: '#999',

        fontSize: 16,
        textAlign: 'center',
        marginTop: 40
    }
});
