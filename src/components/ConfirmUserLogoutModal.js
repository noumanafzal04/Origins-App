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
    TextInput
} from 'react-native';
import appStyle from "../styles/StyleSheet";

const ConfirmUserLogoutModal = ({ isVisible, closeModal }) => {

    const [deleteContent] = useState('Are you sure you want \n to Log Out?');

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
                            <Text style={[styles.heading3]}>Log Out</Text>
                            <Text style={[appStyle.ps20, styles.deleteContent]}>{deleteContent}</Text>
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
    }

});

export default ConfirmUserLogoutModal;
