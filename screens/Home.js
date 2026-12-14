import React, { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, ScrollView, Image, Button, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import SharedStyles from '../styles/SharedStyles';
import styles from '../styles/HomeStyles';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebaseConfig';
import { collection, query, where, getDocs, getDoc, doc, deleteDoc } from 'firebase/firestore';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';



export default function Home({ navigation }) {
    // State to hold user and workout data
    const [goal, setGoal] = useState('');
    const [planName, setPlanName] = useState('');
    const [splitType, setSplitType] = useState('');
    const [planId, setPlanId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [nextWorkout, setNextWorkout] = useState('');
    const [streak, setStreak] = useState(0);
    const [workoutsCompleted, setWorkoutsCompleted] = useState(0);
    const [totalVolume, setTotalVolume] = useState(0);
    const [totalDuration, setTotalDuration] = useState({ hours: 0, minutes: 0 });
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);


    const scheduleWorkoutReminder = async () => {
        if (!Device.isDevice) return;

        const permissions = await Notifications.getPermissionsAsync();
        const granted = permissions.granted || (await Notifications.requestPermissionsAsync()).granted;
        if (!granted) return;

        // Clear existing notifications
        await Notifications.cancelAllScheduledNotificationsAsync();

        // Schedule daily reminder at 10:00
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "🏋️ Time to train!",
                body: "Don't forget your workout today 💪",
            },
            trigger: {
                hour: 10,
                minute: 0,
                repeats: true,
            },
        });
    };

    // Re-fetch data every time the screen is focused
    useFocusEffect(
        useCallback(() => {
            const fetchUserData = async () => {
                try {
                    const user = auth.currentUser;
                    if (!user) return;

                    // Load notification preference from local storage
                    const saved = await AsyncStorage.getItem('notificationsEnabled');
                    const shouldNotify = saved === null ? true : saved === 'true';
                    setNotificationsEnabled(shouldNotify);

                    // Schedule or cancel notifications based on setting
                    if (shouldNotify) {
                        await scheduleWorkoutReminder();
                    } else {
                        await Notifications.cancelAllScheduledNotificationsAsync();
                    }

                    // Fetch user goal
                    const userRef = doc(db, 'users', user.uid);
                    const userSnap = await getDoc(userRef);
                    if (userSnap.exists()) {
                        setGoal(userSnap.data().goal);
                    } else {
                        console.log('No user goal found');
                    }

                    // Fetch latest workout plan
                    const plansQuery = query(collection(db, 'plans'), where('userId', '==', user.uid));
                    const querySnapshot = await getDocs(plansQuery);

                    if (!querySnapshot.empty) {
                        const docSnap = querySnapshot.docs[0];
                        const planData = docSnap.data();
                        setPlanId(docSnap.id);
                        setPlanName(planData.name);
                        setSplitType(planData.splitType || 'Not Set');
                        setGoal(planData.goal);
                        setWorkoutsCompleted(planData.workoutsCompletedThisMonth || 0);
                        setTotalVolume(planData.totalVolume || 0);

                        const durationMinutes = planData.totalDurationMinutes || 0;
                        setTotalDuration({
                            hours: Math.floor(durationMinutes / 60),
                            minutes: durationMinutes % 60
                        });

                        const days = planData.days || [];
                        const lastIndex = planData.lastCompletedDayIndex ?? -1;
                        if (days.length > 0) {
                            const nextIndex = (lastIndex + 1) % days.length;
                            const nextDay = days[nextIndex];
                            setNextWorkout(nextDay.label);
                        } else {
                            setNextWorkout('No days configured');
                        }
                    } else {
                        setPlanName('No Plan Found');
                        setSplitType('N/A');
                        setNextWorkout('N/A');
                    }

                    // Calculate workout streak
                    const logsQuery = query(collection(db, 'workoutLogs'), where('userID', '==', user.uid));
                    const logsSnapshot = await getDocs(logsQuery);

                    const uniqueDates = new Set();
                    logsSnapshot.forEach(doc => {
                        const log = doc.data();
                        const date = new Date(log.timestamp.seconds * 1000);
                        const dayKey = date.toISOString().split('T')[0];
                        uniqueDates.add(dayKey);
                    });

                    const today = new Date();
                    let streakCount = 0;
                    for (let i = 0; i < 1000; i++) {
                        const checkDate = new Date();
                        checkDate.setDate(today.getDate() - i);
                        const key = checkDate.toISOString().split('T')[0];
                        if (uniqueDates.has(key)) {
                            streakCount++;
                        } else {
                            break;
                        }
                    }

                    setStreak(streakCount);
                } catch (err) {
                    console.error('Error loading data:', err);
                } finally {
                    setLoading(false);
                }
            };

            fetchUserData();
        }, [])
    );



    // Handle logout
    const Logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    // Confirm and delete plan
    const Delete = () => {
        Alert.alert(
            'Delete Workout Plan',
            'Are you sure you want to delete this plan? This action cannot be undone.',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            if (!planId) return;
                            await deleteDoc(doc(db, 'plans', planId));
                            Alert.alert('Deleted', 'Workout plan deleted.');
                            setPlanName('No Plan Found');
                            setSplitType('N/A');
                            setPlanId(null);
                            setNextWorkout('No workout selected yet');
                        } catch (error) {
                            console.error('Delete error:', error);
                            Alert.alert('Error', 'Failed to delete plan.');
                        }
                    },
                },
            ]
        );
    };

    // Show loading spinner while data is loading
    if (loading) {
        return (
            <View style={SharedStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e90ff" />
                <Text style={SharedStyles.loadingText}>Loading...</Text>
            </View>
        );
    }

    // Main screen UI
    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.logoWrapper}>
                <Image source={require('../assets/logo/Logo.png')} style={styles.logo} />
            </View>

            <Text style={styles.subtitle}>WELCOME BACK, LIFTER</Text>
            <View style={styles.divider} />

            <View style={[styles.statBlock, styles.rowBetween]}>
                <View>
                    <Text style={styles.label}>PLAN:</Text>
                    <Text style={styles.value}>{planName}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.label}>SPLIT:</Text>
                    <Text style={styles.value}>{splitType}</Text>
                </View>
            </View>

            <View style={[styles.statBlock, styles.rowBetween]}>
                <View>
                    <Text style={styles.label}>GOAL:</Text>
                    <Text style={styles.value}>{goal}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.label}>STREAK:</Text>
                    <Text style={styles.value}>
                        {streak} {streak === 1 ? 'day' : 'days'}
                    </Text>
                </View>
            </View>

            <View style={[styles.statBlock, styles.rowBetween]}>
                <View>
                    <Text style={styles.label}>NEXT WORKOUT:</Text>
                    <Text style={styles.value}>{nextWorkout}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.label}>WORKOUTS THIS MONTH:</Text>
                    <Text style={styles.value}>
                        {workoutsCompleted} {workoutsCompleted === 1 ? 'workout' : 'workouts'}
                    </Text>
                </View>
            </View>

            <View style={[styles.statBlock, styles.rowBetween]}>
                <View>
                    <Text style={styles.label}>DURATION:</Text>
                    <Text style={styles.value}>
                        {totalDuration.hours} H. {totalDuration.minutes} M.
                    </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.label}>VOLUME:</Text>
                    <Text style={styles.value}>{totalVolume} KG</Text>
                </View>
            </View>

            <View style={{ marginBottom: 16 }}>
                <TouchableOpacity
                    style={[
                        styles.customButton,
                        notificationsEnabled ? styles.greenButton : styles.redButton
                    ]}
                    onPress={async () => {
                        const newValue = !notificationsEnabled;
                        setNotificationsEnabled(newValue);
                        await AsyncStorage.setItem('notificationsEnabled', newValue.toString());

                        if (newValue) {
                            await scheduleWorkoutReminder();
                        } else {
                            await Notifications.cancelAllScheduledNotificationsAsync();
                        }
                    }}
                >
                    <Text style={styles.buttonText}>
                        {notificationsEnabled ? 'Disable Notifications' : 'Enable Notifications'}
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
                style={[styles.customButton, styles.greenButton]}
                onPress={() => {
                    if (!planId || nextWorkout === 'No workout selected yet' || nextWorkout === 'N/A') {
                        Alert.alert('No workout to start', 'Please create a workout plan first.');
                        return;
                    }

                    navigation.navigate('StartWorkout', {
                        workoutName: nextWorkout,
                        planId: planId
                    });
                }}
            >
                <Text style={styles.buttonText}>Start todays workout</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.customButton, styles.blackButton]}
                onPress={() => navigation.navigate('PreviewWorkout', { planId, workoutName: nextWorkout })}
            >
                <Text style={styles.buttonText}>Preview Upcoming Workout</Text>
            </TouchableOpacity>

            <View style={styles.buttonWrapper}>
                <TouchableOpacity
                    style={[styles.customButton, styles.blackButton]}
                    onPress={() => navigation.navigate('WorkoutHistory')}
                >
                    <Text style={styles.buttonText}>Workout History</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={[styles.customButton, styles.blueButton]}
                onPress={() => navigation.navigate('ProgressChart')}
            >
                <Text style={styles.buttonText}>Progress Charts</Text>
            </TouchableOpacity>



            {planId ? (
                <>
                    <TouchableOpacity
                        style={[styles.customButton, styles.blueButton]}
                        onPress={() => navigation.navigate('CreatePlan', { planId })}
                    >
                        <Text style={styles.buttonText}>EDIT PLAN</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.customButton, styles.redButton]}
                        onPress={Delete}
                    >
                        <Text style={styles.buttonText}>DELETE PLAN</Text>
                    </TouchableOpacity>
                </>
            ) : (
                <TouchableOpacity
                    style={[styles.customButton, styles.blueButton]}
                    onPress={() => navigation.navigate('CreatePlan')}
                >
                    <Text style={styles.buttonText}>CREATE NEW WORKOUT PLAN</Text>
                </TouchableOpacity>
            )}

            {/* Log out */}
            <TouchableOpacity
                style={[styles.customButton, styles.blackButton]}
                onPress={Logout}
            >
                <Text style={styles.buttonText}>LOG OUT</Text>
            </TouchableOpacity>
        </ScrollView>

    );
}
