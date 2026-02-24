import React from 'react';
import { View, Text } from 'react-native';

export function CheckInScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A', padding: 24 }}>
      <Text style={{ color: 'white', fontSize: 22, fontWeight: '700' }}>Session Check-In</Text>
      <Text style={{ color: '#93C5FD', marginTop: 12 }}>GPS: Within geofence</Text>
      <Text style={{ color: '#93C5FD', marginTop: 6 }}>Selfie Verification: Required</Text>
      <Text style={{ color: '#93C5FD', marginTop: 6 }}>Fallback: Gym QR / NFC</Text>
    </View>
  );
}
