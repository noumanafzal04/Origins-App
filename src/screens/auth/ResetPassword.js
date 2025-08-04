import React, {useContext, useEffect, useState} from "react";
import {
    ActivityIndicator,
    Image,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    Touchable,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import axios from "axios";
import {BASE_URL} from "../../config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ErrorModal from "../../components/modals/ErrorModal";
import SmallLoader from "../../components/loader/SmallLoader";
import NavigationService from "../../navigation/NavigationService";

const ResetPassword = ({navigation}) => {
    const [email, setEmail] = useState("")
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);


    const [isSuccessModal, setIsSuccessModal] = useState(false);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };


    const openSuccessModal = (message) => {
        setIsSuccessModal(true);
    };

    const handleClossSuccessModal = () => {
        setIsSuccessModal(false);
        navigation.navigate('Signin');

        // NavigationService.navigate('login');

    };

    const isEmailValid = (email) => {
        // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };


    const handleForgetPassword = () => {
        let newErrors = {};

        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!email.includes('@')) {
            if (!isEmailValid(email)) {
                newErrors.email = 'Invalid email address';
            }
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {

            setIsLoading(true);

            axios
                .post(`${BASE_URL}/forgetPassword`, {email})
                .then(async res => {

                    let userResult = res.data;

                    console.log(userResult.success);

                    if (userResult.success) {
                        console.log(userResult)
                        setEmail('');
                        openSuccessModal();
                        setIsLoading(false);

                    } else if (userResult.message === "passwords.throttled") {
                        openErrorModal("Too many password reset attempts. Please try again later.");
                    } else {
                        openErrorModal("Operation failed");
                    }

                })
                .catch(error => {
                    console.log('Error response:', error.response); // Log the error response for debugging
                    setIsLoading(false);
                    if (error.response) {
                        if (error.response.data && error.response.data.errors) {
                            setIsLoading(false);
                            const responseResult = error.response.data.errors;
                            const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                            openErrorModal(errorMessages.join('\n'));
                        } else if (error.response.data && error.response.data.message) {
                            setIsLoading(false);
                            openErrorModal(error.response.data.message);
                        } else {
                            setIsLoading(false);
                            openErrorModal('An unknown error occurred. Please try again.');
                        }
                    } else {
                        setIsLoading(false);

                        openErrorModal('An unknown error occurred. Please try again.');
                    }
                })
                .finally(() => {
                    setIsLoading(false);
                });

        } else {
            console.log('Form has errors. Please fix them.');
            return false;
        }
    };

    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }

    return (
        <View style={styles.container}>
            {isLoading && <SmallLoader/>}

            <ScrollView style={[appStyle.appContainer, appStyle.px20]}>
                <TouchableOpacity
                    activeOpacity={1}
                    // style={{ marginLeft: 1 }}
                    onPress={() => navigation.navigate('Signin')}
                >
                    <View style={[appStyle.dFlexJS]}>
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={appStyle.back}
                        />
                    </View>
                </TouchableOpacity>
                <Text style={appStyle.heading}>Forgot Password?</Text>

                <Text style={{marginBottom: 20, fontSize: 18}}>We will send you a message to set or reset your new
                    password</Text>

                <View style={appStyle.formGroup}>
                    <Text style={appStyle.label}>Email</Text>

                    <TextInput
                        style={[appStyle.input, {height: 60}]}
                        placeholder="Enter Email Address"
                        placeholderTextColor="#888"
                        autoCapitalize="none"
                        keyboardType="default"
                        value={email}
                        onChangeText={(text) => setEmail(text)}
                    />
                </View>
                {errors.email && <Text style={appStyle.errorText}>{errors.email}</Text>}


                <View style={{marginTop: 20, marginBottom: 20}}>
                    <TouchableOpacity
                        activeOpacity={1}
                        style={appStyle.btnPrimary}
                        onPress={handleForgetPassword}
                    >
                        <Text style={appStyle.btnTextWhite}>Submit</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>


            <Modal
                transparent={true}
                visible={isSuccessModal}
                animationType="slide"
                style={styles.modal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.title}>Reset Password!</Text>
                        <Text style={styles.message}>Password reset link sent to your email address, kindly check it</Text>
                        <TouchableOpacity
                            onPress={handleClossSuccessModal}

                            style={styles.closeButton}>
                            <Text style={styles.closeButtonText}>OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>)
}

const styles = StyleSheet.create({
    container: {
        flex: 1, backgroundColor: '#ffffff',
    }, image: {},

    modal: {
        margin: 0
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.70)',
    },
    modalContent: {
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

export default ResetPassword;