import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Platform,
  TextInput, Image, FlatList
} from 'react-native';
import { API_URL } from '../config';
console.log('API_URL2 =', API_URL);

import DateTimePicker from '@react-native-community/datetimepicker';

export default function TreatmentScreen() {
  const [treatments, setTreatments] = useState([]);
  const [medicine, setMedicine] = useState('');
  const [dosage, setDosage] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [startDate, setStartDate] = useState(new Date()); // ✅ corrigé
  const [customTimes, setCustomTimes] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);

  useEffect(() => {
    fetchTreatments();
  }, []);

  const fetchTreatments = async () => {
    try {
      const res = await fetch(`${API_URL}/treatments`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setTreatments(data);
      else Alert.alert('Erreur', data.error || 'Impossible de récupérer les traitements');
    } catch {
      Alert.alert('Erreur', 'Serveur inaccessible');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/treatments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      if (res.ok) {
        Alert.alert('Supprimé');
        fetchTreatments();
      } else {
        const data = await res.json();
        Alert.alert('Erreur', data.error || 'Échec');
      }
    } catch {
      Alert.alert('Erreur', 'Échec de suppression');
    }
  };

  const handleSave = async () => {
    if (!medicine || !dosage || !durationDays || !startDate || !customTimes.length) {
      Alert.alert('Erreur', 'Tous les champs sont requis, y compris les heures personnalisées');
      return;
    }

    const match = dosage.match(/(\d+)/);
    const expectedTimes = match ? parseInt(match[1]) : 1;
    if (customTimes.length !== expectedTimes) {
      Alert.alert('Erreur', `Vous avez sélectionné ${customTimes.length} heure(s), mais la fréquence indique ${expectedTimes} fois par jour.`);
      return;
    }

    const formattedTimes = customTimes.map(t =>
      `${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}`
    );
    const formattedDate = startDate.toISOString().split('T')[0];

    const payload = {
      medicine_name: medicine,
      dosage,
      duration_days: parseInt(durationDays),
      start_date_time: `${formattedDate} 08:00:00`,
      custom_times: formattedTimes
    };

    try {
      const res = await fetch(`${API_URL}/treatments`, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + global.jwtToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Ajouté');
        setMedicine('');
        setDosage('');
        setDurationDays('');
        setStartDate(new Date()); // ✅ réinitialisé proprement
        setCustomTimes([]);
        setEditingIndex(null);
        fetchTreatments();
      } else {
        Alert.alert('Erreur', data.error || 'Échec');
      }
    } catch {
      Alert.alert('Erreur', 'Échec de requête');
    }
  };

  const addNewPicker = () => {
    setCustomTimes([...customTimes, new Date()]);
  };

  const removePicker = (index) => {
    const updatedTimes = [...customTimes];
    updatedTimes.splice(index, 1);
    setCustomTimes(updatedTimes);
  };

  const renderTreatment = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.bold}>{item.medicine_name}</Text>
      <Text style={styles.light}>{item.dosage}</Text>
      <Text style={styles.light}>Date : {item.date_time}</Text>
      <TouchableOpacity onPress={() => handleDelete(item.id_treatment)}>
        <Text style={styles.delete}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={require('../assets/esante-logo.png')} style={styles.logo} />
      <Text style={styles.title}>Traitements</Text>

      {treatments.length > 0 ? (
        <FlatList
          data={treatments}
          renderItem={renderTreatment}
          keyExtractor={(item) => item.id_treatment.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 20 }}
        />
      ) : (
        <Text style={styles.empty}>Aucun traitement enregistré</Text>
      )}

      <Text style={styles.subtitle}>Ajouter un traitement</Text>
      <View style={{ height: 10 }} />

      <TextInput
        style={styles.input}
        placeholder="Médicament"
        value={medicine}
        onChangeText={setMedicine}
      />
      <TextInput
        style={styles.input}
        placeholder="Fréquence (ex: 2 fois/jour)"
        value={dosage}
        onChangeText={setDosage}
      />
      <TextInput
        style={styles.input}
        placeholder="Durée en jours"
        value={durationDays}
        onChangeText={setDurationDays}
        keyboardType="numeric"
      />

      <TouchableOpacity style={styles.input} onPress={() => setShowStartDatePicker(true)}>
        <Text style={{ color: startDate instanceof Date ? '#000' : '#999' }}>
          {startDate instanceof Date && !isNaN(startDate.getTime())
            ? startDate.toISOString().split('T')[0]
            : 'Choisir la date de début'}
        </Text>
      </TouchableOpacity>
      {showStartDatePicker && (
        <DateTimePicker
          mode="date"
          value={startDate || new Date()}
          display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
          onChange={(e, date) => {
            if (date) setStartDate(date);
            setShowStartDatePicker(false);
          }}
        />
      )}

      {customTimes.map((time, i) => (
        <View key={i} style={styles.timePickerBlock}>
          <Text style={styles.label}>Heure {i + 1}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity style={styles.timeButton} onPress={() => setEditingIndex(i)}>
              <Text style={styles.timeText}>
                {time.getHours().toString().padStart(2, '0')}:{time.getMinutes().toString().padStart(2, '0')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => removePicker(i)}>
              <Text style={styles.delete}>❌</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.addTimeButton} onPress={addNewPicker}>
        <Text style={styles.addTimeText}>+ Ajouter une heure</Text>
      </TouchableOpacity>

      {editingIndex !== null && (
        <DateTimePicker
          mode="time"
          value={customTimes[editingIndex]}
          onChange={(event, date) => {
            if (date) {
              const updated = [...customTimes];
              updated[editingIndex] = date;
              setCustomTimes(updated);
            }
            setEditingIndex(null);
          }}
          is24Hour={true}
          display={Platform.OS === 'ios' ? 'spinner' : 'clock'}
        />
      )}

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveText}>Enregistrer</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 40, backgroundColor: '#E6F3F8', flexGrow: 1 },
  logo: { width: 80, height: 80, resizeMode: 'contain', alignSelf: 'center', marginBottom: 10 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  subtitle: { marginTop: 30, fontWeight: 'bold', fontSize: 16 },
  card: {
    backgroundColor: '#fff', padding: 12, borderRadius: 8, marginRight: 10,
    width: 180, alignItems: 'flex-start', justifyContent: 'space-between'
  },
  bold: { fontWeight: 'bold', fontSize: 16 },
  light: { color: '#555', marginBottom: 4 },
  input: { backgroundColor: '#eee', padding: 10, borderRadius: 6, marginBottom: 10 },
  timePickerBlock: { marginBottom: 10 },
  label: { fontWeight: '600', marginBottom: 4 },
  timeButton: {
    backgroundColor: '#fff', padding: 10, borderRadius: 6, borderColor: '#ccc', borderWidth: 1,
    alignItems: 'center', marginRight: 10
  },
  timeText: { fontSize: 16 },
  addTimeButton: {
    backgroundColor: '#2077c8', padding: 10, borderRadius: 8, alignItems: 'center', marginBottom: 15
  },
  addTimeText: { color: '#fff', fontWeight: 'bold' },
  saveButton: { backgroundColor: '#29b667', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  saveText: { color: '#fff', fontWeight: 'bold' },
  delete: { color: 'red', fontSize: 18 },
  empty: { fontStyle: 'italic', textAlign: 'center', marginTop: 20, color: '#777' }
});
