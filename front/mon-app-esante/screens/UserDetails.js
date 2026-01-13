import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { API_URL } from '../config';

export default function UserDetails({ route }) {
  const { user } = route.params;
  const [logs, setLogs] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const headers = { Authorization: `Bearer ${global.jwtToken}` };
      const userId = user.id_user;
      const patientId = user.id_patient || userId;

      const [logRes, appointRes, docRes, treatRes] = await Promise.all([
        fetch(`${API_URL}/adminlog/${userId}`, { headers }),
        fetch(`${API_URL}/appointments/patient/${patientId}`, { headers }),
        fetch(`${API_URL}/medical-documents/patient/${patientId}`, { headers }),
        fetch(`${API_URL}/treatments/patient/${patientId}`, { headers })
      ]);

      const logData = await logRes.json();
      const appointData = await appointRes.json();
      const docData = await docRes.json();
      const treatData = await treatRes.json();

      setLogs(Array.isArray(logData) ? logData : []);
      setAppointments(Array.isArray(appointData) ? appointData : []);
      setDocuments(Array.isArray(docData) ? docData : []);
      setTreatments(Array.isArray(treatData) ? treatData : []);
    } catch (err) {
      alert("Erreur lors du chargement des données utilisateur");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{user.first_name} {user.last_name}</Text>
      <Text style={styles.subtitle}>{user.email}</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#199bd8" />
      ) : (
        <>
          <Text style={styles.section}>🧾 Logs d'activité</Text>
          {logs.length > 0 ? logs.map((log, index) => (
            <View key={index} style={styles.box}>
              <Text style={styles.log}>
                {formatDate(log.timestamp)} — {log.action}: {log.details}
              </Text>
            </View>
          )) : <Text style={styles.empty}>Aucun log</Text>}

          <Text style={styles.section}>📅 Rendez-vous</Text>
          {appointments.length > 0 ? appointments.map((a, index) => (
            <View key={index} style={styles.box}>
              <Text>
                {formatDate(a.date_time)} - {a.reason} ({a.doctor})
              </Text>
            </View>
          )) : <Text style={styles.empty}>Aucun rendez-vous</Text>}

          <Text style={styles.section}>📎 Documents médicaux</Text>
          {documents.length > 0 ? documents.map((d, index) => (
            <View key={index} style={styles.box}>
              <Text>
                {d.file_name} ({formatDate(d.upload_date)})
              </Text>
            </View>
          )) : <Text style={styles.empty}>Aucun document</Text>}

          <Text style={styles.section}>💊 Traitements</Text>
          {treatments.length > 0 ? treatments.map((t, index) => (
            <View key={index} style={styles.box}>
              <Text>
                {formatDate(t.date_time)} — {t.medicine_name} ({t.dosage})
              </Text>
            </View>
          )) : <Text style={styles.empty}>Aucun traitement</Text>}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f1f9fc',
    flex: 1
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    color: '#333'
  },
  section: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10
  },
  box: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 1
  },
  log: {
    fontSize: 14,
    color: '#333'
  },
  empty: {
    fontSize: 14,
    color: '#888',
    fontStyle: 'italic',
    marginBottom: 10
  }
});
