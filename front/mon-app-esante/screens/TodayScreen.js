import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image
} from 'react-native';
import { API_URL } from '../config';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TodayScreen() {
  const [medications, setMedications] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [takenStatus, setTakenStatus] = useState({});

  const todayKey = `taken-${new Date().toISOString().split('T')[0]}`;

  const loadToday = () => {
    fetch(`${API_URL}/today`, {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + global.jwtToken }
    })
      .then(async res => {
        const text = await res.text();
        try {
          const data = JSON.parse(text);
          if (res.ok) {
            setMedications(data.medications || []);
            setAppointments(data.appointments || []);
          } else {
            Alert.alert('Erreur', data.error || 'Erreur inconnue');
          }
        } catch (e) {
          console.error('Réponse invalide :', text);
          Alert.alert('Erreur', 'Réponse du serveur invalide');
        }
      })
      .catch(err => {
        console.error('Erreur de connexion :', err);
        Alert.alert('Erreur', 'Impossible de contacter le serveur');
      });
  };

  const loadStatus = async () => {
    try {
      const saved = await AsyncStorage.getItem(todayKey);
      if (saved) {
        setTakenStatus(JSON.parse(saved));
      }
    } catch (err) {
      console.error('Erreur lecture état local', err);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadToday();
      loadStatus();
    }, [])
  );

  const handlePress = async (index) => {
    const updated = {
      ...takenStatus,
      [index]: !takenStatus[index]
    };
    setTakenStatus(updated);
    try {
      await AsyncStorage.setItem(todayKey, JSON.stringify(updated));
    } catch (err) {
      console.error('Erreur enregistrement local', err);
    }
  };

  const formatDate = () => {
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date().toLocaleDateString('fr-FR', options);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={require('../assets/esante-logo.png')} style={styles.logo} />
      <Text style={styles.title}>Aujourd’hui</Text>
      <Text style={styles.date}>{formatDate()}</Text>

      <Text style={styles.section}>Mes médicaments</Text>
      {medications.length > 0 ? medications.map((med, index) => (
        <View key={index} style={styles.item}>
          <Text style={styles.time}>{med.time}</Text>
          <Text style={styles.name}>{med.name}</Text>
          {takenStatus[index] ? (
            <TouchableOpacity
              style={[styles.button, styles.taken]}
              onPress={() => handlePress(index)}
            >
              <Text style={styles.buttonText}>Pris</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.toTake]}
              onPress={() => handlePress(index)}
            >
              <Text style={styles.buttonText}>À prendre</Text>
            </TouchableOpacity>
          )}
        </View>
      )) : (
        <Text style={styles.empty}>Aucun médicament prévu aujourd’hui.</Text>
      )}

      <Text style={styles.section}>Mes rendez-vous</Text>
      {appointments.length > 0 ? appointments.map((rdv, index) => (
        <View key={index} style={styles.item}>
          <Text style={styles.time}>{rdv.time}</Text>
          <Text style={styles.name}>{rdv.doctor}</Text>
        </View>
      )) : (
        <Text style={styles.empty}>Aucun rendez-vous prévu aujourd’hui.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: '#e6f2ff',
    alignItems: 'stretch',
    flexGrow: 1
  },
  logo: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: 10
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  date: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    color: '#444'
  },
  section: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc'
  },
  item: {
    backgroundColor: '#f4f4f4',
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  time: {
    fontWeight: 'bold',
    marginRight: 10,
    width: 50
  },
  name: {
    flex: 1
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 5
  },
  toTake: {
    backgroundColor: '#f0ad4e'
  },
  taken: {
    backgroundColor: '#5cb85c'
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  empty: {
    fontStyle: 'italic',
    textAlign: 'center',
    color: '#666',
    marginBottom: 10
  }
});
