import React, { useEffect, useState } from 'react';
import { API_URL } from '../config';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';

export default function DashboardScreen({ navigation }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/me`, {
          method: 'GET',
          headers: {
            Authorization: 'Bearer ' + global.jwtToken,
          },
        });

        const data = await response.json();
        if (response.ok) {
          setUser(data);
        } else {
          Alert.alert('Erreur', data.error || 'Échec de la récupération du profil');
        }
      } catch (error) {
        Alert.alert('Erreur', 'Impossible de contacter le serveur.');
      }
    };

    fetchProfile();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={require('../assets/esante-logo.png')} style={styles.logo} />

      <Text style={styles.title}>Bienvenue dans votre espace santé.</Text>
      <Text style={styles.subtitle}>Gérez vos rendez-vous et traitements en toute simplicité</Text>

      <View style={styles.grid}>
        <View style={styles.gridRow}>
          <TouchableOpacity style={styles.squareBox} onPress={() => navigation.navigate("Main", { screen: "Appointment" })}>
            <Image source={require('../assets/rdv.png')} style={styles.squareImage} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.squareBox} onPress={() => navigation.navigate("Main", { screen: "Treatment" })}>
            <Image source={require('../assets/traitement.png')} style={styles.squareImage} />
          </TouchableOpacity>
        </View>

        <View style={styles.gridRow}>
          <TouchableOpacity style={styles.squareBox} onPress={() => navigation.navigate("Main", { screen: "MedicalRecord" })}>
            <Image source={require('../assets/dossier.png')} style={styles.squareImage} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.squareBox} onPress={() => navigation.navigate("Main", { screen: "CaregiverManagement" })}>
            <Image source={require('../assets/aidants.png')} style={styles.squareImage} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.menu}>
        <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate("Main", { screen: "Appointment" })}>
          <Text style={styles.menuText}>Gérer ses rendez-vous</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate("Main", { screen: "Treatment" })}>
          <Text style={styles.menuText}>Gérer ses médicaments</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate("Main", { screen: "MedicalRecord" })}>
          <Text style={styles.menuText}>Téléverser un document médical</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton} onPress={() => navigation.navigate("Main", { screen: "Today" })}>
          <Text style={styles.menuText}>Aller à Aujourd'hui</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#E6F3F8',
    alignItems: 'center',
    paddingVertical: 20,
    flexGrow: 1,
  },
  logo: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 6,
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 12,
    textAlign: 'center',
    color: '#333',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  grid: {
    width: '100%',
  },
  gridRow: {
    flexDirection: 'row',
  },
  squareBox: {
    flex: 1,
    aspectRatio: 1,
  },
  squareImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  menu: {
    width: '90%',
    marginTop: 10,
  },
  menuButton: {
    backgroundColor: '#f1d7aa',
    paddingVertical: 12,
    borderRadius: 8,
    marginVertical: 4,
    paddingHorizontal: 10,
  },
  menuText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
});
