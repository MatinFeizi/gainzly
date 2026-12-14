import React, { useEffect, useState } from 'react';
import { View, Text, Dimensions, ScrollView, ActivityIndicator } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { auth, db } from '../firebaseConfig';
import { collection, query, where, getDocs } from 'firebase/firestore';
import styles from '../styles/ProgressStyles';
import SharedStyles from '../styles/SharedStyles';

const screenWidth = Dimensions.get('window').width;

// Get the width of the screen to size the chart
export default function Progress() {
    const [chartData, setChartData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch and organize workout log data for chart visualization
    useEffect(() => {
        const fetchWorkoutLogs = async () => {
            const user = auth.currentUser;
            if (!user) return;

            // Show loading spinner
            setLoading(true);

            try {
                // Query workout logs for the current user
                const q = query(collection(db, 'workoutLogs'), where('userID', '==', user.uid));
                const snapshot = await getDocs(q);

                // Sort logs by date
                const logs = snapshot.docs.map(doc => doc.data()).sort((a, b) => a.timestamp.seconds - b.timestamp.seconds);

                const exerciseData = {};

                // Loop through logs and aggregate volume per exercise per date
                logs.forEach(log => {
                    const date = new Date(log.timestamp.seconds * 1000);
                    const label = `${date.getDate()}/${date.getMonth() + 1}`;

                    log.exercises?.forEach(ex => {
                        const totalVolume = ex.sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
                        if (!exerciseData[ex.name]) exerciseData[ex.name] = [];

                        exerciseData[ex.name].push({ label, volume: totalVolume });
                    });
                });

                setChartData(exerciseData);
            } catch (err) {
                console.error('Failed to load workout logs:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchWorkoutLogs();
    }, []);


    // Show loading spinner while data is being processed
    if (loading) {
        return (
            <View style={SharedStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e90ff" />
                <Text style={SharedStyles.loadingText}>Loading progress charts...</Text>
            </View>
        );
    }


    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Progress Chart</Text>
            {chartData ? (
                Object.entries(chartData).map(([exerciseName, data], index) => {
                    const labels = data.map(d => d.label);
                    const volumes = data.map(d => d.volume);

                    return (
                        <View key={index}>
                            <Text style={styles.exerciseTitle}>{exerciseName}</Text>
                            <LineChart
                                data={{
                                    labels,
                                    datasets: [
                                        {
                                            data: volumes,
                                            strokeWidth: 2,
                                        }
                                    ]
                                }}
                                width={screenWidth - 16}
                                height={220}
                                yAxisSuffix="kg"
                                formatYLabel={(yValue) => parseFloat(yValue).toFixed(0)}
                                chartConfig={{
                                    backgroundGradientFrom: "#000",
                                    backgroundGradientTo: "#000",
                                    color: (opacity = 1) => `rgba(40, 167, 69, ${opacity})`,
                                    labelColor: () => "#fff",
                                    propsForLabels: {
                                        fontSize: 12,
                                    },
                                    paddingRight: 40
                                }}
                                bezier
                                style={{
                                    borderRadius: 16,
                                    marginVertical: 8,
                                    marginLeft: 16
                                }}
                            />
                        </View>
                    );
                })
            ) : (
                <Text style={styles.loadingText}>Loading chart...</Text>
            )}
        </ScrollView>
    );
}
