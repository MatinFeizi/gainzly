// screens/Login.js
import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import SharedStyles from '../styles/SharedStyles';
import styles from '../styles/AuthStyles';

export default function Login({ navigation }) {
    // Track user input for email and password
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // Attempt to log in the user with Firebase Auth
    const Logging = async () => {
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            // If successful, Firebase automatically handles navigation
        } catch (error) {
            Alert.alert('Login failed', error.message);
        } finally {
            setLoading(false);
        }
    };

    // Show a spinner while login is in progress
    if (loading) {
        return (
            <View style={SharedStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e90ff" />
                <Text style={SharedStyles.loadingText}>Logging in...</Text>
            </View>
        );
    }


    // Login form UI
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Login</Text>
            <TextInput
                placeholder="Email"
                placeholderTextColor="#999"
                onChangeText={setEmail}
                style={styles.input}
                autoCapitalize="none"
            />
            <TextInput
                placeholder="Password"
                placeholderTextColor="#999"
                onChangeText={setPassword}
                style={styles.input}
                secureTextEntry
            />

            {/* Submit login */}
            <TouchableOpacity
                style={[styles.customButton, styles.greenButton]}
                onPress={Logging}
            >
                <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>

            {/* Navigate to Register screen */}
            <Text style={styles.link} onPress={() => navigation.navigate('Register')}>
                No account? Register
            </Text>
        </View>
    );
}
