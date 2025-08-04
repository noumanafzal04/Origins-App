import React, {useContext, useState} from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    View,
    Image,
    Text,
    TouchableWithoutFeedback,
    TextInput
} from 'react-native';
import appStyle from "../styles/StyleSheet";
import ReportPostModal from "./ReportPostModal";
import ConfirmBlockProfileModal from "./ConfirmBlockProfileModal";
import {AuthContext} from "../context/AuthContext";
import axios from "axios";
import {BASE_URL} from "../config";

const ReportOrBlockProfileModal = ({
                                       isVisible,
                                       closeModal,
                                       selectedModalPosition,
                                       postId,
                                       postType,
                                       blockUserID,
                                       setDeletedId,
                                       setDeletedPostType
                                   }) => {
    const [isReportPostModal, setIsReportPostModal] = useState(false);
    const [isBlockProfileModal, setIsBlockProfileModal] = useState(false);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const {userInfo} = useContext(AuthContext);

    const openReportPostModal = () => {
        closeModal();
        setTimeout(() => {
            setIsReportPostModal(true);
        }, 600);

    }
    const closeReportPostModal = () => {
        setIsReportPostModal(false);
    }

    const openBlockProfileModal = () => {
        closeModal();
        setTimeout(() => {
            setIsBlockProfileModal(true);
        }, 600);
    }
    const closeBlockProfileModal = () => {
        setIsBlockProfileModal(false);
    }

    const openDeleteModal = () => {
        closeModal(); // Close the report/block modal first
        setTimeout(() => {
            setIsDeleteModalVisible(true);
        }, 600);
    };

    // Close Delete Modal
    const closeDeleteModal = () => {
        setIsDeleteModalVisible(false);
    };


    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const payload = {id: postId}; // API expects the topic ID in the payload

            const response = await fetch(`${BASE_URL}/topic/delete`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userInfo.token}`,
                },
                body: JSON.stringify(payload),
            });

            if (response.status === 200) {
                setIsDeleting(false);
                console.log("Topic deleted successfully.");
                setDeletedId(postId); // Update state to refresh UI
                setDeletedPostType(postType);
                closeDeleteModal();
            } else {
                setIsDeleting(false);
                console.error("Failed to delete topic:", response.status);
            }
        } catch (error) {
            setIsDeleting(false);
            console.error("Error deleting topic:", error);
        }
    };

    return (
        <>
            <Modal
                transparent={true}
                visible={isVisible}
                onBackdropPress={closeModal}
                style={[styles.modalOpen2, {top: selectedModalPosition.y}]}
            >

                <View style={styles.centeredView}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={styles.overlay}/>
                    </TouchableWithoutFeedback>
                    {(userInfo.user.id !== blockUserID) ? (
                        <View style={[styles.modalView, {top: selectedModalPosition.y}]}>
                            <TouchableOpacity activeOpacity={1} style={styles.modalItem} onPress={openReportPostModal}>
                                <Image
                                    style={{width: 30, height: 30}}
                                    source={require('../assets/images/report.png')}
                                    resizeMode="cover"
                                />
                                <Text style={[appStyle.heading2, appStyle.ml15]}>Report Post</Text>
                            </TouchableOpacity>
                            <View style={appStyle.bottomBorder}></View>
                            <TouchableOpacity activeOpacity={1} style={styles.modalItem}
                                              onPress={openBlockProfileModal}>
                                <Image
                                    style={{width: 25, height: 25}}
                                    source={require('../assets/images/block.png')}
                                    resizeMode="cover"
                                />
                                <Text style={[appStyle.heading2, appStyle.ml15]}>Block Profile</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={[styles.modalView, {top: selectedModalPosition.y}]}>
                            <TouchableOpacity activeOpacity={1} style={styles.modalItem}
                                              onPress={openDeleteModal}
                            >
                                <Image
                                    style={{width: 25, height: 25}}
                                    source={require('../assets/images/delete.png')}
                                    resizeMode="cover"
                                />
                                <Text style={[appStyle.heading2, appStyle.ml15]}>Delete Topic</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

            </Modal>


            <Modal
                transparent={true}
                visible={isDeleteModalVisible}
                onRequestClose={closeDeleteModal}
                animationType="slide"
            >
                <View style={styles.modalContainer}>
                    <TouchableWithoutFeedback onPress={closeDeleteModal}>
                        <View style={styles.overlay}/>
                    </TouchableWithoutFeedback>
                    <View style={styles.modalContent}>
                        <Text style={styles.heading3}>Delete</Text>
                        <Text style={[appStyle.ps20, styles.deleteContent]}>Are you sure you want to delete this
                            topic?</Text>
                        <View style={[appStyle.px10, appStyle.btnGroup]}>
                            <TouchableOpacity
                                // activeOpacity={1}
                                onPress={closeDeleteModal}
                                style={[appStyle.btnPrimaryOutline, appStyle.w50, appStyle.mr5]}
                            >
                                <Text style={[appStyle.btnTextPrimary, {color: '#6EB1FF'}]}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                // activeOpacity={1}
                                disabled={isDeleting}
                                onPress={handleDelete}
                                style={[appStyle.btnPrimary, appStyle.w50, appStyle.mx0]}
                            >
                                <Text style={appStyle.btnTextWhite}>
                                    {isDeleting ? 'Deleting...' : 'Yes'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <ReportPostModal
                isVisible={isReportPostModal}
                closeModal={closeReportPostModal}
                reportPostID={postId}
                postType={postType}
                setDeletedId={setDeletedId}
                setDeletedPostType={setDeletedPostType}
            />

            <ConfirmBlockProfileModal
                isVisible={isBlockProfileModal}
                closeModal={closeBlockProfileModal}
                blockUserID={blockUserID}
                postType={postType}
                setDeletedId={setDeletedId}
                setDeletedPostType={setDeletedPostType}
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
});

export default ReportOrBlockProfileModal;
