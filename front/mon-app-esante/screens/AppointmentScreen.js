import React, { useEffect, useState } from 'react';
import { API_URL } from '../config';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, Alert, Platform, Image
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AppointmentScreen() {
  const [appointments, setAppointments] = useState([]);
  const [doctor, setDoctor] = useState('');
  const [reason, setReason] = useState('');

  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState('date');
  const [tempDate, setTempDate] = useState(new Date());
  const [dateTime, setDateTime] = useState('');

  const fetchAppointments = async () => {
    try {
      const res = await fetch(`${API_URL}/appointments`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setAppointments(data);
      else Alert.alert('Erreur', data.error || 'Échec de récupération');
    } catch {
      Alert.alert('Erreur', 'Serveur inaccessible');
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/appointments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      if (res.ok) {
        Alert.alert('Supprimé');
        fetchAppointments();
      } else {
        const data = await res.json();
        Alert.alert('Erreur', data.error || 'Suppression échouée');
      }
    } catch {
      Alert.alert('Erreur', 'Échec de suppression');
    }
  };

  const handleSave = async () => {
    if (!dateTime || !doctor || !reason) {
      Alert.alert('Erreur', 'Tous les champs sont requis');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + global.jwtToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ date_time: dateTime, doctor, reason })
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Ajouté');
        setDateTime('');
        setDoctor('');
        setReason('');
        fetchAppointments();
      } else {
        Alert.alert('Erreur', data.error || 'Échec');
      }
    } catch {
      Alert.alert('Erreur', 'Échec de requête');
    }
  };

  const formatLocalDateTime = (dateObj) => {
    const pad = (n) => (n < 10 ? '0' + n : n);
    const year = dateObj.getFullYear();
    const month = pad(dateObj.getMonth() + 1);
    const day = pad(dateObj.getDate());
    const hours = pad(dateObj.getHours());
    const minutes = pad(dateObj.getMinutes());
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  const onChangePicker = (event, selectedDate) => {
    if (selectedDate) {
      if (pickerMode === 'date') {
        setTempDate(selectedDate);
        setPickerMode('time');
        setShowPicker(true);
      } else {
        const finalDate = new Date(tempDate);
        finalDate.setHours(selectedDate.getHours());
        finalDate.setMinutes(selectedDate.getMinutes());
        const formattedDate = formatLocalDateTime(finalDate);
        setDateTime(formattedDate);
        setShowPicker(false);
      }
    } else {
      setShowPicker(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={require('../assets/esante-logo.png')} style={styles.logo} />

      <Text style={styles.title}>Rendez-vous</Text>

      {/* Tableau aligné */}
      <View style={styles.table}>
        <View style={[styles.row, styles.headerRow]}>
          <Text style={styles.headerCell}>Date</Text>
          <Text style={styles.headerCell}>Médecin</Text>
          <Text style={styles.headerCell}>Motif</Text>
          <Text style={styles.headerCell}>Actions</Text>
        </View>

        {appointments.map((item) => (
          <View key={item.id_appointment} style={styles.row}>
            <Text style={styles.cell}>{item.date_time}</Text>
            <Text style={styles.cell}>{item.doctor}</Text>
            <Text style={styles.cell}>{item.reason}</Text>
            <View style={styles.cell}>
              <TouchableOpacity onPress={() => handleDelete(item.id_appointment)}>
                <Text style={styles.delete}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.subtitle}>Ajouter un rendez-vous</Text>

      <View style={{ marginTop: 10 }}>
        <TouchableOpacity
          style={styles.input}
          onPress={() => {
            setPickerMode('date');
            setShowPicker(true);
          }}
        >
          <Text style={{ color: dateTime ? '#000' : '#aaa' }}>
            {dateTime || 'Sélectionner la date et l\'heure'}
          </Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Médecin"
          value={doctor}
          onChangeText={setDoctor}
        />
        <TextInput
          style={styles.input}
          placeholder="Motif du rendez-vous"
          value={reason}
          onChangeText={setReason}
        />
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveText}>Enregistrer</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode={pickerMode}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChangePicker}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: '#E6F3F8',
    flexGrow: 1
  },
  logo: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: 10
  },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  subtitle: { marginTop: 30, fontWeight: 'bold', fontSize: 16 },
  table: { borderWidth: 1, borderColor: '#999', borderRadius: 4, marginBottom: 10 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#999' },
  headerRow: { backgroundColor: '#bcdff7' },
  headerCell: { flex: 1, padding: 6, fontWeight: 'bold', borderRightWidth: 1, borderRightColor: '#999', textAlign: 'center' },
  cell: { flex: 1, padding: 6, borderRightWidth: 1, borderRightColor: '#ddd', textAlign: 'center' },
  input: { backgroundColor: '#eee', padding: 10, borderRadius: 6, marginBottom: 10 },
  saveButton: { backgroundColor: '#29b667', padding: 12, borderRadius: 8, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: 'bold' },
  delete: { color: 'red', fontSize: 18, textAlign: 'center' }
});
