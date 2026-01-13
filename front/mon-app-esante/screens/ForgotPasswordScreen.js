import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');

  const reset = async () => {
    try {
      const response = await fetch(`${API_URL}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert('Succès', data.message);
        navigation.navigate('ResetPassword');
      } else {
        Alert.alert('Erreur', data.error || 'Une erreur est survenue.');
      }
    } catch (err) {
      Alert.alert('Erreur', 'Échec de l’envoi. Vérifiez la connexion.');
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/esante-logo.png')} style={styles.logo} resizeMode="contain" />
      <Text style={styles.title}>Mot de passe oublié</Text>
      <Text style={styles.subtitle}>
        Entrez votre adresse e-mail ci-dessous pour recevoir un lien de réinitialisation de mot de passe.
      </Text>

      <View style={styles.inputWrapper}>
        <Ionicons name="mail-outline" size={20} color="white" style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="adresse email"
          placeholderTextColor="#fff"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={reset}>
        <Text style={styles.buttonText}>Envoyer</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E6F3F8',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  logo: {
    width: 150, // taille agrandie pour correspondre à Figma
    height: 150,
    marginBottom: 20
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 14,
    color: '#333'
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2da5e4',
    borderRadius: 5,
    paddingHorizontal: 10,
    width: '100%',
    height: 40,
    marginBottom: 20
  },
  icon: {
    marginRight: 8
  },
  input: {
    flex: 1,
    color: '#fff'
  },
  button: {
    backgroundColor: '#2aa16c',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 20
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});
