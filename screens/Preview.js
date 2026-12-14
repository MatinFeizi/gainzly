import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import YoutubePlayer from 'react-native-youtube-iframe';
import styles from '../styles/PreviewStyles';
import SharedStyles from '../styles/SharedStyles';

export default function Preview() {
    const route = useRoute();
    const { planId, workoutName } = route.params || {};

    // State for exercises in the selected workout
    const [exercises, setExercises] = useState([]);

    // State for showing video modal
    const [modalVisible, setModalVisible] = useState(false);

    // State for selected exercise video
    const [selectedVideoId, setSelectedVideoId] = useState(null);

    // Show loading spinner while fetching
    const [loading, setLoading] = useState(true);

    // Fetch workout exercises from Firestore
    useEffect(() => {
        const fetchExercises = async () => {
            if (!planId || !workoutName) return;

            setLoading(true); //
            try {
                const planRef = doc(db, 'plans', planId);
                const snap = await getDoc(planRef);
                if (snap.exists()) {
                    const plan = snap.data();
                    const day = plan.days.find(d => d.label === workoutName);
                    setExercises(day.exercises || []);
                }
            } catch (err) {
                console.error('Failed to fetch exercises:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchExercises();
    }, []);


    // Match exercise name to a YouTube video ID
    const Youtube = (exerciseName) => {
        const map = {
            "Bench Press": "rT7DgCr-3pg",
            "Overhead Press": "2yjwXTZQDDI",
            "Dumbbell Shoulder Press": "qEwKCR5JCog",
            "Triceps Pushdown": "2-LAMcpzODU",

            "Pull-ups": "ylVmNQlKdAI",
            "Barbell Row": "vl_Ias399Pk",
            "Face Pulls": "rep-qVOkqgk",
            "Bicep Curls": "sAq_ocpRh_I",

            "Squat": "nFAscG0XUNY",
            "Leg Press": "IZxyjW7MPJQ",
            "Romanian Deadlift": "JCXUYuzwNrM",
            "Calf Raises": "YMmgqO8Jo-k",

            "Deadlift": "v=7Q_GnXm7LbI",
            "Lunges": "D7KaRcUTQeE",

            "Incline Dumbbell Press": "8iPEnn-ltC8",
            "Chest Fly": "eozdVDA78K0",

            "Lat Pulldown": "CAwf7n6Luuc",
            "Hamstring Curl": "1Tq3QdYUuHs",

            "Lateral Raise": "3VcKaXpzqRo",
            "Bicep Curl": "sAq_ocpRh_I",
            "Tricep Pushdown": "2-LAMcpzODU",
            "Hammer Curls": "YbX7Wd8jQ-Q",

            "Triceps Extension": "nRiJVZDpdL0"
        };

        // Default video if exercise not found in map
        return map[exerciseName] || "dQw4w9WgXcQ"; // fallback
    };

    // Show spinner while data is loading
    if (loading) {
        return (
            <View style={SharedStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e90ff" />
                <Text style={SharedStyles.loadingText}>Loading workout preview...</Text>
            </View>
        );
    }


    // UI layout
    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>{workoutName}</Text>

            {exercises.map((exercise, i) => (
                <View key={i} style={styles.exerciseCard}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.setsReps}>{exercise.sets} sets × {exercise.reps} reps</Text>
                    <TouchableOpacity
                        style={styles.previewButton}
                        onPress={() => {
                            setSelectedVideoId(Youtube(exercise.name));
                            setModalVisible(true);
                        }}
                    >
                        <Text style={styles.buttonText}>Exercise Video</Text>
                    </TouchableOpacity>
                </View>
            ))}

            {/* Modal for showing YouTube video */}
            <Modal visible={modalVisible} animationType="slide">
                <View style={styles.modalContent}>
                    <YoutubePlayer height={240} play={true} videoId={selectedVideoId} />
                    <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                        <Text style={styles.buttonText}>Close</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        </ScrollView>
    );
}
