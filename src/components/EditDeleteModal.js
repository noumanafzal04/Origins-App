import React, {useState} from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
    Image,
    Text,
    TouchableWithoutFeedback, Alert,
} from 'react-native';
import appStyle from "../styles/StyleSheet";
import {BASE_URL} from "../config";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import SuccessModal from "./modals/SuccessModal";
import NavigationService from "../navigation/NavigationService";

const EditDeleteModal = ({
                             navigation,
                             isVisible,
                             closeModal,
                             selectedModalPosition,
                             postType,
                             postId,
                             userInfo,
                             setIsDeleted
                         }) => {

    const [deleteContent] = useState('Are you sure you want to \n Delete this?');
    const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);


    const [successTitle, setSuccessTitle] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);


    const openDeleteConfirmationModal = () => {
        closeModal();
        setShowConfirmDeleteModal(true);
    }

    const handleShowModal = () => {
        setIsModalVisible(true);
        console.log(isModalVisible)
    };

    const handleCloseModal = () => {
        setIsModalVisible(false);
    };

    console.log(postType)

    const handleDelete = () => {
        setIsDeleted(false);

        const baseUrl = `${BASE_URL}`;

        // Constructing the endpoint based on postType and postId
        let endpoint = "";
        switch (postType) {
            case "post":
                endpoint = `${baseUrl}/post/delete/${postId}`;
                break;
            case "event":
                endpoint = `${baseUrl}/event/delete/${postId}`;
                break;
            case "forum":
                endpoint = `${baseUrl}/forum/delete/${postId}`;
                break;
            case "topic":
                endpoint = `${baseUrl}/topic/delete/${postId}`;
                break;
            default:
                console.error(`Unsupported postType: ${postType}`);
                return;
        }

        Alert.alert(
            'Delete',
            'Are you sure you want to delete this?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Yes',
                    onPress: () => {
                        // Make your API call here using endpoint
                        fetch(endpoint, {
                            method: 'GET',
                            headers: {
                                Authorization: `Bearer ${userInfo.token}`,
                                'Content-Type': 'application/json',
                            }
                        })
                            .then(response => {
                                if (response.status === 200) {
                                    console.log("Deleted successfully");
                                    closeModal();

                                    setTimeout(
                                        function () {
                                            setSuccessTitle('Deleted');
                                            setSuccessMessage('Deleted successfully.')
                                            // handleShowModal();
                                            setIsModalVisible(true);
                                            console.log("isModalVisible")
                                            console.log(isModalVisible)
                                            setIsDeleted(true);
                                        }, 700
                                    )

                                } else {
                                    console.error('Failed to delete:', response.statusText);
                                    // Optionally handle UI updates for failure cases
                                }
                            })
                            .catch(error => {
                                console.error('Error deleting:', error);
                                // Optionally handle UI updates for error cases
                            });
                    }
                }
            ],
            {cancelable: false}
        );

    }

    const closeDeleteConfirmationModal = () => {
        setShowConfirmDeleteModal(false); // Hide the ConfirmDeleteModal
    }

    return (
        <>
            {/* Edit and Delete Modal */}
            <Modal
                transparent={true}
                visible={isVisible}
                onRequestClose={closeModal}
                animationType="fade"
            >
                <View style={styles.centeredView}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={styles.overlay}/>
                    </TouchableWithoutFeedback>
                    <View style={[styles.modalView, {top: selectedModalPosition.y}]}>
                        {/* Edit button */}
                        <TouchableOpacity activeOpacity={1}
                                          style={styles.modalItem}
                                          onPress={() => {
                                              closeModal();
                                              if (postType === 'post') {
                                                  NavigationService.navigate('EditPost', {postId}); // Navigate to 'EditPostForum' screen with postId
                                              } else if (postType === 'forum') {
                                                  NavigationService.navigate('EditPostForum', {postId}); // Navigate to 'EditForum' screen with postId
                                              } else if (postType === 'event') {
                                                  NavigationService.navigate('EditEvent', {postId}); // Navigate to 'EditEvent' screen with postId
                                              }
                                          }}
                        >
                            <Image
                                style={{width: 25, height: 25}}
                                source={require('../assets/images/edit.png')}
                                resizeMode="cover"
                            />
                            <Text style={[appStyle.heading2, appStyle.ml15]}>Edit</Text>
                        </TouchableOpacity>
                        <View style={appStyle.bottomBorder}></View>
                        {/* Delete button */}
                        <TouchableOpacity activeOpacity={1} style={styles.modalItem}
                                          onPress={handleDelete}>
                            <Image
                                style={{width: 25, height: 25}}
                                source={require('../assets/images/delete.png')}
                                resizeMode="cover"
                            />
                            <Text style={[appStyle.heading2, appStyle.ml15]}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>


            <SuccessModal
                isVisible={isModalVisible}
                title={successTitle}
                message={successMessage}
                onClose={handleCloseModal}
            />

            <ConfirmDeleteModal
                isVisible={showConfirmDeleteModal}
                closeModal={closeDeleteConfirmationModal}
            />

        </>
    );
};

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0)', // semi-transparent overlay
    },
    modalView: {
        backgroundColor: "#fff",
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderRadius: 10,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.25,
        shadowRadius: 10.00,
        elevation: 30,
        position: "absolute",
        left: '35%',
        width: 200,
    },
    modalItem: {
        ...appStyle.dFlexJS,
        paddingVertical: 15,
    },
});


export default EditDeleteModal;
