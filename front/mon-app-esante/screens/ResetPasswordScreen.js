import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, Image } from 'react-native';
import { API_URL } from '../config';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';

export default function ResetPasswordScreen({ navigation }) {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const handleSubmit = async () => {
    if (!token || !password || !confirmation) {
      Alert.alert('Erreur', 'Tous les champs sont requis.');
      return;
    }

    if (password !== confirmation) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: password }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Succès', 'Mot de passe réinitialisé avec succès.');
        navigation.navigate('Login');
      } else {
        Alert.alert('Erreur', data.error || 'Une erreur est survenue.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erreur', 'Impossible de contacter le serveur.');
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/esante-logo.png')} style={styles.logo} resizeMode="contain" />
      <Text style={styles.title}>Réinitialiser son mot de passe</Text>

      <TextInput
        placeholder="token reçu par e-mail"
        placeholderTextColor="#fff"
        value={token}
        onChangeText={setToken}
        style={styles.input}
      />

      <TextInput
        placeholder="nouveau mot de passe"
        placeholderTextColor="#fff"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        onFocus={() => setIsPasswordFocused(true)}
        onBlur={() => setIsPasswordFocused(false)}
      />
      {isPasswordFocused && <PasswordStrengthMeter password={password} />}

      <TextInput
        placeholder="confirmation"
        placeholderTextColor="#fff"
        secureTextEntry
        value={confirmation}
        onChangeText={setConfirmation}
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Enregistrer</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E6F3F8', alignItems: 'center', justifyContent: 'center', padding: 20 },
  logo: { width: 150, height: 150, marginBottom: 20 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: {
    backgroundColor: '#2da5e4',
    color: 'white',
    padding: 12,
    width: '100%',
    borderRadius: 5,
    marginBottom: 10
  },
  button: {
    backgroundColor: '#2aa16c',
    padding: 12,
    borderRadius: 20,
    marginTop: 10,
    width: '60%',
    alignItems: 'center'
  },
  buttonText: { color: 'white', fontWeight: 'bold' }
});
