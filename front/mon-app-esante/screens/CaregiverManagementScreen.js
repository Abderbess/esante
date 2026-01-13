import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, FlatList, Image
} from 'react-native';
import { API_URL } from '../config';
import { useNavigation } from '@react-navigation/native';

export default function CaregiverManagementScreen() {
  const navigation = useNavigation();
  const [isCaregiver, setIsCaregiver] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('MesAidants');
  const [aidants, setAidants] = useState([]);
  const [patients, setPatients] = useState([]);
  const [demandesAidants, setDemandesAidants] = useState([]);
  const [demandesPatients, setDemandesPatients] = useState([]);
  const [email, setEmail] = useState('');
  const [accessLevel, setAccessLevel] = useState('Read');

  useEffect(() => {
    const fetchData = async () => {
      const token = global.jwtToken;
      if (!token) return;
      try {
        const response = await fetch(`${API_URL}/me`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          setIsCaregiver(data.isCaregiver);
          fetchAidants();
          fetchPatients();
          fetchRequests();
        }
      } catch (err) {
        console.error('Erreur profil:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchAidants = async () => {
    try {
      const res = await fetch(`${API_URL}/caregivers`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setAidants(data);
    } catch {
      Alert.alert('Erreur', 'Échec récupération aidants');
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await fetch(`${API_URL}/patients`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setPatients(data);
    } catch {
      Alert.alert('Erreur', 'Échec récupération patients');
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await fetch(`${API_URL}/requests`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) {
        setDemandesAidants(data.asPatient);
        setDemandesPatients(data.asCaregiver);
      }
    } catch {
      Alert.alert('Erreur', 'Échec récupération demandes');
    }
  };

  const handleDelete = async (caregiverId) => {
    try {
      const res = await fetch(`${API_URL}/access/${caregiverId}/me`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      if (res.ok) {
        Alert.alert('Supprimé');
        fetchAidants();
      }
    } catch {
      Alert.alert('Erreur', 'Suppression échouée');
    }
  };

  const handleAccept = async (caregiverId, patientId) => {
    try {
      const res = await fetch(`${API_URL}/access/accept/${caregiverId}/${patientId}`, {
        method: 'PUT',
        headers: {
          Authorization: 'Bearer ' + global.jwtToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      });
      if (res.ok) {
        Alert.alert('Accepté');
        fetchAidants();
        fetchPatients();
        fetchRequests();
      }
    } catch {
      Alert.alert('Erreur', 'Échec acceptation');
    }
  };

  const handleReject = async (caregiverId, patientId) => {
    try {
      const res = await fetch(`${API_URL}/access/reject/${caregiverId}/${patientId}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      if (res.ok) {
        Alert.alert('Refusé');
        fetchRequests();
      }
    } catch {
      Alert.alert('Erreur', 'Échec refus');
    }
  };

  const handleUpdateAccess = (caregiverId, patientId) => {
    Alert.alert(
      'Modifier les droits',
      'Choisissez un nouveau niveau',
      [
        { text: 'Lecture', onPress: () => sendAccessUpdate(caregiverId, patientId, 'Read') },
        { text: 'Écriture', onPress: () => sendAccessUpdate(caregiverId, patientId, 'Write') },
        { text: 'Annuler', style: 'cancel' }
      ]
    );
  };

  const sendAccessUpdate = async (caregiverId, patientId, accessLevel) => {
    try {
      const res = await fetch(`${API_URL}/access/update/${caregiverId}/${patientId}`, {
        method: 'PUT',
        headers: {
          Authorization: 'Bearer ' + global.jwtToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ access_level: accessLevel })
      });
      if (res.ok) {
        fetchAidants();
        Alert.alert('Succès', `Accès modifié en ${accessLevel}`);
      }
    } catch {
      Alert.alert('Erreur', 'Échec modification');
    }
  };

  const handleAccessRequest = async () => {
    if (!email) return Alert.alert('Erreur', 'Email requis');

    try {
      const body = isCaregiver ? { email } : { email, access_level: accessLevel };

      const res = await fetch(`${API_URL}/access-request`, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + global.jwtToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        setEmail('');
        setAccessLevel('Read');
        fetchAidants();
        fetchPatients();
        fetchRequests();
        Alert.alert('Succès', 'Demande envoyée');
      } else {
        const err = await res.json();
        Alert.alert('Erreur', err.error || 'Demande échouée');
      }
    } catch (err) {
      Alert.alert('Erreur', err.message);
    }
  };

  const renderRow = (item, type = 'default') => (
    <View style={styles.row}>
      {isCaregiver && item.patient_id ? (
        <TouchableOpacity onPress={() => navigation.navigate('PatientDashboard', { patientId: item.patient_id })}>
          <Text style={styles.cell}>{item.first_name} {item.last_name}</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.cell}>{item.first_name} {item.last_name}</Text>
      )}
      <Text style={styles.cell}>{item.email}</Text>
      {item.is_accepted ? (
        <TouchableOpacity onPress={() => handleUpdateAccess(item.caregiver_id, item.patient_id)}>
          <Text style={[styles.cell, item.access_level === 'Write' ? styles.badgeWrite : styles.badgeRead]}>
            {item.access_level || 'Read'} ✏️
          </Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.cell}>⏳ En attente</Text>
      )}
      {type === 'demande' && (
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => handleAccept(item.caregiver_id, item.patient_id)}>
            <Text style={styles.accept}>✅</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleReject(item.caregiver_id, item.patient_id)}>
            <Text style={styles.reject}>❌</Text>
          </TouchableOpacity>
        </View>
      )}
      {type === 'aidant' && (
        <TouchableOpacity onPress={() => handleDelete(item.caregiver_id)}>
          <Text style={styles.reject}>❌</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'MesAidants':
        return (
          <>
            <TextInput placeholder="Email de l’aidant" value={email} onChangeText={setEmail} style={styles.input} />
            <View style={styles.levelButtons}>
              <TouchableOpacity style={styles.levelButton} onPress={() => setAccessLevel('Read')}>
                <Text style={accessLevel === 'Read' ? styles.bold : null}>📘 Lecture</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.levelButton} onPress={() => setAccessLevel('Write')}>
                <Text style={accessLevel === 'Write' ? styles.bold : null}>✍️ Écriture</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.sendButton} onPress={handleAccessRequest}>
              <Text style={styles.sendText}>Envoyer la demande</Text>
            </TouchableOpacity>
            <FlatList data={aidants} keyExtractor={(_, i) => i.toString()} renderItem={({ item }) => renderRow(item, 'aidant')} />
          </>
        );
      case 'DemandesDesAidants':
        return <FlatList data={demandesAidants} keyExtractor={(_, i) => i.toString()} renderItem={({ item }) => renderRow(item, 'demande')} />;
      case 'MesPatients':
        return (
          <>
            <TextInput placeholder="Email du patient" value={email} onChangeText={setEmail} style={styles.input} />
            <TouchableOpacity style={styles.sendButton} onPress={handleAccessRequest}>
              <Text style={styles.sendText}>Envoyer la demande</Text>
            </TouchableOpacity>
            <FlatList data={patients} keyExtractor={(_, i) => i.toString()} renderItem={({ item }) => renderRow(item)} />
          </>
        );
      case 'DemandesDesPatients':
        return <FlatList data={demandesPatients} keyExtractor={(_, i) => i.toString()} renderItem={({ item }) => renderRow(item, 'demande')} />;
      default:
        return <Text>Choisis un onglet</Text>;
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/esante-logo.png')} style={styles.logo} resizeMode="contain" />
      <Text style={styles.title}>Gestion des aidants</Text>
      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tab, activeTab === 'MesAidants' && styles.activeTab]} onPress={() => setActiveTab('MesAidants')}>
          <Text style={styles.tabText}>Mes aidants</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'DemandesDesAidants' && styles.activeTab]} onPress={() => setActiveTab('DemandesDesAidants')}>
          <Text style={styles.tabText}>Demandes des aidants</Text>
        </TouchableOpacity>
        {isCaregiver && (
          <>
            <TouchableOpacity style={[styles.tab, activeTab === 'MesPatients' && styles.activeTab]} onPress={() => setActiveTab('MesPatients')}>
              <Text style={styles.tabText}>Mes patients</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, activeTab === 'DemandesDesPatients' && styles.activeTab]} onPress={() => setActiveTab('DemandesDesPatients')}>
              <Text style={styles.tabText}>Demandes des patients</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
      {renderTabContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 10, backgroundColor: '#E6F3F8', alignItems: 'center' },
  logo: { width: 150, height: 150, marginBottom: 10 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  tabContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 20 },
  tab: { padding: 10, backgroundColor: '#aaa', margin: 5, borderRadius: 6 },
  activeTab: { backgroundColor: '#333' },
  tabText: { color: '#fff' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 10, borderBottomWidth: 1, width: '100%' },
  cell: { flex: 1 },
  actions: { flexDirection: 'row', gap: 10 },
  accept: { color: 'green', fontSize: 18 },
  reject: { color: 'red', fontSize: 18 },
  input: { borderWidth: 1, marginVertical: 10, padding: 10, borderRadius: 5, backgroundColor: '#fff', width: '100%' },
  levelButtons: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 10, width: '100%' },
  levelButton: { marginHorizontal: 20 },
  sendButton: { backgroundColor: '#4CAF50', padding: 10, borderRadius: 6, alignItems: 'center', width: '100%' },
  sendText: { color: '#fff', fontWeight: 'bold' },
  badgeRead: { color: 'blue', fontWeight: 'bold' },
  badgeWrite: { color: 'orange', fontWeight: 'bold' },
  bold: { fontWeight: 'bold' }
});
