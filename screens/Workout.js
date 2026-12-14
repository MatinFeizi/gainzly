// screens/Workout.js
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { collection, addDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import styles from '../styles/WorkoutStyles';
import homeStyles from '../styles/HomeStyles';
import SharedStyles from '../styles/SharedStyles';


export default function Workout() {
    const route = useRoute();
    const navigation = useNavigation();
    const { planId, workoutName } = route.params || {};

    // UI and workout state
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(true);
    const [startTime, setStartTime] = useState(null);
    const [timer, setTimer] = useState(0);
    const [intervalId, setIntervalId] = useState(null);
    const [completedExercises, setCompletedExercises] = useState([]);

    // Load workout plan and initialize tracking timer
    useEffect(() => {
        const fetchWorkout = async () => {
            if (!planId || !workoutName) {
                Alert.alert('Error', 'Missing workout data.');
                return;
            }

            try {
                const planRef = doc(db, 'plans', planId);
                const planSnap = await getDoc(planRef);

                if (planSnap.exists()) {
                    const plan = planSnap.data();
                    const day = plan.days.find(d => d.label === workoutName);

                    if (day && day.exercises.length > 0) {
                        // Setup structure to track actual weight and reps
                        const prepared = day.exercises.map(e => ({
                            name: e.name,
                            sets: parseInt(e.sets),
                            actual: Array(parseInt(e.sets)).fill({ weight: '', reps: '' })
                        }));

                        setExercises(prepared);

                        // Start session timer
                        const now = Date.now();
                        setStartTime(now);
                        const id = setInterval(() => setTimer(Date.now() - now), 1000);
                        setIntervalId(id);
                    } else {
                        setExercises([]);
                    }
                } else {
                    Alert.alert('Error', 'Plan not found.');
                }
            } catch (err) {
                console.error(err);
                Alert.alert('Error', 'Failed to load workout.');
            } finally {
                setLoading(false);
            }
        };

        fetchWorkout();
        return () => clearInterval(intervalId);
    }, []);

    // Update a set's weight or reps field
    const Update= (exerciseIndex, setIndex, field, value) => {
        setExercises(prev => {
            const updated = prev.map((exercise, eIdx) => {
                if (eIdx !== exerciseIndex) return exercise;

                const newActual = [...exercise.actual];
                const updatedSet = { ...newActual[setIndex], [field]: value };
                newActual[setIndex] = updatedSet;

                return {
                    ...exercise,
                    actual: newActual
                };
            });

            return updated;
        });
    };

    // Check if an exercise has all sets filled
    const Completed = (exercise) => {
        return exercise.actual.every(set => set.weight.trim() !== '' && set.reps.trim() !== '');
    };

    const markCompleted = (index) => {
        setCompletedExercises(prev => [...prev, index]);
    };

    // Save workout log and update tracking data
    const End = async () => {
        clearInterval(intervalId);

        try {
            const planRef = doc(db, 'plans', planId);
            const planSnap = await getDoc(planRef);
            if (!planSnap.exists()) throw new Error('Plan not found');

            const plan = planSnap.data();
            const lastIndex = plan.lastCompletedDayIndex ?? -1;
            const nextIndex = (lastIndex + 1) % (plan.days?.length || 1);

            // Calculate total volume lifted
            let workoutVolume = 0;
            exercises.forEach(ex => {
                ex.actual.forEach(set => {
                    const weight = parseFloat(set.weight) || 0;
                    const reps = parseInt(set.reps) || 0;
                    workoutVolume += weight * reps;
                });
            });

            // Calculate duration
            const durationMinutes = Math.round((Date.now() - startTime) / 60000);

            // Format workout log for Firebase
            const exerciseData = exercises.map(ex => ({
                name: ex.name,
                sets: ex.actual.map(set => ({
                    weight: parseFloat(set.weight) || 0,
                    reps: parseInt(set.reps) || 0
                }))
            }));

            // Save to workoutLogs collection
            await addDoc(collection(db, 'workoutLogs'), {
                userID: auth.currentUser?.uid || 'unknown',
                timestamp: new Date(),
                durationMinutes,
                volume: workoutVolume,
                exercises: exerciseData
            });

            // Update progress tracking in the plan document
            await updateDoc(planRef, {
                lastCompletedDayIndex: nextIndex,
                workoutsCompletedThisMonth: (plan.workoutsCompletedThisMonth || 0) + 1,
                totalVolume: (plan.totalVolume || 0) + workoutVolume,
                totalDurationMinutes: (plan.totalDurationMinutes || 0) + durationMinutes
            });

            Alert.alert('Workout Complete!', `You lifted ${workoutVolume} kg in ${durationMinutes} min`);
            navigation.navigate('Home');
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Failed to save workout log.');
        }
    };



    // Format timer as MM:SS
    const formatTime = (ms) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    };

    if (loading) {
        return (
            <View style={SharedStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e90ff" />
                <Text style={SharedStyles.loadingText}>Loading workout...</Text>
            </View>
        );
    }


    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Workout: {workoutName}</Text>
            <Text style={styles.timerText}>Time: {formatTime(timer)}</Text>

            {exercises.length === 0 ? (
                <Text style={styles.emptyText}>No exercises found for this workout.</Text>
            ) : (
                exercises.map((exercise, eIndex) => (
                    <View key={eIndex} style={styles.exerciseCard}>
                        <Text style={styles.exerciseName}>{exercise.name}</Text>

                        {exercise.actual.map((set, setIdx) => (
                            <View key={setIdx} style={styles.setRow}>
                                <Text style={styles.setLabel}>Set {setIdx + 1}:</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Weight"
                                    placeholderTextColor="#999"
                                    keyboardType="numeric"
                                    value={set.weight}
                                    editable={!completedExercises.includes(eIndex)}
                                    onChangeText={(val) => Update(eIndex, setIdx, 'weight', val)}
                                />

                                <TextInput
                                    style={styles.input}
                                    placeholder="Reps"
                                    placeholderTextColor="#999"
                                    keyboardType="numeric"
                                    value={set.reps}
                                    editable={!completedExercises.includes(eIndex)}
                                    onChangeText={(val) => Update(eIndex, setIdx, 'reps', val)}
                                />
                            </View>
                        ))}

                        {!completedExercises.includes(eIndex) && (
                            <View style={styles.buttonWrapper}>
                                <TouchableOpacity
                                    style={[
                                        homeStyles.customButton,
                                        homeStyles.blueButton,
                                        { opacity: !Completed(exercise) ? 0.4 : 1 }
                                    ]}
                                    disabled={!Completed(exercise)}
                                    onPress={() => markCompleted(eIndex)}
                                >
                                    <Text style={homeStyles.buttonText}>MARK EXERCISE COMPLETE</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                ))
            )}

            {/* End workout and save data */}
            <View style={styles.buttonWrapper}>
                <TouchableOpacity
                    style={[homeStyles.customButton, homeStyles.greenButton]}
                    onPress={End}
                >
                    <Text style={homeStyles.buttonText}>END WORKOUT</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
