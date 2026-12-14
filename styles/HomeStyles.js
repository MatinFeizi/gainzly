import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container: {
        backgroundColor: '#000',
        padding: 24,
        flexGrow: 1
    },
    logoWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 1
    },
    logo: {
        width: 300,
        height: 100,
        resizeMode: 'contain'
    },
    subtitle: {
        color: '#fff',
        fontSize: 16,
        marginBottom: 20,

        textAlign: 'center'
    },
    divider: {
        height: 1,
        backgroundColor: '#fff',
        marginBottom: 24
    },
    statBlock: {
        marginBottom: 20
    },
    label: {
        color: '#fff',
        fontSize: 14,
        marginBottom: 2,

    },
    value: {
        color: '#fff',
        fontSize: 18,

    },
    loadingText: {
        color: '#fff',
        marginTop: 10,
        fontSize: 16,

    },
    buttonWrapper: {
        marginTop: 20
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 16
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
