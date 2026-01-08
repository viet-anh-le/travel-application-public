import { View, Text, ScrollView, StyleSheet } from 'react-native';

export default function ScheduleMessage({ data }) {
  return (
    <ScrollView style={styles.container}>
      {/* Location & Time */}
      <Text style={styles.title}>{data.location}</Text>
      <Text style={styles.date}>
        {data.start_date.slice(0, 10)} → {data.end_date.slice(0, 10)}
      </Text>

      {/* Weather Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🌤 Tóm tắt thời tiết</Text>
        <Text>Nhiệt độ trung bình: {data.weather_summary.avg_temp}°C</Text>
        <Text>Điều kiện: {data.weather_summary.condition}</Text>
        <Text>Ghi chú: {data.weather_summary.notes}</Text>
      </View>

      {/* Itinerary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📅 Lịch trình</Text>

        {data.itinerary.map((day, index) => (
          <View key={index} style={styles.dayBlock}>
            <Text style={styles.dayTitle}>
              Ngày {day.day}: {day.title}
            </Text>

            {day.activities.map((act, idx) => (
              <View key={idx} style={styles.activity}>
                <Text style={styles.activityTime}>
                  {act.time_start} - {act.time_end}
                </Text>
                <Text style={styles.activityDesc}>{act.description}</Text>
                <Text style={styles.activityType}>({act.type})</Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      {/* Accommodation */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏨 Khách sạn</Text>
        <Text>{data.accommodation.name}</Text>
        <Text>Địa chỉ: {data.accommodation.address}</Text>
        <Text>Giá: {data.accommodation.price_range}</Text>
        <Text>Ghi chú: {data.accommodation.notes}</Text>
      </View>

      {/* Tips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💡 Gợi ý</Text>
        {data.tips.map((tip, idx) => (
          <Text key={idx}>• {tip}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  date: { color: '#555', marginBottom: 12 },

  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },

  dayBlock: {
    marginBottom: 16,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  dayTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 6 },

  activity: { marginBottom: 8 },
  activityTime: { fontWeight: '600' },
  activityDesc: { color: '#333' },
  activityType: { fontStyle: 'italic', color: '#777' },
});
