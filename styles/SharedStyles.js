import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#000',
    },
    loadingText: {
        color: '#fff',
        fontSize: 16,

        marginTop: 16,
        textAlign: 'center',
    },
    activityIndicator: {
        marginTop: 20,
    }
});
