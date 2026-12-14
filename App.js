import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebaseConfig';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Alert } from 'react-native';

// Screens
import Login from './screens/./Login';
import Register from './screens/Register';
import Home from './screens/Home';
import PlanScreen from './screens/Plan';
import Workout from './screens/Workout';
import History from './screens/History';
import Progress from './screens/Progress';
import Preview from './screens/Preview';

const Stack = createNativeStackNavigator();

// Notification behavior config
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
    }),
})

// Helper: Ask for push notification permission
async function registerForPushNotificationsAsync() {
    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            Alert.alert('Permission denied', 'Enable notifications to get workout reminders.');
        }
    } else {
        Alert.alert('Push notifications require a physical device.');
    }
}

export default function App() {
    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);


    useEffect(() => {
        // Auth state listener
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            if (initializing) setInitializing(false);
        });

        // Ask for notification permissions on app start
        registerForPushNotificationsAsync();

        return unsubscribe;
    }, [initializing]);

    if (initializing) return null;

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {user ? (
                    // User is logged in — show main app screens
                    <>
                        <Stack.Screen name="Home" component={Home} />
                        <Stack.Screen name="CreatePlan" component={PlanScreen} />
                        <Stack.Screen name="StartWorkout" component={Workout} />
                        <Stack.Screen name="WorkoutHistory" component={History} />
                        <Stack.Screen name="ProgressChart" component={Progress} />
                        <Stack.Screen name="PreviewWorkout" component={Preview} />
                    </>
                ) : (
                    // User is not logged in — show login/register screens
                    <>
                        <Stack.Screen name="Login" component={Login} />
                        <Stack.Screen name="Register" component={Register} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
