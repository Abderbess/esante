import React, { useEffect, useState } from 'react';
import { API_URL } from '../config';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  Modal,
  Pressable,
  Platform
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';

export default function MedicalRecordScreen() {
  const [allergies, setAllergies] = useState('');
  const [pastConditions, setPastConditions] = useState('');
  const [bloodGroup, setBloodGroup] = useState('A+');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [documents, setDocuments] = useState([]);
  const [recordId, setRecordId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileType, setFileType] = useState('');
  const [uploadDate, setUploadDate] = useState('');
  const [showBloodModal, setShowBloodModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState(new Date());

  const navigation = useNavigation();

  const fetchRecord = async () => {
    const res = await fetch(`${API_URL}/medical-record`, {
      headers: { Authorization: 'Bearer ' + global.jwtToken }
    });
    const data = await res.json();
    if (data && data.id_record) {
      setRecordId(data.id_record);
      setAllergies(data.allergies || '');
      setPastConditions(data.past_conditions || '');
      setBloodGroup(data.blood_group || 'A+');
      setMedicalHistory(data.medical_history || '');
      fetchDocuments(data.id_record);
    }
  };

  const fetchDocuments = async (recId) => {
    const res = await fetch(`${API_URL}/medical-documents/${recId}`, {
      headers: { Authorization: 'Bearer ' + global.jwtToken }
    });
    const data = await res.json();
    setDocuments(data);
  };

  const saveRecord = async () => {
    const res = await fetch(`${API_URL}/medical-record`, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + global.jwtToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        medical_history: medicalHistory,
        allergies,
        past_conditions: pastConditions,
        blood_group: bloodGroup
      })
    });
    const data = await res.json();
    if (data.message) Alert.alert('Succès', data.message);
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
    if (result.assets && result.assets.length > 0) {
      setSelectedFile(result.assets[0]);
    }
  };

  const uploadDocument = async () => {
    if (!selectedFile || !fileType || !uploadDate || !recordId) return;

    const formData = new FormData();
    formData.append('record_id', recordId);
    formData.append('upload_date', uploadDate);
    formData.append('file', {
      uri: selectedFile.uri,
      name: selectedFile.name,
      type: selectedFile.mimeType || 'application/octet-stream'
    });

    const res = await fetch(`${API_URL}/medical-documents`, {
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
      setSelectedFile(null);
      setFileType('');
      setUploadDate('');
      fetchDocuments(recordId);
    }
  };

  const deleteDocument = async (id) => {
    const res = await fetch(`${API_URL}/medical-documents/${id}`, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + global.jwtToken }
    });
    const data = await res.json();
    if (data.success) fetchDocuments(recordId);
  };

  const onChangeDate = (event, selectedDate) => {
    if (selectedDate) {
      const pad = (n) => (n < 10 ? '0' + n : n);
      const year = selectedDate.getFullYear();
      const month = pad(selectedDate.getMonth() + 1);
      const day = pad(selectedDate.getDate());
      const formattedDate = `${year}-${month}-${day}`;
      setUploadDate(formattedDate);
    }
    setShowDatePicker(false);
  };

  useEffect(() => {
    fetchRecord();
  }, []);

  return (
    <>
      <Modal visible={showBloodModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choisissez un groupe sanguin</Text>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((grp) => (
              <Pressable
                key={grp}
                style={styles.bloodItem}
                onPress={() => {
                  setBloodGroup(grp);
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
        <Image source={require('../assets/esante-logo.png')} style={styles.logo} />
        <Text style={styles.title}>Mon dossier médical</Text>

        <Text style={styles.section}>Mes informations médicales</Text>
        <TextInput style={styles.input} placeholder="Antécédents médicaux" value={medicalHistory} onChangeText={setMedicalHistory} />
        <TextInput style={styles.input} placeholder="Allergies" value={allergies} onChangeText={setAllergies} />
        <TextInput style={styles.input} placeholder="Maladies passées" value={pastConditions} onChangeText={setPastConditions} />

        <TouchableOpacity style={styles.dropdownFake} onPress={() => setShowBloodModal(true)}>
          <Text>{`[ ${bloodGroup} ▼ ]`}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveButton} onPress={saveRecord}>
          <Text style={styles.saveText}>Enregistrer</Text>
        </TouchableOpacity>

        <Text style={styles.section}>Ajouter un document</Text>
        <View style={styles.filePickerContainer}>
          <TouchableOpacity style={styles.filePickerButton} onPress={pickDocument}>
            <Text style={styles.filePickerText}>Choisir un fichier</Text>
          </TouchableOpacity>
          <Text style={styles.noFileText}>
            {selectedFile ? selectedFile.name : 'Aucun fichier choisi'}
          </Text>
        </View>

        <TextInput style={styles.input} placeholder="Type de document" value={fileType} onChangeText={setFileType} />

        <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
          <Text style={{ color: uploadDate ? '#000' : '#aaa' }}>
            {uploadDate || 'Date du document (YYYY-MM-DD)'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveButton} onPress={uploadDocument}>
          <Text style={styles.saveText}>Enregistrer</Text>
        </TouchableOpacity>

        <Text style={styles.section}>Documents enregistrés</Text>
        {documents.map((doc) => (
          <View key={doc.id} style={styles.docRow}>
            <Text style={styles.docText}>{doc.file_name}</Text>
            <Text style={styles.docDate}>{doc.upload_date?.split(' ')[0]}</Text>
            <Text style={styles.docType}>{doc.file_type}</Text>
            <TouchableOpacity onPress={() => deleteDocument(doc.id)}>
              <Text style={styles.delete}>🗑️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                const url = `${API_URL}/uploads/${encodeURIComponent(doc.file_name)}`;
                navigation.navigate('DocumentViewer', { url });
              }}
            >
              <Text style={styles.download}>📄</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {showDatePicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChangeDate}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 40, backgroundColor: '#E6F3F8', paddingBottom: 40 },
  logo: { width: 80, height: 80, resizeMode: 'contain', alignSelf: 'center', marginBottom: 10 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  section: { fontWeight: 'bold', fontSize: 16, marginTop: 20, marginBottom: 5 },
  input: { backgroundColor: '#eee', padding: 10, borderRadius: 6, marginBottom: 10 },
  dropdownFake: { backgroundColor: '#eee', padding: 10, borderRadius: 6, marginBottom: 10 },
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
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 10, width: '80%' },
  modalTitle: { fontWeight: 'bold', fontSize: 18, marginBottom: 15, textAlign: 'center' },
  bloodItem: { paddingVertical: 10, borderBottomColor: '#ddd', borderBottomWidth: 1 },
  bloodText: { fontSize: 16, textAlign: 'center' },
  closeBtn: { textAlign: 'center', marginTop: 15, color: '#007bff', fontWeight: 'bold' }
});
