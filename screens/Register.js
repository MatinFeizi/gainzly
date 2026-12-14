import React, { useState } from 'react';
import { View, TextInput, Text, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import styles from '../styles/AuthStyles';
import SharedStyles from '../styles/SharedStyles';

export default function Register({ navigation }) {
    // Input states for the registration form
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [goal, setGoal] = useState('');
    const [loading, setLoading] = useState(false);

    // Function to handle the registration process
    const Registering = async () => {
        setLoading(true);
        try {
            // Create the user with Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Create the user with Firebase Auth
            await setDoc(doc(db, 'users', user.uid), {
                email,
                goal,
                createdAt: new Date().toISOString()
            });

            // Navigate to Home screen after successful registration
            navigation.replace('Home');
        } catch (error) {
            Alert.alert('Registration failed', error.message);
        } finally {
            setLoading(false);
        }
    };

    // Show a loading screen while creating account
    if (loading) {
        return (
            <View style={SharedStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e90ff" />
                <Text style={SharedStyles.loadingText}>Registering your account...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Register</Text>

            {/* Username input - not stored in Firestore yet */}
            <TextInput
                placeholder="Username"
                placeholderTextColor="#999"
                style={styles.input}
                onChangeText={setUsername}
            />

            {/* Goal input - e.g., "Lose fat", "Build muscle" */}
            <TextInput
                placeholder="Goal (e.g. Build Muscle)"
                placeholderTextColor="#999"
                style={styles.input}
                onChangeText={setGoal}
            />

            {/* Email input */}
            <TextInput
                placeholder="Email"
                placeholderTextColor="#999"
                style={styles.input}
                autoCapitalize="none"
                onChangeText={setEmail}
                keyboardType="email-address"
            />

            {/* Password input */}
            <TextInput
                placeholder="Password"
                placeholderTextColor="#999"
                style={styles.input}
                secureTextEntry
                onChangeText={setPassword}
            />

            {/* Submit button */}
            <TouchableOpacity
                style={[styles.customButton, styles.greenButton]}
                onPress={Registering}
            >
                <Text style={styles.buttonText}>Register</Text>
            </TouchableOpacity>

            <Text style={styles.link} onPress={() => navigation.navigate('Login')}>
                Already have an account? Login
            </Text>
        </View>
    );
}
