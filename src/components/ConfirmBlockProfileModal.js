import React, {useContext, useState} from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
    Text,
} from 'react-native';
import appStyle from "../styles/StyleSheet";
import {AuthContext} from "../context/AuthContext";
import {BASE_URL} from "../config";

const ConfirmBlockProfileModal = ({isVisible, closeModal, blockUserID,postType='', setDeletedId, setDeletedPostType}) => {
    const {userInfo} = useContext(AuthContext);
    const [blockContent] = useState('Are you sure you want to block \n this user?');
    const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);

    const openSuccessModal = () => {
        setIsSuccessModalVisible(true);
    };

    const closeSuccessModal = () => {
        setIsSuccessModalVisible(false);
    };

    const handleBlockUser = async (blockedUserID) => {
        try {

            const userID = userInfo.user.id;

            // Create the request payload
            const payload = {
                user_id: userID,
                blocked_user_id: blockedUserID
            };

            // Make an API call to block the user (using fetch or axios)
            const response = await fetch(`${BASE_URL}/blockUser/block`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userInfo.token}`, // Pass the authorization token if required
                },
                body: JSON.stringify(payload),
            });

            // Check if the response is successful
            if (response.ok) {
                closeModal();
                const result = await response.json();
                console.log('User blocked successfully:', result);


                if (result.success) {
                    closeModal();
                    setTimeout(
                        function () {
                            openSuccessModal();
                        }, 400
                    )
                    setTimeout(
                        function () {
                            setDeletedId(result.data.blocked_user_id);
                            setDeletedPostType("user");
                        }, 1500
                    )
                } else {
                    console.error('Failed to block user', result.message);

                }
                // Handle success - maybe close the modal or show a success message
            } else {
                console.log('Failed to block user', response);
                // Handle failure - show error message
            }
        } catch (error) {
            console.log('Error occurred while blocking user:', error);
            // Handle error (network issues, etc.)
        }
    };


    return (
        <>
            <Modal
                transparent={true}
                visible={isVisible}
                onRequestClose={closeModal}
                style={{margin: 0}}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={appStyle.centerView}>
                            <Text style={[styles.heading3]}>Block Profile</Text>
                            <Text style={[appStyle.ps20, styles.deleteContent]}>{blockContent}</Text>
                            <View style={[appStyle.px10, appStyle.btnGroup]}>
                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={closeModal}
                                    style={[appStyle.btnPrimaryOutline, appStyle.w50, appStyle.mr5]}
                                >
                                    <Text style={[appStyle.btnTextPrimary, {color: '#6EB1FF'}]}>
                                        Cancel
                                    </Text>

                                </TouchableOpacity>

                                <TouchableOpacity style={[appStyle.btnPrimary, appStyle.w50, appStyle.mx0]}
                                                  onPress={() => handleBlockUser(blockUserID)}

                                >
                                    <Text style={[appStyle.btnTextWhite]}>
                                        Yes
                                    </Text>

                                </TouchableOpacity>
                            </View>

                        </View>
                    </View>
                </View>
            </Modal>

            <Modal
                transparent={true}
                visible={isSuccessModalVisible}
                // animationType="slide"
                style={styles.modal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent2}>
                        <Text style={styles.title}>Success!</Text>
                        <Text style={styles.message}>User has been Blocked Successfully</Text>
                        <TouchableOpacity
                            onPress={closeSuccessModal}
                            style={styles.closeButton}>
                            <Text style={styles.closeButtonText}>OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({

    modalContainer: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        paddingHorizontal: 10,
        // height: 300,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 25,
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

    modal: {
        margin: 0
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.70)',
    },
    modalContent2: {
        backgroundColor: 'white',
        paddingVertical: 20,
        paddingHorizontal: 10,
        borderRadius: 15,
        alignItems: 'center',
        width: '90%',
    },
    closeButton: {
        marginTop: 10,
        backgroundColor: '#6EB1FF',
        borderRadius: 5,
        paddingVertical: 12,
        paddingHorizontal: 20,
        width: '90%',
    },
    title: {
        fontSize: 20,
        color: '#000000',
        marginBottom: 10,
        textAlign: 'center',
        lineHeight: 22,
        fontWeight: '700',
    },
    message: {
        fontSize: 16,
        color: '#00000090',
        marginBottom: 10,
        textAlign: 'center',
        lineHeight: 22,
    },
    closeButtonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
    },

});

export default ConfirmBlockProfileModal;
