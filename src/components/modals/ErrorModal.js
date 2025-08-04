import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Modal from 'react-native-modal';

const ErrorModal = ({ isVisible, message, onClose }) => {
    return (
        <Modal isVisible={isVisible} style={styles.modal} animationIn={"slideInUp"} >
            <View style={styles.modalContent}>
                <Text style={styles.errorText}>{message}</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modal: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        margin: 0

    },
    modalContent: {
        backgroundColor: 'white',
        paddingVertical: 40,
        paddingHorizontal: 15,
        borderRadius: 10,
        alignItems: 'center',
        width: '90%'
    },
    closeButton: {
        marginTop: 25,
        backgroundColor: '#3498db', // Example color
        borderRadius: 5,
        paddingVertical: 12,
        paddingHorizontal: 35
    },
    errorText:{
      fontSize: 16,
        color: '#000000',
        marginBottom: 10,
        textAlign: 'center',
        lineHeight: 22
    },
    closeButtonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
    },
});

export default ErrorModal;