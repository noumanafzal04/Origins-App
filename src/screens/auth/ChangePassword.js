import React, {useContext, useState} from "react";
import {
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    Touchable,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";
import {AuthContext} from "../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import {BASE_URL} from "../../config";
import axios from "axios";
import ErrorModal from "../../components/modals/ErrorModal";

const ChangePassword = ({navigation,route}) => {
    const {userInfo} = useContext(AuthContext);
    const [oldPassword, setOldPassword] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isOldPasswordVisible, setIsOldPasswordVisible] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    // const [userData, setUserData] = useState([]);
    const [errors, setErrors] = useState({});
    const {userData} = route.params;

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
        // navigation.navigate('Signin');

        // NavigationService.navigate('login');

    };

    // useFocusEffect(
    //     React.useCallback(() => {
    //         userProfile();
    //     }, [userInfo])
    // );
    //
    // const userProfile = async () => {
    //     try {
    //         const response = await fetch(BASE_URL + `/user/get`, {
    //             method: 'GET',
    //             headers: {
    //                 Authorization: `Bearer ${userInfo.token}`,
    //                 'Content-Type': 'application/json',
    //             }
    //         });
    //
    //         if (response.status === 200) {
    //             const result = await response.json();
    //             if (result && result.data) {
    //                 setUserData(result.data[0]);
    //             }
    //         }
    //     } catch (error) {
    //         console.log('Something went wrong please try again.!');
    //     }
    // };

    // const {login} = useContext(AuthContext);

    const inputStyles = Platform.OS === 'ios'
        ? [appStyle.input, errors.password && appStyle.inputError, {height: 55}]
        : [appStyle.input, errors.password && appStyle.inputError];

    const isValidUsername = (username) => {
        return true; // Replace with your validation logic
    };
    const validatePassword = () => {
        if (password.length < 8) {
            return false;
        } else {
            return true;
        }
    };
    const validateConfirmPassword = (password, confirmPassword) => {
        return password === confirmPassword;
    };

    const handleUpdatePassword = () => {
        let newErrors = {};

        if (!oldPassword.trim()) {
            newErrors.oldPassword = 'Old password is required';
        } else if (!validatePassword()) {
            newErrors.oldPassword = 'Old password must be at least 8 characters long';
        }

        if (!password.trim()) {
            newErrors.password = 'Password is required';
        } else if (!validatePassword()) {
            newErrors.password = 'Password must be at least 8 characters long';
        }

        if (!confirmPassword.trim()) {
            newErrors.confirmPassword = 'Confirm password is required';
        } else if (!validateConfirmPassword(password, confirmPassword)) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0 && validatePassword()) {

            const formData = new FormData();

            formData.append('old_password', oldPassword);
            formData.append('password', password);
            formData.append('c_password', confirmPassword);

            axios
                .post(
                    `${BASE_URL}/changePassword`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                            'Content-Type': 'multipart/form-data',
                        },
                    },
                )
                .then(async res => {
                    if (res.status === 200) {
                        let userResult = res.data;
                        // return;
                        if (userResult.success) {

                            setOldPassword('');
                            setPassword('');
                            setConfirmPassword('');

                            console.log(userResult)
                            openSuccessModal();
                            setIsLoading(false);

                        } else {
                            openErrorModal(userResult.message)
                        }


                    }
                    setIsLoading(false);

                })
                .catch(error => {
                    setIsLoading(false);
                    if (error.response && (error.response.status === 401)) {
                        setIsLoading(false);
                        console.log(error.response)
                    } else if (error.response && (error.response.status === 404 || error.response.status === 500 || error.response.status === 422)) {
                        if (error.response.data && error.response.data.errors) {
                            const responseResult = error.response.data.errors;
                            const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                            console.log("errorMessages 1 ")
                            console.log(errorMessages)
                            openErrorModal(errorMessages.join('\n'));
                        } else {
                            console.log("errorMessages 2 ")
                            console.log(errorMessages)
                            openErrorModal(error.response.data.message);
                        }
                        setIsLoading(false);
                    } else {
                        setIsLoading(false);
                        console.log("Something went wrong please try again.!")
                        openErrorModal('Something went wrong please try again.!');
                    }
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

        <KeyboardAwareScrollView
            keyboardShouldPersistTaps="handled"
            style={{flex: 1}}
            contentContainerStyle={styles.container}
            resetScrollToCoords={{x: 0, y: 0}}
            scrollEnabled={true}
            extraHeight={Platform.OS === 'ios' ? 60 : 0}
        >
            <View style={[styles.container, appStyle.appContainer, appStyle.px20]}>

                <View style={[appStyle.dFlexJB, {marginBottom: 20, marginLeft: -10}]}>
                    <View style={[appStyle.dFlexJS]}>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('ProfileSidebar', {userData})}
                        >
                            <Image
                                source={require('../../assets/images/back.png')}
                                resizeMode="cover"
                                style={styles.back}
                            />
                        </TouchableOpacity>
                        <Text style={appStyle.pageHeading3}>Change Password</Text>
                    </View>
                </View>


                <Text style={appStyle.heading3}>Want to change the password?</Text>
                <Text style={[appStyle.subHeading2, {marginBottom: 30}]}>Fill your details and change the
                    password!</Text>

                <View style={[appStyle.formGroup]}>
                    <Text style={appStyle.label}>Old Password</Text>
                    <TextInput
                        style={inputStyles}
                        placeholder="Enter old password"
                        placeholderTextColor="#898989"
                        autoCapitalize="none"
                        keyboardType="default"
                        secureTextEntry={!isOldPasswordVisible}
                        value={oldPassword}
                        onChangeText={(text) => setOldPassword(text)}
                    />
                    <TouchableOpacity
                        style={appStyle.eyeIconContainer}
                        onPress={() => setIsOldPasswordVisible(!isOldPasswordVisible)}
                    >
                        {isOldPasswordVisible ? (
                            <Image
                                source={require('../../assets/images/eye-visible.png')}
                                resizeMode="contain"
                                style={appStyle.eyeSlash}
                            />
                        ) : (
                            <Image
                                source={require('../../assets/images/Eye-slash.png')}
                                resizeMode="contain"
                                style={appStyle.eyeSlash}
                            />
                        )}
                    </TouchableOpacity>

                    {errors.oldPassword && <Text style={appStyle.errorText}>{errors.oldPassword}</Text>}
                </View>

                <View style={[appStyle.formGroup]}>
                    <Text style={appStyle.label}>New Password</Text>
                    <TextInput
                        style={inputStyles}
                        // style={[appStyle.input, errors.password && appStyle.inputError]}
                        placeholder="Enter New password"
                        placeholderTextColor="#898989"
                        autoCapitalize="none"
                        keyboardType="default"
                        secureTextEntry={!isPasswordVisible}
                        value={password}
                        onChangeText={(text) => setPassword(text)}
                    />
                    <TouchableOpacity
                        style={appStyle.eyeIconContainer}
                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    >
                        {isPasswordVisible ? (
                            <Image
                                source={require('../../assets/images/eye-visible.png')}
                                resizeMode="contain"
                                style={appStyle.eyeSlash}
                            />
                        ) : (
                            <Image
                                source={require('../../assets/images/Eye-slash.png')}
                                resizeMode="contain"
                                style={appStyle.eyeSlash}
                            />
                        )}
                    </TouchableOpacity>

                    {errors.password && <Text style={appStyle.errorText}>{errors.password}</Text>}
                </View>

                <View style={[appStyle.formGroup]}>
                    <Text style={appStyle.label}>Confirm Password</Text>
                    <TextInput
                        style={inputStyles}
                        placeholder="Confirm new password"
                        placeholderTextColor="#898989"
                        autoCapitalize="none"
                        keyboardType="default"
                        secureTextEntry={!isConfirmPasswordVisible}
                        value={confirmPassword}
                        onChangeText={(text) => setConfirmPassword(text)}
                    />
                    <TouchableOpacity
                        style={[appStyle.eyeIconContainer]}
                        onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                    >
                        {/*<Icon name={isPasswordVisible ? 'eye' : 'eye-off'} size={25} color="#888"/>*/}
                        {isConfirmPasswordVisible ? (
                            <Image
                                source={require('../../assets/images/eye-visible.png')}
                                resizeMode="contain"
                                style={[appStyle.eyeSlash]}
                            />
                        ) : (
                            <Image
                                source={require('../../assets/images/Eye-slash.png')}
                                resizeMode="contain"
                                style={appStyle.eyeSlash}
                            />
                        )}
                    </TouchableOpacity>

                    {errors.confirmPassword && <Text style={appStyle.errorText}>{errors.confirmPassword}</Text>}
                </View>

                <View style={{marginTop: 15, marginBottom: 20}}>
                    <TouchableOpacity
                        style={appStyle.btnPrimary}
                        onPress={handleUpdatePassword}
                    >
                        {/*onPress={() => navigation.navigate('Signin')}>*/}
                        <Text style={appStyle.btnTextWhite}>Submit</Text>
                    </TouchableOpacity>
                </View>

                <Modal
                    transparent={true}
                    visible={isSuccessModal}
                    animationType="slide"
                    style={styles.modal}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.title}>Update Password!</Text>
                            <Text style={styles.message}>Password Updated Successfully!</Text>
                            <TouchableOpacity
                                onPress={handleClossSuccessModal}

                                style={styles.closeButton}>
                                <Text style={styles.closeButtonText}>OK</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

            </View>
        </KeyboardAwareScrollView>


    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    image: {},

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
export default ChangePassword;