import React, {useContext, useState} from "react";
import {
    ActivityIndicator,
    Alert,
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
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {CheckBox} from 'react-native-elements';
import {AuthContext} from "../../context/AuthContext";
import ErrorModal from "../../components/modals/ErrorModal";
import Loader from "../../components/loader/Loader";
import SmallLoader from "../../components/loader/SmallLoader";
import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";

const Signup = ({navigation}) => {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const {register} = useContext(AuthContext);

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

    const isEmailValid = (email) => {
        // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const handleSignUp = () => {
        let newErrors = {};

        if (!name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!email.includes('@')) {
            if (!isEmailValid(email)) {
                newErrors.email = 'Invalid email address';
            }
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
            register(name, email, password, confirmPassword, setIsLoading, openErrorModal);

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
            <KeyboardAwareScrollView
                keyboardShouldPersistTaps="handled"
                style={{flex: 1}}
                contentContainerStyle={styles.container}
                resetScrollToCoords={{x: 0, y: 0}}
                scrollEnabled={true}
                extraHeight={Platform.OS === 'ios' ? 60 : 0}
            >
                <ScrollView style={[appStyle.appContainer, appStyle.px20]} keyboardShouldPersistTaps="handled">
                    <TouchableOpacity
                        // style={{ marginLeft: 1 }}
                        activeOpacity={1}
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
                    <Text style={appStyle.heading}>Register Account</Text>
                    {/*<Text style={appStyle.subHeading}>Fill your details or continue with social media</Text>*/}

                    <View style={appStyle.formGroup}>
                        <Text style={appStyle.label}>Full Name</Text>
                        {/*<Text style={appStyle.label}>Email</Text>*/}
                        <TextInput
                            style={[appStyle.input, errors.email && appStyle.inputError, {height: 60}]}
                            placeholder="Enter your name"
                            placeholderTextColor="#888"
                            autoCapitalize="none"
                            keyboardType="default"
                            value={name}
                            onChangeText={(text) => setName(text)}
                        />
                        {errors.name && <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.name}</Text>}
                    </View>

                    <View style={appStyle.formGroup}>
                        <Text style={appStyle.label}>Email</Text>
                        {/*<Text style={appStyle.label}>Email</Text>*/}
                        <TextInput
                            style={[appStyle.input, errors.email && appStyle.inputError, {height: 60}]}
                            placeholder="Enter email address"
                            placeholderTextColor="#898989"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            value={email}
                            onChangeText={(text) => setEmail(text)}
                        />
                        {errors.email && <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.email}</Text>}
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

                        {errors.password && <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.password}</Text>}
                    </View>

                    <View style={[appStyle.formGroup]}>
                        <Text style={appStyle.label}>Confirm Password</Text>
                        <TextInput
                            style={inputStyles}
                            // style={[appStyle.input, errors.password && appStyle.inputError]}
                            placeholder="Enter confirm password"
                            placeholderTextColor="#898989"
                            autoCapitalize="none"
                            keyboardType="default"
                            secureTextEntry={!isConfirmPasswordVisible}
                            value={confirmPassword}
                            onChangeText={(text) => setConfirmPassword(text)}
                        />

                        <TouchableOpacity
                            activeOpacity={1}
                            style={appStyle.eyeIconContainer}
                            onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                        >
                            {/*<Icon name={isPasswordVisible ? 'eye' : 'eye-off'} size={25} color="#888"/>*/}
                            {isConfirmPasswordVisible ? (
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

                        {errors.confirmPassword &&
                            <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.confirmPassword}</Text>}

                    </View>

                    <View style={{marginTop: 20, marginBottom: 20}}>
                        <TouchableOpacity
                            activeOpacity={1}
                            style={appStyle.btnPrimary}
                            onPress={handleSignUp}
                            // onPress={() => navigation.navigate('OnboardSplash')}
                        >
                            <Text style={appStyle.btnTextWhite}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>

                    {/* <View style={appStyle.dividerContainer}>
                        <View style={appStyle.dividerLine}/>
                        <Text style={appStyle.orText}>Or continue with</Text>
                    </View>

                    <View style={appStyle.centerView}>
                        <View style={appStyle.socialIconsContainer}>
                            <TouchableOpacity activeOpacity={1} style={appStyle.socialIcon}>
                                <Image source={require('../../assets/images/google.png')} style={appStyle.socialIconImage}/>
                            </TouchableOpacity>
                            <TouchableOpacity activeOpacity={1} style={appStyle.socialIcon}>
                                <Image source={require('../../assets/images/Facebook-logo.png')}
                                       style={appStyle.socialIconImage}/>
                            </TouchableOpacity>
                            <TouchableOpacity activeOpacity={1} onPress={() => navigation.navigate('Communities')} style={appStyle.socialIcon}>
                                <Image source={require('../../assets/images/bi_apple.png')} style={appStyle.socialIconImage}/>
                            </TouchableOpacity>
                        </View>
                    </View> */}


                    <View style={{marginTop: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                        <Text style={appStyle.newUser}>Already have an Account? </Text>
                        <TouchableOpacity
                            activeOpacity={1}
                            style={{marginLeft: 1}}
                            onPress={() => navigation.navigate('Signin')}
                        >
                            <Text style={[appStyle.createUser]}>Login</Text>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </KeyboardAwareScrollView>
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
export default Signup;
