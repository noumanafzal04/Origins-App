import React, {useState} from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    View,
    Image,
    Text,
    TouchableWithoutFeedback,
    TextInput, Alert
} from 'react-native';
import appStyle from "../styles/StyleSheet";
import {handleDeclineRequest} from "../screens/connections/services/DeclineRequest";
import axios from "axios";
import {BASE_URL} from "../config";

const ConfirmUnfriendUserModal = ({isVisible, closeModal, userId, userInfo, setUnFriend}) => {

    const [blockContent] = useState('Are you sure you want to unfriend \n this user?');

    const handleUnfriend = async () => {

        closeModal();

        console.log(userId);

        try {
            const response = await axios.post(
                `${BASE_URL}/connection/unfriendConnection/${userId}`,
                {}, // Assuming no data needs to be sent in the body
                {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'application/json', // Adjust if sending different data type
                    },
                }
            );

            console.log(response.data);

            if (response.status === 200) {
                console.log("Unfriend Successfully...");
                setTimeout(() => {
                    setUnFriend(true);
                }, 1000);

                setTimeout(() => {
                    setUnFriend(false);
                }, 1200);
            }
        } catch (error) {
            console.error(error);

            if (error.response) {
                if (error.response.status === 401) {
                    // Handle unauthorized error
                    console.log("Unauthorized. Please log in again.");
                } else if (error.response.status === 404 || error.response.status === 500 || error.response.status === 422) {
                    const responseResult = error.response.data.errors;
                    if (responseResult) {
                        const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                        console.log("Error Messages: ", errorMessages);
                        // openErrorModal(errorMessages.join('\n'));
                    } else {
                        console.log("Error: ", error.response.data.message);
                        // openErrorModal(error.response.data.message);
                    }
                } else {
                    console.log("An unexpected error occurred. Please try again.");
                    // openErrorModal('Something went wrong please try again.');
                }
            } else {
                console.log("Network error or server not reachable.");
                // openErrorModal('Network error or server not reachable.');
            }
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
                            <Text style={[styles.heading3]}>Unfriend User</Text>
                            <Text style={[appStyle.ps20, styles.deleteContent]}>{blockContent}</Text>
                            <View style={[appStyle.px10, appStyle.btnGroup]}>
                                <TouchableOpacity
                                    onPress={closeModal}
                                    style={[appStyle.btnPrimaryOutline, appStyle.w50, appStyle.mr5]}
                                >
                                    <Text style={[appStyle.btnTextPrimary, {color: '#6EB1FF'}]}>
                                        Cancel
                                    </Text>

                                </TouchableOpacity>

                                <TouchableOpacity

                                    onPress={handleUnfriend}

                                    style={[appStyle.btnPrimary, appStyle.w50, appStyle.mx0]}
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
    }

});

export default ConfirmUnfriendUserModal;
