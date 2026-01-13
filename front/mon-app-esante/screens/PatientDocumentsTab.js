import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet, Alert, TouchableOpacity,
  Modal, Pressable, Platform
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { API_URL } from '../config';
import { useNavigation } from '@react-navigation/native';

export default function PatientDocumentsTab({ route }) {
  const { patientId } = route.params;
  const navigation = useNavigation();

  const [accessLevel, setAccessLevel] = useState('Read');
  const [documents, setDocuments] = useState([]);

  const [medicalRecord, setMedicalRecord] = useState({
    medical_history: '',
    allergies: '',
    past_conditions: '',
    blood_group: 'A+'
  });

  const [file, setFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [uploadDate, setUploadDate] = useState('');
  const [tempDate, setTempDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showBloodModal, setShowBloodModal] = useState(false);

  useEffect(() => {
    fetchAccessLevel();
    fetchMedicalRecord();
    fetchDocuments();
  }, []);

  const fetchAccessLevel = async () => {
    try {
      const res = await fetch(`${API_URL}/access-level/${patientId}`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setAccessLevel(data.access_level);
    } catch {
      Alert.alert('Erreur', 'Échec récupération accès');
    }
  };

  const fetchMedicalRecord = async () => {
    try {
      const res = await fetch(`${API_URL}/medical-record/patient/${patientId}`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok && data) setMedicalRecord(data);
    } catch {
      Alert.alert('Erreur', 'Échec chargement dossier médical');
    }
  };

  const saveMedicalRecord = async () => {
    try {
      const res = await fetch(`${API_URL}/medical-record/patient/${patientId}`, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + global.jwtToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(medicalRecord)
      });
      const data = await res.json();
      if (res.ok) Alert.alert('Succès', data.message || 'Dossier mis à jour');
      else Alert.alert('Erreur', data.error || 'Échec mise à jour');
    } catch {
      Alert.alert('Erreur', 'Erreur réseau lors de l\'enregistrement');
    }
  };

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`${API_URL}/medical-documents/patient/${patientId}`, {
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (res.ok) setDocuments(data);
    } catch {
      Alert.alert('Erreur', "Échec récupération documents");
    }
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
    if (result.assets && result.assets.length > 0) {
      setFile(result.assets[0]);
    }
  };

  const uploadDocument = async () => {
    if (!file || !fileType || !uploadDate) {
      Alert.alert("Erreur", "Tous les champs sont requis");
      return;
    }

    const formData = new FormData();
    formData.append('upload_date', uploadDate);
    formData.append('file_type', fileType);
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/octet-stream'
    });

    try {
      const res = await fetch(`${API_URL}/medical-documents/patient/${patientId}`, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + global.jwtToken,
          'Content-Type': 'multipart/form-data'
        },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        Alert.alert('Succès', 'Document ajouté');
        setFile(null);
        setFileType('');
        setUploadDate('');
        fetchDocuments();
      }
    } catch {
      Alert.alert('Erreur', 'Échec de l\'envoi');
    }
  };

  const deleteDocument = async (id) => {
    try {
      const res = await fetch(`${API_URL}/medical-documents/${id}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + global.jwtToken }
      });
      const data = await res.json();
      if (data.success) fetchDocuments();
    } catch {
      Alert.alert('Erreur', 'Échec suppression');
    }
  };

  const onChangeDate = (event, selectedDate) => {
    if (selectedDate) {
      const y = selectedDate.getFullYear();
      const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const d = String(selectedDate.getDate()).padStart(2, '0');
      setUploadDate(`${y}-${m}-${d}`);
    }
    setShowDatePicker(false);
  };

  return (
    <>
      {/* Groupe sanguin modal */}
      <Modal visible={showBloodModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choisissez un groupe sanguin</Text>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((grp) => (
              <Pressable
                key={grp}
                style={styles.bloodItem}
                onPress={() => {
                  setMedicalRecord({ ...medicalRecord, blood_group: grp });
                  setShowBloodModal(false);
                }}
              >
                <Text style={styles.bloodText}>{grp}</Text>
              </Pressable>
            ))}
            <TouchableOpacity onPress={() => setShowBloodModal(false)}>
              <Text style={styles.closeBtn}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Dossier médical du patient</Text>

        <Text style={styles.section}>Informations médicales</Text>
        <TextInput style={styles.input} placeholder="Antécédents médicaux"
          value={medicalRecord.medical_history}
          onChangeText={t => setMedicalRecord({ ...medicalRecord, medical_history: t })} />
        <TextInput style={styles.input} placeholder="Allergies"
          value={medicalRecord.allergies}
          onChangeText={t => setMedicalRecord({ ...medicalRecord, allergies: t })} />
        <TextInput style={styles.input} placeholder="Conditions passées"
          value={medicalRecord.past_conditions}
          onChangeText={t => setMedicalRecord({ ...medicalRecord, past_conditions: t })} />
        <TouchableOpacity style={styles.dropdownFake} onPress={() => setShowBloodModal(true)}>
          <Text>{`[ ${medicalRecord.blood_group} ▼ ]`}</Text>
        </TouchableOpacity>

        {accessLevel === 'Write' && (
          <TouchableOpacity style={styles.saveButton} onPress={saveMedicalRecord}>
            <Text style={styles.saveText}>Enregistrer le dossier</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.section}>Documents médicaux</Text>

        {accessLevel === 'Write' && (
          <>
            <View style={styles.filePickerContainer}>
              <TouchableOpacity style={styles.filePickerButton} onPress={pickDocument}>
                <Text style={styles.filePickerText}>Choisir un fichier</Text>
              </TouchableOpacity>
              <Text style={styles.noFileText}>{file ? file.name : 'Aucun fichier choisi'}</Text>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Type de document"
              value={fileType}
              onChangeText={setFileType}
            />

            <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
              <Text style={{ color: uploadDate ? '#000' : '#aaa' }}>
                {uploadDate || 'Date du document (YYYY-MM-DD)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveButton} onPress={uploadDocument}>
              <Text style={styles.saveText}>Uploader</Text>
            </TouchableOpacity>
          </>
        )}

        {documents.length === 0 ? (
          <Text style={styles.empty}>Aucun document disponible</Text>
        ) : (
          documents.map((doc) => (
            <View key={doc.id} style={styles.docRow}>
              <Text style={styles.docText}>{doc.file_name}</Text>
              <Text style={styles.docDate}>{doc.upload_date?.split(' ')[0]}</Text>
              <Text style={styles.docType}>{doc.file_type}</Text>
              {accessLevel === 'Write' && (
                <TouchableOpacity onPress={() => deleteDocument(doc.id)}>
                  <Text style={styles.delete}>🗑️</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => {
                  const url = `${API_URL}/uploads/${encodeURIComponent(doc.file_name)}`;
                  navigation.navigate('DocumentViewer', { url });
                }}
              >
                <Text style={styles.download}>📄</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        {showDatePicker && (
          <DateTimePicker
            value={tempDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onChangeDate}
          />
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#E6F3F8', paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  section: { fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 10 },
  input: { backgroundColor: '#fff', padding: 10, borderRadius: 6, marginBottom: 10 },
  dropdownFake: { backgroundColor: '#fff', padding: 10, borderRadius: 6, marginBottom: 10 },
  saveButton: { backgroundColor: '#29b667', padding: 12, borderRadius: 8, alignItems: 'center', marginVertical: 10 },
  saveText: { color: '#fff', fontWeight: 'bold' },
  filePickerContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  filePickerButton: { backgroundColor: '#444', padding: 10, borderRadius: 6 },
  filePickerText: { color: '#fff' },
  noFileText: { marginLeft: 10, color: '#555', fontStyle: 'italic' },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8
  },
  docText: { flex: 2, fontWeight: 'bold' },
  docDate: { flex: 1, textAlign: 'center' },
  docType: { flex: 1, textAlign: 'center' },
  delete: { color: 'red', fontSize: 18, marginLeft: 5 },
  download: { color: '#007bff', fontSize: 18, marginLeft: 5 },
  empty: { fontStyle: 'italic', textAlign: 'center', marginTop: 20, color: '#777' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 10, width: '80%' },
  modalTitle: { fontWeight: 'bold', fontSize: 18, marginBottom: 15, textAlign: 'center' },
  bloodItem: { paddingVertical: 10, borderBottomColor: '#ddd', borderBottomWidth: 1 },
  bloodText: { fontSize: 16, textAlign: 'center' },
  closeBtn: { textAlign: 'center', marginTop: 15, color: '#007bff', fontWeight: 'bold' }
});
