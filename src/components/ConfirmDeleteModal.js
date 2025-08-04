import React, { useState } from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
    Text,
    TouchableWithoutFeedback,
} from 'react-native';
import appStyle from "../styles/StyleSheet";

const ConfirmDeleteModal = ({ isVisible, closeModal, postId }) => {
    const [deleteContent] = useState('Are you sure you want to \n Delete this?');

    const handleDelete = () => {
        console.log("Deleting post with ID:", postId);
        // Handle the delete action here, using postId if needed
        closeModal();
    };

    return (
        <Modal
            transparent={true}
            visible={isVisible}
            onRequestClose={closeModal}
            animationType="slide"
        >
            <View style={styles.modalContainer}>
                <TouchableWithoutFeedback onPress={closeModal}>
                    <View style={styles.overlay} />
                </TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                    <Text style={styles.heading3}>Delete</Text>
                    <Text style={[appStyle.ps20, styles.deleteContent]}>{deleteContent}</Text>
                    <View style={[appStyle.px10, appStyle.btnGroup]}>
                        <TouchableOpacity
                            activeOpacity={1}
                            onPress={closeModal}
                            style={[appStyle.btnPrimaryOutline, appStyle.w50, appStyle.mr5]}
                        >
                            <Text style={[appStyle.btnTextPrimary, { color: '#6EB1FF' }]}>
                                Cancel
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={1}
                            onPress={handleDelete}
                            style={[appStyle.btnPrimary, appStyle.w50, appStyle.mx0]}
                        >
                            <Text style={appStyle.btnTextWhite}>
                                Yes
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // semi-transparent overlay
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 25,
        alignItems: 'center',
    },
    heading3: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '800',
    },
    deleteContent: {
        color: '#898989',
        fontSize: 18,
        fontWeight: '400',
        textAlign: 'center',
        lineHeight: 25,
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
});

export default ConfirmDeleteModal;
