import React from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
    Image,
    Text,
    TouchableWithoutFeedback,
} from 'react-native';

const DeleteAccountModal = ({ isVisible, closeModal, onDeleteAccount }) => {
    return (
        <>
            <Modal
                transparent={true}
                visible={isVisible}
                onBackdropPress={closeModal}
                style={styles.modalOpen}
            >
                <View style={styles.centeredView}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={styles.overlay}/>
                    </TouchableWithoutFeedback>
                    <View style={styles.modalView}>
                        <View style={{alignItems:'center'}}>
                            <View style={styles.borderView}></View>
                        </View>
                        <View style={styles.headerContainer}>
                            <Image
                                style={styles.warningIcon}
                                source={require('../assets/images/warning.png')}
                                resizeMode="cover"
                            />
                            <Text style={styles.headerText}>Delete Account</Text>
                        </View>

                        <Text style={styles.warningText}>
                            Are you sure you want to delete your account? This action cannot be undone.
                        </Text>

                        <View style={styles.buttonsContainer}>
                            <TouchableOpacity 
                                activeOpacity={0.7} 
                                style={styles.cancelButton} 
                                onPress={closeModal}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                activeOpacity={0.7} 
                                style={styles.deleteButton} 
                                onPress={onDeleteAccount}
                            >
                                <Text style={styles.deleteButtonText}>Yes</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    modalOpen: {},
    centeredView: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalView: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderTopRightRadius: 20,
        borderTopLeftRadius: 20,
    },
    borderView: {
        marginVertical: 10,
        backgroundColor: '#D5D5D5',
        borderRadius: 5,
        paddingHorizontal: 30,
        paddingVertical: 4,
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    headerText: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000000',
        marginLeft: 10,
    },
    warningIcon: {
        width: 24,
        height: 24,
        tintColor: '#FF3B30',
    },
    warningText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 22,
    },
    buttonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: '#E9F4FF',
        paddingVertical: 16,
        borderRadius: 10,
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#6EB1FF',
    },
    cancelButtonText: {
        color: '#1B4080',
        fontSize: 17,
        fontWeight: '600',
        textAlign: 'center',
    },
    deleteButton: {
        flex: 1,
        backgroundColor: '#FFE9E9',
        paddingVertical: 16,
        borderRadius: 10,
        marginLeft: 8,
        borderWidth: 1,
        borderColor: '#FF3B30',
    },
    deleteButtonText: {
        color: '#FF3B30',
        fontSize: 17,
        fontWeight: '600',
        textAlign: 'center',
    },
});

export default DeleteAccountModal;