import React, {useContext, useEffect, useState} from "react";
import {
    ActivityIndicator, Alert, Animated, Button,
    Image,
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
import {AuthContext} from "../../context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NavigationService from "../../navigation/NavigationService";
import ErrorModal from "../../components/modals/ErrorModal";
import Loader from "../../components/loader/Loader";
import SmallLoader from "../../components/loader/SmallLoader";
import {BASE_URL} from "../../config";
import {useFocusEffect} from "@react-navigation/native";

const Signin = ({navigation}) => {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [loggedUser, setLoggedUser] = useState([]);
    const {login} = useContext(AuthContext);

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const inputStyles = Platform.OS === 'ios'
        ? [appStyle.input, errors.password && appStyle.inputError, {height: 60}]
        : [appStyle.input, errors.password && appStyle.inputError];

    const isValidUsername = (username) => {
        return true; // Replace with your validation logic
    };




    useFocusEffect(
        React.useCallback(() => {
            const handleNavigation = async () => {
                try {
                    const userResult = await AsyncStorage.getItem('userInfo');
                    const userInfoParsed = userResult ? JSON.parse(userResult) : null;

                    if (userInfoParsed && userInfoParsed.data && userInfoParsed.data.token) {
                        const response = await fetch(`${BASE_URL}/user/getUserProfile/${userInfoParsed.data.user.id}`, {
                            method: 'GET',
                            headers: {
                                Authorization: `Bearer ${userInfoParsed.data.token}`,
                                'Content-Type': 'application/json',
                            }
                        });

                        if (response.status === 200) {
                            const result = await response.json();
                            const userProfile = result.data[0];
                            const origins = userProfile.origins;
                            const residence = userProfile.residence;

                            if ((origins && origins.length === 0) || (residence && residence.length === 0)) {
                                console.log("Redirecting to RegisterAccount");
                                NavigationService.navigate('RegisterAccount');
                            } else {
                                console.log("Redirecting to HomeIndex");
                                NavigationService.navigate('HomeIndex');
                            }
                        } else {
                            console.log("Redirecting to Signin");
                            NavigationService.navigate('Signin');
                        }
                    } else {
                        console.log("No token found. Redirecting to Signin");
                        navigation.navigate('Signin');
                    }
                } catch (error) {
                    console.log("Error fetching user profile. Redirecting to Signin", error);
                    NavigationService.navigate('Signin');
                }
            };

            handleNavigation();

        }, [])
    );

    const validatePassword = () => {
        if (password.length < 8) {
            return false;
        } else {
            return true;
        }
    };
    const isEmailValid = (email) => {
        // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const handleSignIn = () => {
        let newErrors = {};

        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!email.includes('@')) {
            if (!isEmailValid(email)) {
                newErrors.email = 'Invalid email address';
            }
        }

        if (!password.trim()) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            login(email, password, setIsLoading, openErrorModal);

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
            <ScrollView style={[appStyle.appContainer, appStyle.px20]} keyboardShouldPersistTaps="handled">
                <View style={[appStyle.centerView, {marginTop: 10}]}>
                    <Image
                        source={require('../../assets/images/logo1.png')}
                        resizeMode="cover"
                        style={appStyle.logo1}
                    />
                </View>




                <Text style={appStyle.heading}>Welcome Back!</Text>
                {/*<Text style={appStyle.subHeading}>Fill your details or continue with social media</Text>*/}

                <View style={appStyle.formGroup}>
                    <Text style={appStyle.label}>Email</Text>
                    {/*<Text style={appStyle.label}>Email</Text>*/}
                    <TextInput
                        style={[appStyle.input, errors.email && appStyle.inputError, {height: 60}]}
                        placeholder="Enter Email Address"
                        placeholderTextColor="#898989"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={(text) => setEmail(text)}
                    />
                    {errors.email && <Text style={appStyle.errorText}>{errors.email}</Text>}
                </View>

                <View style={[appStyle.formGroup]}>
                    <Text style={appStyle.label}>Password</Text>
                    <TextInput
                        style={inputStyles}
                        // style={[appStyle.input, errors.password && appStyle.inputError]}
                        placeholder="Enter password"
                        placeholderTextColor="#898989"
                        autoCapitalize="none"
                        keyboardType="default"
                        secureTextEntry={!isPasswordVisible}
                        value={password}
                        onChangeText={(text) => setPassword(text)}
                    />
                    <TouchableOpacity
                        activeOpacity={1}
                        style={appStyle.eyeIconContainer}
                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    >
                        {/*<Icon name={isPasswordVisible ? 'eye' : 'eye-off'} size={25} color="#888"/>*/}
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

                <View style={appStyle.rememberBox}>
                    <View style={appStyle.rememberMe}>
                        {/*<TouchableOpacity*/}
                        {/*    // onPress={() => navigation.navigate('ResetPassword')}*/}
                        {/*>*/}
                        {/*    <Text style={[appStyle.rememberMe]}>Remember Me</Text>*/}
                        {/*</TouchableOpacity>*/}
                    </View>

                    <View style={appStyle.resetPassword}>
                        <TouchableOpacity
                            activeOpacity={1}
                            onPress={() => navigation.navigate('ResetPassword')}
                        >
                            <Text style={[appStyle.forgetPassword]}>Forget Password?</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{marginTop: 20, marginBottom: 20}}>
                    <TouchableOpacity
                        activeOpacity={1}
                        style={appStyle.btnPrimary}
                        onPress={handleSignIn}
                        // onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Text style={appStyle.btnTextWhite}>Login</Text>
                    </TouchableOpacity>
                </View>

                {/* <View style={appStyle.dividerContainer}>
                    <View style={appStyle.dividerLine}/>
                    <Text style={appStyle.orText}>Or continue with</Text>
                </View>


                <View style={appStyle.centerView}>
                    <View style={appStyle.socialIconsContainer}>
                        <TouchableOpacity activeOpacity={1} style={appStyle.socialIcon}>
                            <Image resizeMode="contain" source={require('../../assets/images/google.png')}
                                   style={appStyle.socialIconImage}/>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={1} style={appStyle.socialIcon}>
                            <Image resizeMode="contain" source={require('../../assets/images/Facebook-logo.png')}
                                   style={appStyle.socialIconImage}/>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={1} onPress={() => navigation.navigate('Communities')}
                                          style={appStyle.socialIcon}>
                            <Image resizeMode="contain" source={require('../../assets/images/bi_apple.png')}
                                // style={appStyle.socialIconImage}
                                   style={{width: 28, height: 28, marginTop: -4}}
                            />
                        </TouchableOpacity>
                    </View>
                </View> */}


                <View style={{marginTop: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={appStyle.newUser}>New User? </Text>
                    <TouchableOpacity
                        style={{marginLeft: 1}}
                        onPress={() => navigation.navigate('Signup')}
                    >
                        <Text style={[appStyle.createUser]}>Create Account</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    image: {},


});
export default Signin;
