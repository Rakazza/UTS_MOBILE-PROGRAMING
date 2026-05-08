import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const DecisionCard = ({ result }) => {
  const isGo = result.decision === 'GO';
  return (
    <View style={[styles.card, { 
      borderColor: isGo ? '#4CAF50' : '#F44336',
      backgroundColor: isGo ? '#E8F5E9' : '#FFEBEE'
    }]}>
      <View style={styles.headerContainer}>
        <Text style={styles.activityName}>
          {result.activity?.icon} {result.activity?.name}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: isGo ? '#4CAF50' : '#F44336' }]}>
          <Text style={styles.status}>
            {result.decision}
          </Text>
        </View>
      </View>
      {result.reasons.map((reason, index) => (
        <Text key={index} style={styles.reason}>• {reason}</Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { 
    padding: 20, 
    borderWidth: 1.5, 
    borderRadius: 16, 
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  headerContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  activityName: { fontSize: 18, fontWeight: '700', flex: 1, color: '#333' },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 10,
  },
  status: { fontSize: 16, fontWeight: 'bold', color: '#FFF', textAlign: 'center' },
  reason: { fontSize: 14, color: '#555', marginBottom: 6, lineHeight: 20 }
});