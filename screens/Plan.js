import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Alert, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { addDoc, collection, doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import styles from '../styles/PlanStyles';
import SharedStyles from '../styles/SharedStyles';

// Supported workout splits and their respective training days
const split = {
    'Push/Pull/Legs': ['Push', 'Pull', 'Legs'],
    'Upper/Lower': ['Upper', 'Lower'],
    'Full Body': ['Full Body'],
    'Bro Split': ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms'],
    'Custom': []
};

// Predefined exercises for each split/day
const exercisesSplit = {
    'Push/Pull/Legs': {
        Push: ['Bench Press', 'Overhead Press', 'Dumbbell Shoulder Press', 'Triceps Pushdown'],
        Pull: ['Pull-ups', 'Barbell Row', 'Face Pulls', 'Bicep Curls'],
        Legs: ['Squat', 'Leg Press', 'Romanian Deadlift', 'Calf Raises'],
    },
    'Upper/Lower': {
        Upper: ['Bench Press', 'Pull-ups', 'Overhead Press', 'Barbell Row'],
        Lower: ['Squat', 'Deadlift', 'Lunges', 'Calf Raises'],
    },
    'Full Body': {
        'Full Body': ['Squat', 'Deadlift', 'Bench Press', 'Pull-ups', 'Overhead Press'],
    },
    'Bro Split': {
        Chest: ['Bench Press', 'Incline Dumbbell Press', 'Chest Fly'],
        Back: ['Barbell Row', 'Pull-ups', 'Lat Pulldown'],
        Legs: ['Squat', 'Leg Press', 'Hamstring Curl'],
        Shoulders: ['Overhead Press', 'Lateral Raise', 'Face Pulls'],
        Arms: ['Bicep Curl', 'Tricep Pushdown', 'Hammer Curls'],
    },
    Custom: {
        Custom: ['Bench Press', 'Squat', 'Pull-ups', 'Deadlift', 'Bicep Curl', 'Triceps Extension'],
    }
};


export default function Plan() {
    const navigation = useNavigation();
    const route = useRoute();
    const planId = route.params?.planId || null;

    const [planName, setPlanName] = useState('');
    const [selectedSplit, setSelectedSplit] = useState('');
    const [dayExercises, setDayExercises] = useState({});
    const [loading, setLoading] = useState(false);

    // Load plan if editing an existing one
    useEffect(() => {
        const fetchExistingPlan = async () => {
            if (!planId) return;
            setLoading(true);
            try {
                const planRef = doc(db, 'plans', planId);
                const planSnap = await getDoc(planRef);
                if (planSnap.exists()) {
                    const plan = planSnap.data();
                    setPlanName(plan.name || '');
                    setSelectedSplit(plan.splitType || '');

                    // Convert existing plan's exercise structure for editing
                    const exercisesByDay = {};
                    plan.days.forEach(day => {
                        exercisesByDay[day.label] = day.exercises;
                    });

                    setDayExercises(exercisesByDay);
                }
            } catch (err) {
                console.error('Failed to load plan for editing:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchExistingPlan();
    }, [planId]);

    // Update reps/sets for a selected exercise
    const ExerciseChange = (day, exercise, field, value) => {
        setDayExercises((prev) => {
            const updatedDay = prev[day]?.map(e =>
                e.name === exercise.name ? { ...e, [field]: value } : e
            ) || [];
            return { ...prev, [day]: updatedDay };
        });
    };

    // Toggle exercise selection
    const ExerciseToggle = (day, exerciseName) => {
        setDayExercises((prev) => {
            const current = prev[day] || [];
            const exists = current.find(e => e.name === exerciseName);

            if (exists) {
                // Remove if already selected
                return {
                    ...prev,
                    [day]: current.filter(e => e.name !== exerciseName)
                };
            } else {
                // Add with default 3x10
                return {
                    ...prev,
                    [day]: [...current, { name: exerciseName, sets: '3', reps: '10' }]
                };
            }
        });
    };

    // Save or update the plan
    const Save = async () => {
        if (!planName.trim() || !selectedSplit) {
            Alert.alert('Missing Info', 'Please enter a plan name and select a split.');
            return;
        }

        const user = auth.currentUser;
        if (!user) return Alert.alert('Error', 'User not logged in.');

        // Build plan structure
        const splitDays = split[selectedSplit] || [];
        const structure = splitDays.map((day) => ({
            label: day,
            exercises: dayExercises[day] || []
        }));

        try {
            if (planId) {
                // Update existing plan
                const planRef = doc(db, 'plans', planId);
                await updateDoc(planRef, {
                    name: planName.trim(),
                    splitType: selectedSplit,
                    days: structure,
                    updatedAt: new Date().toISOString()
                });
                Alert.alert('Success', 'Workout plan updated!');
            } else {
                // Create new plan
                await addDoc(collection(db, 'plans'), {
                    userId: user.uid,
                    name: planName.trim(),
                    splitType: selectedSplit,
                    days: structure,
                    createdAt: new Date().toISOString()
                });
                Alert.alert('Success', 'Workout plan saved!');
            }

            navigation.goBack();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save plan.');
        }
    };

    // Show loading screen while fetching plan data
    if (loading) {
        return (
            <View style={SharedStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e90ff" />
                <Text style={SharedStyles.loadingText}>
                    {planId ? 'Loading plan...' : 'Preparing form...'}
                </Text>
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>
                {planId ? 'EDIT WORKOUT PLAN' : 'CREATE WORKOUT PLAN'}
            </Text>

            <TextInput
                placeholder="Plan Name"
                placeholderTextColor="#888"
                style={styles.input}
                value={planName}
                onChangeText={setPlanName}
            />

            <Text style={styles.label}>CHOOSE A SPLIT:</Text>
            {Object.keys(split).map((option) => (
                <TouchableOpacity
                    key={option}
                    style={[styles.optionButton, selectedSplit === option && styles.selectedOption]}
                    onPress={() => setSelectedSplit(option)}
                >
                    <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
            ))}

            {selectedSplit && split[selectedSplit].map((day) => (
                <View key={day} style={{ marginTop: 20 }}>
                    <Text style={styles.label}>{day.toUpperCase()} EXERCISES:</Text>
                    {(exercisesSplit[selectedSplit]?.[day] || []).map((exercise) => {
                        const isSelected = dayExercises[day]?.some(e => e.name === exercise);
                        const selectedExercise = dayExercises[day]?.find(e => e.name === exercise);

                        return (
                            <View key={exercise} style={{ marginBottom: 10 }}>
                                <TouchableOpacity
                                    style={[styles.optionButton, isSelected && styles.selectedOption]}
                                    onPress={() => ExerciseToggle(day, exercise)}
                                >
                                    <Text style={styles.optionText}>{exercise}</Text>
                                </TouchableOpacity>
                                {isSelected && (
                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 5 }}>
                                        <TextInput
                                            placeholder="Sets"
                                            placeholderTextColor="#aaa"
                                            keyboardType="numeric"
                                            style={styles.inputSmall}
                                            value={selectedExercise.sets}
                                            onChangeText={(value) =>
                                                ExerciseChange(day, selectedExercise, 'sets', value)
                                            }
                                        />
                                        <TextInput
                                            placeholder="Reps"
                                            placeholderTextColor="#aaa"
                                            keyboardType="numeric"
                                            style={styles.inputSmall}
                                            value={selectedExercise.reps}
                                            onChangeText={(value) =>
                                                ExerciseChange(day, selectedExercise, 'reps', value)
                                            }
                                        />
                                    </View>
                                )}
                            </View>
                        );
                    })}
                </View>
            ))}

            <View style={styles.buttonWrapper}>
                <TouchableOpacity
                    style={[styles.customButton, styles.greenButton]}
                    onPress={Save}
                >
                    <Text style={styles.buttonText}>{planId ? 'UPDATE PLAN' : 'SAVE PLAN'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.customButton, styles.redButton]}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.buttonText}>CANCEL</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
