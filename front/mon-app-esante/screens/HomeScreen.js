import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';

export default function HomeScreen({ navigation }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image
        source={require('../assets/esante-logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={styles.description}>
        Mon Espace Santé en Ligne permet aux patients de gérer leur santé de façon centralisée et sécurisée. Ils peuvent suivre leurs rendez-vous, traitements et organiser leurs documents médicaux, avec un accès contrôlé pour les aidants.
      </Text>

      <View style={styles.features}>
        <Feature title="Gestion des rendez-vous" emoji="📅" />
        <Feature title="Suivi des traitements" emoji="💊" />
        <Feature title="Dossier médical numérique" emoji="🗂️" />
        <Feature title="Notifications et rappels intelligents" emoji="🔔" />
        <Feature title="Gestion des aidants" emoji="👥" />
        <Feature title="Sécurité et confidentialité" emoji="🔒" />
      </View>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.buttonText}>Connexion</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Feature({ title, emoji }) {
  return (
    <View style={styles.feature}>
      <Text style={styles.featureText}>{emoji} {title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e6f3f8',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 10
  },
  description: {
    textAlign: 'center',
  color: '#333',
  fontSize: 10, 
  marginBottom: 20,
  paddingHorizontal: 15,
  lineHeight: 16 
  },
  features: {
    width: '100%',
    marginBottom: 30
  },
  feature: {
    backgroundColor: '#2ba5dc',
    padding: 12,
    borderRadius: 5,
    marginVertical: 6
  },
  featureText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600'
  },
  button: {
    backgroundColor: '#38c172',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25
  },
  buttonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold'
  }
});
