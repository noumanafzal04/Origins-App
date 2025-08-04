import React, {useState, useEffect, useRef, useContext} from "react";
import {Image, StyleSheet, View, Animated, Alert, Text, Button, PermissionsAndroid, Platform} from 'react-native';
import appStyle from "../styles/StyleSheet";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {BASE_URL} from "../config";
import NavigationService from "../navigation/NavigationService";
import {useFocusEffect} from "@react-navigation/native";
import GetLocation from "react-native-get-location";
import axios from "axios";
import {AuthContext} from "../context/AuthContext";


const GetStarted = ({navigation}) => {
    const {userInfo} = useContext(AuthContext);
    const [showSplash1, setShowSplash1] = useState(true);
    const logoOriginPosition = useRef(new Animated.Value(-10)).current;
    const [location, setLocation] = useState(null);

    useEffect(() => {
        const fetchAndSaveLocation = async () => {
            const permissionGranted = await requestLocationPermission();
            if (permissionGranted) {
                // getLocationAndSave();
            } else {
                Alert.alert('Location permission denied', 'Location access is required.');
            }
        };

        fetchAndSaveLocation();
    }, []);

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
            return true;  // iOS handles permissions automatically
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowSplash1(false);
        }, 2000);

        return () => clearTimeout(timer);
    }, []);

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

                            const {latitude: userLatitude, longitude: userLongitude} = userProfile;
                            const permissionGranted = await requestLocationPermission();

                            // Fetch current location
                            if (permissionGranted) {
                                const currentLocation = await GetLocation.getCurrentPosition({
                                    enableHighAccuracy: true,
                                    timeout: 15000,
                                });
                                console.log('Current Location: ', currentLocation);

                                const {latitude: currentLatitude, longitude: currentLongitude} = currentLocation;

                                // Check if the current location matches the user's stored location
                                if (userLatitude === currentLatitude && userLongitude === currentLongitude) {
                                    console.log('User is already at their saved location, skipping update.');
                                    // Skip updating location
                                } else {
                                    // Call function to save the new location
                                    await getLocationAndSave(currentLatitude, currentLongitude);
                                }
                            } else {
                                Alert.alert('Location permission denied', 'Location access is required.');
                            }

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

            if (!showSplash1) {
                Animated.timing(logoOriginPosition, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: false,
                }).start(() => {
                    handleNavigation();
                });
            }
        }, [showSplash1])
    );

    const getLocationAndSave = async (latitude, longitude) => {
        try {
            // Prepare form data
            const formData = new FormData();
            formData.append('latitude', latitude);
            formData.append('longitude', longitude);

            // Send location data to the server
            await saveLocationToServer(formData);
        } catch (error) {
            console.error('Error getting location: ', error);
            // Alert.alert('Error getting location', error.message);
        }
    };

    const saveLocationToServer = async (formData) => {
        try {
            const res = await axios.post(
                `${BASE_URL}/user/location`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (res.status === 200) {
                console.log('Your Location has been updated successfully!');
                // Alert.alert('Success', 'Your Location has been updated successfully!');
            } else {
                console.log('Something went wrong. Please try again.');
                // Alert.alert('Error', 'Something went wrong. Please try again.');
            }
        } catch (error) {
            console.error('Error saving location to server:', error);
            // Alert.alert('Error', 'Failed to save location to server.');
        }
    };


    const logoOriginStyle = {
        transform: [
            {
                translateY: logoOriginPosition.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -33.5], // Half of the image height (67/2)
                }),
            },
        ],
    };


    return (
        <View style={styles.container}>

            {showSplash1 ? (
                <Image
                    source={require('../assets/images/splash1.png')}
                    resizeMode="cover"
                    style={styles.splashImage}
                />
            ) : (
                <Image
                    source={require('../assets/images/splash2.png')}
                    resizeMode="cover"
                    style={styles.splashImage}
                />
            )}

            {!showSplash1 && (
                <Animated.View style={[styles.centeredContainer, logoOriginStyle, {padding: 2}]}>
                    <Image
                        source={require('../assets/images/logo/logo.png')}
                        resizeMode="cover"
                        style={{
                            width: 222,
                            height: 67,
                        }}
                    />
                </Animated.View>
            )}
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    splashImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    centeredContainer: {
        position: "absolute",
        top: "50%",
        transform: [{translateY: -33.5}],
        alignItems: 'center',
        justifyContent: 'center',
    },

});
export default GetStarted;
