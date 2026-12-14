import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import styles from '../styles/HistoryStyles';
import SharedStyles from '../styles/SharedStyles';

export default function History() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            const user = auth.currentUser;
            if (!user) return;

            try {
                // Query the workoutLogs collection for this user, sorted newest first
                const q = query(
                    collection(db, 'workoutLogs'),
                    where('userID', '==', user.uid),
                    orderBy('timestamp', 'desc')
                );

                const snapshot = await getDocs(q);
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setLogs(data);
            } catch (err) {
                console.error('Failed to fetch logs:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    if (loading) {
        return (
            <View style={SharedStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e90ff" />
                <Text style={SharedStyles.loadingText}>Loading workout history...</Text>
            </View>
        );
    }


    if (logs.length === 0) return <Text style={styles.emptyText}>No workouts yet.</Text>;

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Workout History</Text>
            {logs.map((log, index) => (
                <View key={index} style={styles.card}>
                    <Text style={styles.date}>
                        {new Date(log.timestamp.seconds * 1000).toLocaleString()}
                    </Text>
                    <Text style={styles.detail}>Duration: {log.durationMinutes} min</Text>
                    <Text style={styles.detail}>Volume: {log.volume} kg</Text>
                    <Text style={styles.detail}>Exercises:</Text>
                    {log.exercises.map((ex, i) => (
                        <View key={i}>
                            <Text style={styles.exerciseName}>• {ex.name}</Text>
                            {ex.sets.map((s, j) => (
                                <Text key={j} style={styles.setDetail}>
                                    Set {j + 1}: {s.weight}kg x {s.reps}
                                </Text>
                            ))}
                        </View>
                    ))}
                </View>
            ))}
        </ScrollView>
    );
}
