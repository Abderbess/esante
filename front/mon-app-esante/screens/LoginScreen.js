import React, { useState } from 'react';

import { API_URL } from '../config';
console.log('API_URL =', API_URL);

import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const login = async () => {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        global.jwtToken = data.token;

        
        const meResponse = await fetch(`${API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${data.token}`
          }
        });

        const meData = await meResponse.json();

        if (meData.is_admin) {
          navigation.navigate('Admin'); 
        } else {
          navigation.navigate('Dashboard');
        }
      } else {
        Alert.alert('Erreur', data.error || 'Connexion échouée.');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Connexion impossible au serveur.');
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/esante-logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>Connexion</Text>

      <View style={styles.inputWrapper}>
        <Ionicons name="mail-outline" size={20} color="white" style={styles.icon} />
        <TextInput
          placeholder="adresse email"
          placeholderTextColor="#fff"
          style={styles.input}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputWrapper}>
        <Ionicons name="lock-closed-outline" size={20} color="white" style={styles.icon} />
        <TextInput
          placeholder="mot de passe"
          placeholderTextColor="#fff"
          secureTextEntry
          style={styles.input}
          onChangeText={setPassword}
        />
      </View>

      <Text style={styles.forgot} onPress={() => navigation.navigate('ForgotPassword')}>
        Mot de passe oublié ?
      </Text>

      <TouchableOpacity style={styles.button} onPress={login}>
        <Text style={styles.buttonText}>Connexion</Text>
      </TouchableOpacity>

      <Text style={styles.bottomText}>Vous n'avez pas de compte</Text>
      <Text style={styles.link} onPress={() => navigation.navigate('Register')}>
        S’inscrire
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#E6F3F8',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24
  },
  logo: {
    width: 180,
    height: 180,
    marginBottom: 20
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 24
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#199bd8',
    borderRadius: 6,
    marginBottom: 12,
    paddingHorizontal: 10,
    height: 40,
    width: '100%'
  },
  icon: {
    marginRight: 8
  },
  input: {
    flex: 1,
    color: '#fff'
  },
  forgot: {
    alignSelf: 'flex-start',
    color: '#000',
    marginBottom: 20
  },
  button: {
    backgroundColor: '#29b667',
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 20,
    marginBottom: 20
  },
  buttonText: {
    color: '#000',
    fontWeight: 'bold'
  },
  bottomText: {
    color: '#000',
    marginBottom: 6
  },
  link: {
    color: '#000',
    fontWeight: 'bold',
    textDecorationLine: 'underline'
  }
});
