import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ScrollView, Image
} from 'react-native';
import { API_URL } from '../config';
import { CommonActions } from '@react-navigation/native';

export default function SettingsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('account');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (activeTab === 'account') fetchProfile();
  }, [activeTab]);

  const fetchProfile = async () => {
    const res = await fetch(`${API_URL}/me`, {
      headers: { Authorization: 'Bearer ' + global.jwtToken }
    });
    const data = await res.json();
    if (res.ok) {
      setFirstName(data.first_name);
      setLastName(data.last_name);
      setEmail(data.email);
      setPhone(data.phone || '');
    } else {
      Alert.alert('Erreur', data.error || 'Impossible de charger le profil');
    }
  };

  const handleUpdate = async () => {
    const res = await fetch(`${API_URL}/update-profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + global.jwtToken
      },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        email: email,
        phone: phone
      })
    });

    const data = await res.json();
    if (res.ok) {
      Alert.alert('Succès', 'Profil mis à jour');
    } else {
      Alert.alert('Erreur', data.error || 'Erreur inconnue');
    }
  };

  const handleLogout = () => {
    global.jwtToken = null;
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Login' }]
      })
    );
  };

  const handleDeleteAccount = async () => {
    const confirm = await new Promise((resolve) => {
      Alert.alert(
        'Supprimer le compte',
        'Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.',
        [
          { text: 'Annuler', onPress: () => resolve(false), style: 'cancel' },
          { text: 'Supprimer', onPress: () => resolve(true), style: 'destructive' },
        ]
      );
    });

    if (!confirm) return;

    const res = await fetch(`${API_URL}/delete-account`, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + global.jwtToken }
    });

    if (res.ok) {
      Alert.alert('Compte supprimé', 'Votre compte a été supprimé avec succès.');
      global.jwtToken = null;
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }]
        })
      );
    } else {
      const data = await res.json();
      Alert.alert('Erreur', data.error || 'Impossible de supprimer le compte.');
    }
  };

  const renderTabBar = () => (
    <View style={styles.tabBar}>
      <TouchableOpacity onPress={() => setActiveTab('account')} style={styles.tabButton}>
        <Text style={[styles.tab, activeTab === 'account' && styles.activeTab]}>Mon compte</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setActiveTab('notifications')} style={styles.tabButton}>
        <Text style={[styles.tab, activeTab === 'notifications' && styles.activeTab]}>Notifications</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setActiveTab('privacy')} style={styles.tabButton}>
        <Text style={[styles.tab, activeTab === 'privacy' && styles.activeTab]}>Confidentialité</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'account':
        return (
          <ScrollView contentContainerStyle={styles.formContainer} keyboardShouldPersistTaps="handled">
            <Image source={require('../assets/esante-logo.png')} style={styles.logo} />
            {renderTabBar()}

            <Text style={styles.label}>Prénom</Text>
            <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} />

            <Text style={styles.label}>Nom</Text>
            <TextInput style={styles.input} value={lastName} onChangeText={setLastName} />

            <Text style={styles.label}>Téléphone</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} />

            <Text style={styles.label}>Email</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" />

            <TouchableOpacity style={styles.primaryButton} onPress={handleUpdate}>
              <Text style={styles.primaryButtonText}>Modifier</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutText}>Se déconnecter</Text>
            </TouchableOpacity>
          </ScrollView>
        );

      case 'notifications':
        return (
          <View style={styles.notificationsContainer}>
            <Image source={require('../assets/esante-logo.png')} style={styles.logo} />
            {renderTabBar()}
            <Text style={styles.label}>Notifications</Text>
            <Text style={styles.paragraph}>
              Les notifications seront disponibles lors de la prochaine mise à jour.
            </Text>
          </View>
        );

      case 'privacy':
        return (
          <ScrollView contentContainerStyle={styles.formContainer}>
            <Image source={require('../assets/esante-logo.png')} style={styles.logo} />
            {renderTabBar()}
            <Text style={styles.label}>Confidentialité & Sécurité</Text>
            <Text style={styles.paragraph}>
              L'application e-Santé respecte pleinement le Règlement Général sur la Protection des Données (RGPD).
              Vos données de santé sont stockées de manière sécurisée, chiffrées, et accessibles uniquement à vous et à vos aidants autorisés.
              Nous ne partageons jamais vos informations personnelles sans votre consentement.
              Vous avez le droit de consulter, modifier et supprimer vos données à tout moment.
            </Text>

            <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
              <Text style={styles.deleteText}>❌ Supprimer mon compte</Text>
            </TouchableOpacity>
          </ScrollView>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {renderTabContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E6F3F8', paddingTop: 40 },
  logo: { width: 80, height: 80, alignSelf: 'center', marginVertical: 10 },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: '#2ba5dc',
    borderRadius: 20,
    marginVertical: 15,
    overflow: 'hidden',
  },
  tabButton: { flex: 1 },
  tab: {
    textAlign: 'center',
    paddingVertical: 10,
    color: '#fff',
    fontSize: 14,
  },
  activeTab: {
    backgroundColor: '#fff',
    color: '#2ba5dc',
    fontWeight: 'bold',
  },
  formContainer: { padding: 15, paddingBottom: 100 },
  label: { marginTop: 10, fontWeight: 'bold', color: '#2ba5dc', fontSize: 14, textAlign: 'center' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginTop: 4,
    fontSize: 14,
  },
  primaryButton: {
    marginTop: 20,
    backgroundColor: '#38c172',
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#000', fontSize: 14, fontWeight: 'bold' },
  logoutButton: {
    marginTop: 15,
    backgroundColor: '#ff4d4d',
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
  },
  logoutText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  deleteButton: {
    marginTop: 20,
    backgroundColor: '#000',
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
  },
  deleteText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  notificationsContainer: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
  },
  paragraph: {
    marginTop: 15,
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    textAlign: 'center',
  },
});
