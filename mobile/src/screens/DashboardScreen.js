import React from 'react';
import { View, Text, Pressable } from 'react-native';

export function DashboardScreen({ navigation }) {
  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: '#030712' }}>
      <Text style={{ color: 'white', fontSize: 24, fontWeight: '700' }}>Discipline Dashboard</Text>
      <Text style={{ color: '#10B981', marginTop: 12 }}>Current Streak: 6</Text>
      <Text style={{ color: '#E5E7EB', marginTop: 4 }}>Attendance Rate: 88%</Text>
      <Text style={{ color: '#E5E7EB', marginTop: 4 }}>Penalties Avoided: $96.00</Text>
      <Text style={{ color: '#E5E7EB', marginTop: 4 }}>Compliance Score: 91</Text>
      <Pressable
        style={{ marginTop: 24, backgroundColor: '#2563EB', borderRadius: 12, padding: 14 }}
        onPress={() => navigation.navigate('CheckIn')}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: '700' }}>Check In Now</Text>
      </Pressable>
    </View>
  );
}
