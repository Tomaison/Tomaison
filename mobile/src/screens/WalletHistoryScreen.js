import React from 'react';
import { View, Text } from 'react-native';

export function WalletHistoryScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#111827', padding: 24 }}>
      <Text style={{ color: 'white', fontSize: 22, fontWeight: '700' }}>Wallet & Penalties</Text>
      <Text style={{ color: '#D1D5DB', marginTop: 12 }}>Missed Session (Tue): -$12.00</Text>
      <Text style={{ color: '#D1D5DB', marginTop: 6 }}>Attended Session (Thu): $0.00</Text>
      <Text style={{ color: '#D1D5DB', marginTop: 6 }}>Refund (Dispute Approved): +$12.00</Text>
    </View>
  );
}
