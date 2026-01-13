import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert, Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { API_URL } from '../config';

export default function PatientTreatmentTab({ route }) {
  const { patientId } = route.params;
  const [treatments, setTreatments] = useState([]);
  const [accessLevel, setAccessLevel] = useState('Read');
  const [medicine, setMedicine] = useState('');
  const [dosage, setDosage] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customTimes, setCustomTimes] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    fetchAccessLevel();
    fetchTreatments();
  }, []);

  const fetchAccessLevel = async () => {
    try {
      const res = await fetch(`${API_URL}/access-level/${patientId}`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setAccessLevel(data.access_level);
    } catch {
      Alert.alert('Erreur', 'Impossible de récupérer le niveau d\'accès');
    }
  };

  const fetchTreatments = async () => {
    try {
      const res = await fetch(`${API_URL}/treatments/patient/${patientId}`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setTreatments(data);
    } catch {
      Alert.alert('Erreur', 'Échec chargement des traitements');
    }
  };

  const handleAdd = async () => {
    if (!medicine || !dosage || !durationDays || !startDate || !customTimes.length) {
      Alert.alert('Erreur', 'Tous les champs sont requis y compris les heures personnalisées');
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
      const res = await fetch(`${API_URL}/treatments/patient/${patientId}`, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + global.jwtToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        Alert.alert('Ajouté avec succès');
        setMedicine('');
        setDosage('');
        setDurationDays('');
        setStartDate(null);
        setCustomTimes([]);
        setEditingIndex(null);
        fetchTreatments();
      } else {
        Alert.alert('Erreur', data.error || 'Échec');
      }
    } catch {
      Alert.alert('Erreur', 'Échec de la requête');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/treatments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Suppression réussie');
        fetchTreatments();
      } else {
        Alert.alert('Erreur', data.error || 'Suppression impossible');
      }
    } catch {
      Alert.alert('Erreur', 'Échec suppression');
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

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.bold}>{item.medicine_name}</Text>
        <Text style={styles.light}>{item.dosage}</Text>
        <Text style={styles.light}>Date : {item.date_time}</Text>
      </View>
      {accessLevel === 'Write' && (
        <TouchableOpacity onPress={() => handleDelete(item.id_treatment)}>
          <Text style={styles.delete}>🗑️</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Traitements du patient</Text>

      <FlatList
        data={treatments}
        keyExtractor={(item) => item.id_treatment.toString()}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>Aucun traitement enregistré</Text>}
      />

      {accessLevel === 'Write' && (
        <>
          <Text style={styles.subtitle}>Ajouter un traitement</Text>
          <View style={{ height: 10 }} />

          <TextInput style={styles.input} placeholder="Nom du médicament" value={medicine} onChangeText={setMedicine} />
          <TextInput style={styles.input} placeholder="Fréquence (ex : 2 fois/jour)" value={dosage} onChangeText={setDosage} />
          <TextInput style={styles.input} placeholder="Durée en jours" value={durationDays} onChangeText={setDurationDays} keyboardType="numeric" />

          <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
            <Text style={{ color: startDate ? '#000' : '#999' }}>
              {startDate ? startDate.toISOString().split('T')[0] : 'Choisir la date de début'}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              mode="date"
              value={startDate || new Date()}
              display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
              onChange={(event, date) => {
                if (date) setStartDate(date);
                setShowDatePicker(false);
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

          <TouchableOpacity style={styles.addTimeButton} onPress={addNewPicker}>
            <Text style={styles.addTimeText}>+ Ajouter une heure</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveButton} onPress={handleAdd}>
            <Text style={styles.saveText}>Enregistrer</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#E6F3F8', flex: 1 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  subtitle: { marginTop: 30, fontWeight: 'bold', fontSize: 16 },
  row: {
    flexDirection: 'row', backgroundColor: '#fff', padding: 12, borderRadius: 8,
    marginBottom: 8, alignItems: 'center'
  },
  bold: { fontWeight: 'bold', fontSize: 16 },
  light: { color: '#555' },
  input: { backgroundColor: '#fff', padding: 10, borderRadius: 6, marginBottom: 10 },
  timePickerBlock: { marginBottom: 10 },
  label: { fontWeight: '600', marginBottom: 4 },
  timeButton: {
    backgroundColor: '#fff', padding: 10, borderRadius: 6,
    borderColor: '#ccc', borderWidth: 1, alignItems: 'center', marginRight: 10
  },
  timeText: { fontSize: 16 },
  addTimeButton: {
    backgroundColor: '#2077c8', padding: 10, borderRadius: 8,
    alignItems: 'center', marginBottom: 15
  },
  addTimeText: { color: '#fff', fontWeight: 'bold' },
  saveButton: {
    backgroundColor: '#29b667', padding: 12, borderRadius: 8,
    alignItems: 'center', marginTop: 10
  },
  saveText: { color: '#fff', fontWeight: 'bold' },
  delete: { color: 'red', fontSize: 18 },
  empty: { fontStyle: 'italic', textAlign: 'center', marginTop: 20, color: '#777' }
});
