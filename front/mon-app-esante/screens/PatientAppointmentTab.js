import React, { useEffect, useState } from 'react';
import { API_URL } from '../config';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert
} from 'react-native';

const isValidDateTimeFormat = (value) => {
  const regex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;
  return regex.test(value);
};

export default function PatientAppointmentTab({ route }) {
  const { patientId } = route.params;
  const [appointments, setAppointments] = useState([]);
  const [accessLevel, setAccessLevel] = useState('Read');
  const [dateTime, setDateTime] = useState('');
  const [doctor, setDoctor] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    fetchAccessLevel();
    fetchAppointments();
  }, []);

  const fetchAccessLevel = async () => {
    try {
      const res = await fetch(`${API_URL}/access-level/${patientId}`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setAccessLevel(data.access_level);
    } catch {
      Alert.alert('Erreur', 'Échec récupération accès');
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await fetch(`${API_URL}/appointments/patient/${patientId}`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setAppointments(data);
    } catch {
      Alert.alert('Erreur', 'Échec récupération rendez-vous');
    }
  };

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
      Alert.alert('Erreur', 'Échec suppression');
    }
  };

  const handleSave = async () => {
    if (!dateTime || !doctor || !reason) {
      Alert.alert('Erreur', 'Tous les champs sont requis');
      return;
    }

    if (!isValidDateTimeFormat(dateTime)) {
      Alert.alert(
        'Format invalide',
        'Format attendu : YYYY-MM-DD HH:mm (ex : 2025-05-10 14:00)'
      );
      return;
    }

    try {
      const res = await fetch(`${API_URL}/appointments/patient/${patientId}`, {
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
        Alert.alert('Erreur', data.error || 'Ajout échoué');
      }
    } catch {
      Alert.alert('Erreur', 'Échec de la requête');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>{item.date_time}</Text>
      <Text style={styles.cell}>{item.doctor}</Text>
      <Text style={styles.cell}>{item.reason}</Text>
      {accessLevel === 'Write' && (
        <TouchableOpacity onPress={() => handleDelete(item.id_appointment)}>
          <Text style={styles.delete}>🗑️</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rendez-vous du patient</Text>
      <FlatList
        data={appointments}
        keyExtractor={(item) => item.id_appointment.toString()}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.cell}>Date</Text>
            <Text style={styles.cell}>Médecin</Text>
            <Text style={styles.cell}>Motif</Text>
            <Text style={styles.cell}>Actions</Text>
          </View>
        }
      />

      {accessLevel === 'Write' && (
        <>
          <Text style={styles.subtitle}>Ajouter un rendez-vous</Text>

          {/* Ajout de l’espace visuel sous le titre */}
          <View style={{ height: 10 }} />

          <TextInput
            style={styles.input}
            placeholder="Date et heure (YYYY-MM-DD HH:mm)"
            value={dateTime}
            onChangeText={setDateTime}
          />
          <TextInput
            style={styles.input}
            placeholder="Médecin"
            value={doctor}
            onChangeText={setDoctor}
          />
          <TextInput
            style={styles.input}
            placeholder="Motif"
            value={reason}
            onChangeText={setReason}
          />
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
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
  header: { flexDirection: 'row', marginBottom: 10 },
  row: { flexDirection: 'row', marginBottom: 6 },
  cell: { flex: 1, fontWeight: 'bold' },
  input: {
    backgroundColor: '#eee', padding: 10, borderRadius: 6, marginBottom: 10
  },
  saveButton: {
    backgroundColor: '#29b667',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  saveText: { color: '#fff', fontWeight: 'bold' },
  delete: { color: 'red', fontSize: 18 },
});
