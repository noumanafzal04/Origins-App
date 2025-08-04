import React, {createContext, useEffect, useState} from 'react';
import axios from "axios";
import {BASE_URL} from "../config";
import NavigationService from "../navigation/NavigationService";
import ErrorModal from "../components/modals/ErrorModal"
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Alert, PermissionsAndroid, Platform} from "react-native";
import HomeIndex from "../screens/home/HomeIndex";
import GetLocation from "react-native-get-location";
import {useFocusEffect} from "@react-navigation/native";

export const AuthContext = createContext();
export const AuthProvider = ({children}) => {
    const [userInfo, setUserInfo] = useState({});
    const [updatedUserInfo, setUpdatedUserInfo] = useState({});
    const [loading, setLoading] = useState(false);

    const [currentUserId, setCurrentUserId] = useState(null);
    const [previousUserId, setPreviousUserId] = useState(null);
    const [userProfile, setUserProfile] = useState([]);

    useEffect(() => {
        userProfileData();

        async function fetchUserDetails() {
            // Clear AsyncStorage first
            // await AsyncStorage.removeItem('userInfo');
            // await AsyncStorage.removeItem('userProfile');

            try {
                const userResult = await AsyncStorage.getItem('userInfo');
                const updatedUserInfoResult = await AsyncStorage.getItem('updatedUserInfo');
                const userProfileResult = await AsyncStorage.getItem('userProfile');

                console.log("updatedUserInfoResult")
                console.log(updatedUserInfoResult)

                const userInfoParsed = await JSON.parse(userResult);
                const userProfileParsed = JSON.parse(userProfileResult);
                const updatedUserInfoParsed = JSON.parse(updatedUserInfoResult);

                if (userInfoParsed && userInfoParsed.data && userInfoParsed.data.token) {
                    setUserInfo(userInfoParsed.data);
                }

                if (updatedUserInfoParsed) {
                    setUpdatedUserInfo(updatedUserInfoParsed);
                }

                if (userProfileParsed) {
                    setUserProfile(userProfileParsed);
                }

            } catch (error) {
                console.log(error);
            }
        }

        fetchUserDetails();

        const intervalId = setInterval(async () => {
            const permissionGranted = await requestLocationPermission();
            const userResult = await AsyncStorage.getItem('userInfo');
            const userInfoParsed = await JSON.parse(userResult);
            if (permissionGranted) {
                await getLocationAndSave(userInfoParsed.data.token);  // Ensure userInfo is populated correctly
            } else {
                Alert.alert('Location permission denied', 'Location access is required.');
            }
        }, 3600000);  // Every 1 minute (60000 ms)

        // Cleanup: clear interval when component unmounts
        return () => clearInterval(intervalId);

    }, []);


    const userProfileData = async () => {
        try {
            const response = await fetch(BASE_URL + `/user/get`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    const profile = result.data[0];
                    setUserProfile(profile);

                    console.log("profile Nommmmmm")
                    console.log(profile)
                    await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
                }
            }
        } catch (error) {
            console.log('Something went wrong please try again.!');
        }
    };

    const requestLocationPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                    {
                        title: 'Location Permission Required',
                        message: 'Origins needs your location to help you connect with people with matching origin and residence',
                        buttonPositive: 'OK',
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        } else {
            return true; // For iOS, assume permission is automatically granted
        }
    };

    const getLocationAndSave = async (token) => {
        try {
            // Get the user's current location
            const currentLocation = await GetLocation.getCurrentPosition({
                enableHighAccuracy: true,
                timeout: 15000,
            });
            console.log('Location: ', currentLocation);
            const latitude = currentLocation.latitude;
            const longitude = currentLocation.longitude;
            const formData = new FormData();
            formData.append('latitude', latitude);
            formData.append('longitude', longitude);
            await saveLocationToServer(formData, token);
        } catch (error) {
            const {code, message} = error;
            console.warn('Error getting location: ', code, message);
            // Alert.alert('Error getting location', message);
        }
    };

    const register = (name, email, password, c_password, setIsLoading, openErrorModal) => {
        setIsLoading(true);
        axios
            .post(`${BASE_URL}/register`, {name, email, password, c_password})
            .then(async res => {
                let userResult = res.data;
                console.log(userResult);

                // Check if the registration is successful
                if (userResult && userResult.data && userResult.data.token) {
                    await AsyncStorage.setItem('userInfo', JSON.stringify(userResult));
                    setUserInfo(userResult.data);

                    NavigationService.navigate('OnboardSplash');

                    // if (userResult.data.user.active === "1") {
                    //    await userProfileData();
                    //     NavigationService.navigate('HomeIndex');
                    // } else {
                    //     NavigationService.navigate('OnboardSplash');
                    // }
                } else {
                    // Handle case where registration response does not have the expected structure
                    setIsLoading(false);
                    if (userResult && userResult.data && userResult.data.email && userResult.data.email.includes('The email has already been taken.')) {
                        openErrorModal('The email has already been taken.');
                    } else {
                        setIsLoading(false);
                        openErrorModal('Registration failed. Please try again.');

                    }
                }
            })
            .catch(error => {
                console.log('Error response:', error.response); // Log the error response for debugging
                setIsLoading(false);

                if (error.response) {
                    if (error.response.data && error.response.data.errors) {
                        const responseResult = error.response.data.errors;

                        // Check if the error message indicates that the email is already taken
                        if (responseResult.email && responseResult.email.includes('The email has already been taken.')) {
                            openErrorModal('The email has already been taken.');
                        } else {
                            const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                            openErrorModal(errorMessages.join('\n'));
                        }
                    } else if (error.response.data && error.response.data.message) {
                        openErrorModal(error.response.data.message);
                    } else {
                        openErrorModal('An unknown error occurred. Please try again.');
                    }
                } else {
                    openErrorModal('An unknown error occurred. Please try again.');
                }
            })
            .finally(() => {
                setIsLoading(false);
                // You can reset loading state here if you have one
            });
    };

    const updateUserInfo = async (profile_picture, profile_img_extension, residence, origins, name, userName, setIsLoading, openErrorModal) => {
        setIsLoading(true)
        const formData = new FormData();
        formData.append('profile_picture', {
            uri: profile_picture,
            type: `image/${profile_img_extension}`,
            name: `photo.${profile_img_extension}`,
        });
        formData.append('profile_picture', profile_picture);
        formData.append('residence', JSON.stringify(residence));
        formData.append('origins', JSON.stringify(origins));
        formData.append('name', name);
        formData.append('user_name', userName);
        axios
            .post(
                `${BASE_URL}/user/store`,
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
                    const userData = userResult.data[0];

                    await AsyncStorage.setItem('updatedUserInfo', JSON.stringify(userData));

                    setUpdatedUserInfo(userData);

                    setTimeout(
                        function () {
                            console.log("Registered");
                            console.log(updatedUserInfo);
                            // setIsLoading(false);
                            NavigationService.navigate('HomeIndex');
                            setIsLoading(false);
                        }, 2000
                    )
                }
            })
            .catch(error => {
                setIsLoading(false);

                if (error.response && (error.response.status === 401)) {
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
                } else {
                    setIsLoading(false);
                    openErrorModal('Something went wrong please try again.!');
                }
            });
    };

    function generateRandomNumber(length) {
        let result = '';
        const characters = '0123456789';
        const charactersLength = characters.length;
        for (let i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    }

    const editUserInfo = async (profile_picture, profile_img_extension, residence, origins, name, userName, setIsLoading, openErrorModal) => {
        setIsLoading(true)

        const randomNumber = generateRandomNumber(8);

        const formData = new FormData();

        if (profile_picture && profile_img_extension) {
            formData.append('profile_picture', {
                uri: profile_picture,
                type: `image/${profile_img_extension}`,
                name: `photo_${userInfo.user.id}_${randomNumber}.${profile_img_extension}`,
            });
        }

        // if (profile_picture !== null && profile_img_extension !== null){
        //     formData.append('profile_picture', {
        //         uri: profile_picture,
        //         type: `image/${profile_img_extension}`,
        //         name: `photo_${userInfo.user.id}.${profile_img_extension}`,
        //     });
        //     formData.append('profile_picture', profile_picture);
        //
        // }

        formData.append('residence', JSON.stringify(residence));
        formData.append('origins', JSON.stringify(origins));
        formData.append('name', name);
        formData.append('user_name', userName);

        axios
            .post(
                `${BASE_URL}/user/edit`,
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
                    const userData = userResult.data[0];

                    await AsyncStorage.setItem('updatedUserInfo', JSON.stringify(userData));
                    setUpdatedUserInfo(userData);
                    // setIsLoading(false);

                    // setTimeout(() => {
                    //     NavigationService.navigate('Profile', {topic, userData,userInfo,comment});
                    // }, 500);

                    setTimeout(
                        function () {
                            console.log("User Updated Successfully");
                            NavigationService.navigate('Profile', {userData});
                            setIsLoading(false);
                        }, 2000
                    )
                }
            })
            .catch(error => {
                setIsLoading(false);

                if (error.response && (error.response.status === 401)) {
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
                } else {
                    setIsLoading(false);
                    NavigationService.navigate('Profile', {userData});
                    openErrorModal('Something went wrong please try again.!');
                }
            });
    };


    const login = (email, password, setIsLoading, openErrorModal) => {
        setIsLoading(true);
        axios
            .post(`${BASE_URL}/login`, {email, password})
            .then(async res => {
                let userResult = res.data;
                if (userResult.data && userResult.data.token) {
                    // console.log("userResult.data.token");
                    // console.log(userResult.data);
                    await AsyncStorage.setItem('userInfo', JSON.stringify(userResult));
                    setUserInfo(userResult.data);
                    // await AsyncStorage.removeItem('userProfile');
                    await userProfileData();
                    const permissionGranted = await requestLocationPermission();
                    if (permissionGranted) {
                        await getLocationAndSave(userResult.data.token);  // Fetch and save the location if permission is granted
                    } else {
                        Alert.alert('Location permission denied', 'Location access is required.');
                    }

                    setTimeout(async function () {
                        if ((userResult.data.user.origins && userResult.data.user.origins.length === 0) ||
                            (userResult.data.user.residence && userResult.data.user.residence.length === 0)) {
                            NavigationService.navigate('RegisterAccount');
                        } else {
                            const userData = userResult.data.user;
                            await AsyncStorage.removeItem('updatedUserInfo');
                            await AsyncStorage.setItem('updatedUserInfo', JSON.stringify(userData));
                            setUpdatedUserInfo(userData);
                            await userProfileData();
                            NavigationService.navigate('HomeIndex');
                        }
                    }, 2000);

                    setIsLoading(false)
                } else {
                    openErrorModal(userResult.message || 'Login failed. Please try again.');
                    console.log("Login failed: No token found in the response.");
                    setIsLoading(false)
                }
            })
            .catch(error => {
                console.log('Error response:', error.response); // Log the error response for debugging
                setIsLoading(false)
                if (error.response) {
                    if (error.response.data && error.response.data.errors) {
                        const responseResult = error.response.data.errors;
                        const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                        openErrorModal(errorMessages.join('\n'));
                    } else if (error.response.data && error.response.data.message) {
                        openErrorModal(error.response.data.message);
                    } else {
                        openErrorModal('An unknown error occurred. Please try again.');
                    }
                } else {
                    openErrorModal('An unknown error occurred. Please try again.');
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const saveLocationToServer = async (formData, token) => {
        try {
            const res = await axios.post(
                `${BASE_URL}/user/location`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (res.status === 200) {
                console.log('Your Location has been updated successfully!');
            } else {
                console.log('Something went wrong. Please try again.');
            }
        } catch (error) {
            console.error('Error saving location to server:', error);
        }
    };

    const updateUserId = (newUserId) => {
        setPreviousUserId(currentUserId);  // Update the previous user ID to the current one
        setCurrentUserId(newUserId);       // Set the current user ID to the new one
    };


    const logout = async () => {
        try {
            console.log("Logging out...");

            // Clear AsyncStorage first
            await AsyncStorage.removeItem('userInfo');
            await AsyncStorage.removeItem('userProfile');
            await AsyncStorage.removeItem('updatedUserInfo');

            // Force state update
            setUserInfo(null);
            setUserProfile(null);
            setUpdatedUserInfo(null);

            // Manually check if state updated
            setTimeout(async () => {
                const storedUser = await AsyncStorage.getItem('userInfo');
                console.log("Updated userInfo after logout (from storage):", storedUser); // Should be null

                if (!storedUser) {
                    console.log("Logout successful, navigating to Signin...");
                    NavigationService.navigate('Signin'); // Navigate only when sure
                }
            }, 300); // Small delay to let state update

        } catch (error) {
            console.error('Failed to logout:', error);
        }
    };


    return (
        <AuthContext.Provider
            value={{
                register,
                login,
                logout,
                userInfo,
                updatedUserInfo,
                updateUserInfo,
                editUserInfo,
                currentUserId,
                previousUserId,
                updateUserId,
                userProfile
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
