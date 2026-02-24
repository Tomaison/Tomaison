import React from 'react';
import { View, Text, Pressable } from 'react-native';

export function OnboardingScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#0E1218' }}>
      <Text style={{ color: 'white', fontSize: 32, fontWeight: '700' }}>CommitFit</Text>
      <Text style={{ color: '#9CA3AF', marginTop: 12, fontSize: 16 }}>
        Commit to your gym plan. Miss a session, pay the penalty.
      </Text>
      <Pressable
        style={{ marginTop: 24, backgroundColor: '#4F46E5', borderRadius: 12, padding: 14 }}
        onPress={() => navigation.navigate('CommitmentSetup')}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600' }}>Start Commitment</Text>
      </Pressable>
    </View>
  );
}
