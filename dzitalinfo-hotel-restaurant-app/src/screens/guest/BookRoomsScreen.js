import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { spacing } from '../../theme/theme';

const ROOMS = [
  {
    id: '1',
    name: 'Deluxe King Suite',
    rating: '4.9',
    price: 180,
    amenities: 'King Bed • Free Wi-Fi • Balcony • Pool Access',
  },
  {
    id: '2',
    name: 'Executive Ocean Suite',
    rating: '4.8',
    price: 240,
    amenities: 'Ocean View • King Bed • Breakfast Included • Lounge',
  },
];

export default function BookRoomsScreen({ theme }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Date & Guest Bar */}
      <View style={styles.filterBar}>
        <View
          style={[
            styles.filterChip,
            { backgroundColor: theme.surface, borderColor: theme.border, flex: 2 },
          ]}
        >
          <Text style={[styles.filterText, { color: theme.text }]}>
            📅 Dec 14 – Dec 17 (3 Nights)
          </Text>
        </View>
        <View
          style={[
            styles.filterChip,
            { backgroundColor: theme.surface, borderColor: theme.border, flex: 1 },
          ]}
        >
          <Text style={[styles.filterText, { color: theme.text }]}>
            👤 2 Adults
          </Text>
        </View>
      </View>

      {ROOMS.map((room) => (
        <View
          key={room.id}
          style={[
            styles.roomCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={[styles.imageBanner, { backgroundColor: theme.surfaceAlt }]}>
            <Text style={{ color: theme.textSecondary, fontWeight: '600' }}>
              🛏 {room.name} Preview
            </Text>
          </View>

          <View style={styles.cardBody}>
            <View style={styles.titleRow}>
              <Text style={[styles.roomName, { color: theme.text }]}>
                {room.name}
              </Text>
              <Text style={[styles.price, { color: theme.text }]}>
                ${room.price}
                <Text style={[styles.perNight, { color: theme.textSecondary }]}>
                  {' '}
                  / night
                </Text>
              </Text>
            </View>

            <Text style={styles.rating}>⭐ {room.rating}</Text>
            <Text style={[styles.amenities, { color: theme.textSecondary }]}>
              {room.amenities}
            </Text>

            <TouchableOpacity
              onPress={() => alert(`Reserved ${room.name}!`)}
              style={[styles.reserveBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.reserveText}>Reserve Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md },
  filterBar: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  filterChip: {
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  filterText: { fontSize: 12, fontWeight: '600' },
  roomCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  imageBanner: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { padding: spacing.md },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomName: { fontSize: 16, fontWeight: '800' },
  price: { fontSize: 16, fontWeight: '800' },
  perNight: { fontSize: 12, fontWeight: '400' },
  rating: { fontSize: 12, color: '#D97706', fontWeight: '700', marginTop: 2 },
  amenities: { fontSize: 12, marginTop: 6, marginBottom: 12 },
  reserveBtn: {
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  reserveText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});