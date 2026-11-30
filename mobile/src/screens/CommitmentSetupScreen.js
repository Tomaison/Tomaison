import React from 'react';
import { View, Text, Pressable } from 'react-native';

export function CommitmentSetupScreen({ navigation }) {
  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: '#111827' }}>
      <Text style={{ color: 'white', fontSize: 24, fontWeight: '700' }}>Commitment Setup</Text>
      <Text style={{ color: '#9CA3AF', marginTop: 10 }}>
        Configure your weekly schedule, penalty amount, and verification method.
      </Text>
      <Pressable
        style={{ marginTop: 24, backgroundColor: '#22C55E', borderRadius: 12, padding: 14 }}
        onPress={() => navigation.navigate('Dashboard')}
      >
        <Text style={{ color: '#04130A', textAlign: 'center', fontWeight: '700' }}>Lock Week Commitment</Text>
      </Pressable>
    </View>
  );
}
