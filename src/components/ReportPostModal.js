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
import {AuthContext} from "../context/AuthContext";
import {BASE_URL} from "../config";

const ReportPostModal = ({ isVisible, closeModal,reportPostID,postType,setDeletedId,setDeletedPostType}) => {
    const {userInfo} = useContext(AuthContext);
    const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);

    const openSuccessModal = () => {
        setIsSuccessModalVisible(true);
    };

    const closeSuccessModal = () => {
        setIsSuccessModalVisible(false);
    };

    const lineHeight = 20;
    const reportLines = 6;
    const reportTextHeight = lineHeight * reportLines;

    const handleReportPost = async (reportPostID) => {
        try {
            const userID = userInfo.user.id;

            const payload = {
                user_id: userID,
                reported_id: reportPostID,
                type: postType
            };

            const response = await fetch(`${BASE_URL}/reportData/report`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userInfo.token}`, // Pass the authorization token if required
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                closeModal();
                const result = await response.json();

                console.log(result.data)
                if (result.success) {
                    closeModal();
                    setTimeout(
                        function () {
                            openSuccessModal();
                        }, 400
                    )
                    setTimeout(
                        function () {
                            setDeletedId(result.data.reported_id);
                            setDeletedPostType(postType);
                        }, 1000
                    )
                } else {
                    console.error('Failed to block user', result.message);

                }

                // Handle success - maybe close the modal or show a success message
            } else {
                console.error('Failed to block report', response);
                // Handle failure - show error message
            }
        } catch (error) {
            console.error('Error occurred while reporting post:', error);
            // Handle error (network issues, etc.)
        }
    };

    return (
        <>
            <Modal
                transparent={true}
                visible={isVisible}
                onRequestClose={closeModal}
                style={{margin:0}}
            >
                <View style={styles.modalContainer1}>
                    <View style={styles.modalContent1}>
                        <View style={appStyle.centerView}>
                            <Image
                                style={{width: 35, height: 35}}
                                source={require('../assets/images/report.png')}
                                resizeMode="cover"
                            />
                            <Text style={[styles.heading3]}>Report</Text>
                            <Text style={{color: '#898989', fontSize: 16, fontWeight: '400',marginVertical:20}}>Are you sure you want to Report this?</Text>
                            {/*<View style={appStyle.reportTextFieldView}>*/}
                            {/*    <TextInput*/}
                            {/*        style={[appStyle.reportTextField,{height:reportTextHeight}]}*/}
                            {/*        placeholder="Text"*/}
                            {/*        placeholderTextColor="#898989"*/}
                            {/*        autoCapitalize="none"*/}
                            {/*        keyboardType="default"*/}
                            {/*        textAlignVertical='top'*/}
                            {/*        multiline*/}
                            {/*    />*/}
                            {/*</View>*/}
                            <View style={[appStyle.px10, appStyle.btnGroup]}>

                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={closeModal}
                                    style={[appStyle.btnPrimaryOutline, appStyle.w50,appStyle.mr5]}
                                >
                                    <Text style={[appStyle.btnTextPrimary, {color: '#6EB1FF'}]}>
                                        Cancel
                                    </Text>

                                </TouchableOpacity>

                                <TouchableOpacity style={[appStyle.btnPrimary, appStyle.w50,appStyle.mx0]}
                                                  onPress={() => handleReportPost(reportPostID)}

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
                        <Text style={styles.message}>Post has been Reported Successfully</Text>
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
        justifyContent:'center',
        paddingHorizontal:10,
        // height: 300,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 25,
    },
    heading3:{
        color: '#000000',
        fontSize: 16,
        fontWeight: '800',
    },
    deleteContent:{
        color: '#898989',
        fontSize: 18,
        fontWeight: '400',
        textAlign:'center',
        lineHeight:25,
    },
    modalContainer1: {
        flex: 1,
        width: '100%',
        justifyContent:'center',
        paddingHorizontal:10,
        // height: 300,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    modalContent1: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 25,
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

export default ReportPostModal;
