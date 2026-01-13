import React, { useState } from 'react';
import { API_URL } from '../config';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
  Platform
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import logo from '../assets/esante-logo.png';

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirm_password: '',
    phone: '',
    birth_date: '',
    type: '',
    acceptedTerms: false
  });

  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleChange = (name, value) => {
    setForm({ ...form, [name]: value });
  };

  const register = async () => {
    if (!form.acceptedTerms) {
      Alert.alert('Erreur', 'Vous devez accepter les conditions.');
      return;
    }
    if (form.password !== form.confirm_password) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert('Succès', data.message);
        navigation.navigate('Login');
      } else {
        Alert.alert('Erreur', data.error);
      }
    } catch (err) {
      Alert.alert('Erreur', 'Échec de la connexion au serveur');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Image source={logo} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Inscription</Text>

        <View style={styles.inputWrapper}>
          <Ionicons name="person-outline" size={20} color="white" style={styles.icon} />
          <TextInput
            placeholder="nom"
            placeholderTextColor="#fff"
            style={styles.input}
            onChangeText={v => handleChange('last_name', v)}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="person-outline" size={20} color="white" style={styles.icon} />
          <TextInput
            placeholder="prénom"
            placeholderTextColor="#fff"
            style={styles.input}
            onChangeText={v => handleChange('first_name', v)}
          />
        </View>

        <View style={styles.inputWrapper}>
          <MaterialIcons name="email" size={20} color="white" style={styles.icon} />
          <TextInput
            placeholder="adresse email"
            placeholderTextColor="#fff"
            style={styles.input}
            onChangeText={v => handleChange('email', v)}
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="lock-closed-outline" size={20} color="white" style={styles.icon} />
          <TextInput
            placeholder="mot de passe"
            placeholderTextColor="#fff"
            secureTextEntry
            style={styles.input}
            onChangeText={v => handleChange('password', v)}
            onFocus={() => setIsPasswordFocused(true)}
            onBlur={() => setIsPasswordFocused(false)}
          />
        </View>
        {isPasswordFocused && <PasswordStrengthMeter password={form.password} />}

        <View style={styles.inputWrapper}>
          <Ionicons name="lock-closed-outline" size={20} color="white" style={styles.icon} />
          <TextInput
            placeholder="confirmer"
            placeholderTextColor="#fff"
            secureTextEntry
            style={styles.input}
            onChangeText={v => handleChange('confirm_password', v)}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="call-outline" size={20} color="white" style={styles.icon} />
          <TextInput
            placeholder="téléphone"
            placeholderTextColor="#fff"
            style={styles.input}
            onChangeText={v => handleChange('phone', v)}
            keyboardType="phone-pad"
          />
        </View>

        <TouchableOpacity
          style={styles.inputWrapper}
          onPress={() => setShowDatePicker(true)}
        >
          <Ionicons name="calendar-outline" size={20} color="white" style={styles.icon} />
          <Text style={{ color: '#fff' }}>
            {form.birth_date || 'date de naissance (YYYY-MM-DD)'}
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={form.birth_date ? new Date(form.birth_date) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                const dateString = selectedDate.toISOString().split('T')[0];
                handleChange('birth_date', dateString);
              }
            }}
          />
        )}

        <TouchableOpacity
          style={styles.inputWrapper}
          onPress={() => setRoleModalVisible(true)}
        >
          <FontAwesome5 name="user-tag" size={20} color="white" style={styles.icon} />
          <Text style={{ color: '#fff' }}>
            {form.type ? (form.type === 'patient' ? 'patient' : 'aidant (caregiver)') : 'rôle'}
          </Text>
        </TouchableOpacity>

        <Modal
          transparent
          animationType="slide"
          visible={roleModalVisible}
          onRequestClose={() => setRoleModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            onPress={() => setRoleModalVisible(false)}
          >
            <View style={styles.modalContent}>
              <Pressable
                style={styles.modalItem}
                onPress={() => {
                  handleChange('type', 'patient');
                  setRoleModalVisible(false);
                }}
              >
                <Text>Patient</Text>
              </Pressable>
              <Pressable
                style={styles.modalItem}
                onPress={() => {
                  handleChange('type', 'caregiver');
                  setRoleModalVisible(false);
                }}
              >
                <Text>Aidant (Caregiver)</Text>
              </Pressable>
            </View>
          </TouchableOpacity>
        </Modal>

        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={() => handleChange('acceptedTerms', !form.acceptedTerms)}
        >
          <View style={[styles.checkbox, form.acceptedTerms && styles.checkboxChecked]} />
          <Text style={styles.checkboxText}>
            J’accepte les{' '}
            <Text
              style={{ textDecorationLine: 'underline', color: '#007bff' }}
              onPress={() => setTermsModalVisible(true)}
            >
              conditions générales d’utilisation
            </Text>
          </Text>
        </TouchableOpacity>

        <Modal
          visible={termsModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setTermsModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ScrollView>
                <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10 }}>
                  Conditions Générales d’Utilisation
                </Text>
                <Text style={{ fontSize: 12, marginBottom: 20 }}>
                  En créant un compte sur l’application e‑Santé, vous acceptez les présentes conditions générales d’utilisation et vous engagez à en respecter les termes.
  
                  {"\n\n"}1. Finalité de l’application{"\n"}
                  L’application e‑Santé a pour objectif de proposer une solution numérique complète permettant aux patients de :
                  {"\n"}- suivre leurs traitements médicaux,
                  {"\n"}- gérer leurs rendez-vous de santé,
                  {"\n"}- stocker leurs documents médicaux (ordonnances, bilans, comptes rendus, etc.),
                  {"\n"}- partager ces informations avec des aidants choisis, selon des permissions personnalisées.

                {"\n\n"}2. Confidentialité, sécurité et respect du RGPD{"\n"}
                Toutes les données de santé saisies dans e‑Santé sont strictement confidentielles et protégées conformément au Règlement Général sur la Protection des Données (RGPD) :
                  {"\n"}- Les données personnelles ne sont jamais partagées sans consentement explicite.
                  {"\n"}- Elles sont hébergées de manière sécurisée dans une base de données chiffrée.
                  {"\n"}- Les mots de passe sont protégés via un algorithme de hachage robuste (Bcrypt).
                  {"\n"}- Chaque connexion est sécurisée à l’aide d’un jeton d’authentification (JWT).
                  {"\n"}- Les accès aux données sont limités selon le rôle : patient, aidant ou administrateur.
                  {"\n"}- Les administrateurs n’ont jamais accès aux documents médicaux, leur rôle étant limité à la gestion technique.

                  {"\n\n"}3. Partage d’informations avec les aidants{"\n"}
                  Les utilisateurs peuvent établir une relation avec un ou plusieurs aidants, en définissant pour chacun un niveau d’autorisation :
                  {"\n"}- Lecture seule : l’aidant peut uniquement consulter les informations.
                  {"\n"}- Lecture / écriture : l’aidant peut modifier, ajouter ou supprimer les données médicales.
                  {"\n"}Le patient conserve le contrôle total sur ces autorisations et peut les modifier à tout moment.

                  {"\n\n"}4. Utilisation responsable{"\n"}
                  En utilisant e‑Santé, vous vous engagez à :
                  {"\n"}- fournir des informations exactes et à jour,
                  {"\n"}- respecter les autres utilisateurs de la plateforme,
                  {"\n"}- utiliser l’application uniquement dans un cadre personnel et médical.
                  {"\n"}Toute utilisation abusive ou contraire à l’éthique pourra entraîner la suspension du compte.

                  {"\n\n"}🛡️ Conformité RGPD et sécurité de vos données : notre priorité.{"\n"}
                  L’équipe e‑Santé met tout en œuvre pour garantir la confidentialité, la sécurité et le respect de vos droits numériques.
                </Text>

                <TouchableOpacity
                  style={[styles.button, { marginTop: 10 }]}
                  onPress={() => setTermsModalVisible(false)}
                >
                  <Text style={styles.buttonText}>Fermer</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        <TouchableOpacity style={styles.button} onPress={register}>
          <Text style={styles.buttonText}>S’inscrire</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, justifyContent: 'center', paddingVertical: 40 },
  container: { backgroundColor: '#E6F3F8', padding: 20 },
  logo: { width: 100, height: 100, alignSelf: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#40a9e0',
    borderRadius: 6,
    marginBottom: 10,
    paddingHorizontal: 10,
    height: 40
  },
  icon: { marginRight: 8 },
  input: { flex: 1, color: '#fff' },
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#000',
    marginRight: 10,
    backgroundColor: '#fff'
  },
  checkboxChecked: { backgroundColor: '#31c169' },
  checkboxText: { flex: 1, fontSize: 12 },
  button: {
    backgroundColor: '#31c169',
    padding: 12,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10
  },
  buttonText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)'
  },
  modalContent: {
    backgroundColor: '#fff',
    margin: 30,
    borderRadius: 10,
    padding: 20,
    maxHeight: '80%'
  },
  modalItem: { paddingVertical: 10 }
});
