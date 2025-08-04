import React, {useState, useEffect, useRef, useContext} from "react";
import {Image, StyleSheet, View, Text, Platform, TouchableOpacity, Alert, PermissionsAndroid} from 'react-native';
import appStyle from "../../styles/StyleSheet";
import Swiper from 'react-native-swiper';

import GetLocation from "react-native-get-location";
import axios from "axios";
import {AuthContext} from "../../context/AuthContext";
import {BASE_URL} from "../../config";


const OnboardSplash = ({navigation}) => {
    const {userInfo} = useContext(AuthContext);

    const [currentPageIndex, setCurrentPageIndex] = useState(0);

    const swiperRef = useRef(null);


    const slides = [
        {
            id: 1,
            text1: 'Dive into a World of \nConnections with Origin!',
            text2: 'Discover the essence of meaningful connections.\n Your gateway to a vibrant social experience\n awaits.',
            image: require('../../assets/images/splash-img1.png')
        },
        {
            id: 2,
            text1: 'Forums that Inspire, Events\n that Excite',
            text2: 'Discover inspiring conversations and thrilling\n events. Join us at origin where excitement\n meets inspiration.',
            image: require('../../assets/images/splash-img2.png')
        },
    ];

    useEffect(() => {
        const fetchAndSaveLocation = async () => {
            const permissionGranted = await requestLocationPermission();
            if (permissionGranted) {
                await getLocationAndSave();  // Fetch and save the location if permission is granted
            } else {
                Alert.alert('Location permission denied', 'Location access is required.');
            }
        };

        fetchAndSaveLocation();
    }, []); // This runs only once when the component is mounted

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

    const getLocationAndSave = async () => {
        try {
            // Get the user's current location
            const currentLocation = await GetLocation.getCurrentPosition({
                enableHighAccuracy: true,
                timeout: 15000,
            });
            console.log('Location: ', currentLocation);

            // Extract latitude and longitude
            const latitude = currentLocation.latitude;
            const longitude = currentLocation.longitude;

            // Prepare form data
            const formData = new FormData();
            formData.append('latitude', latitude);
            formData.append('longitude', longitude);

            // Send location data to the server
            await saveLocationToServer(formData);
        } catch (error) {
            const {code, message} = error;
            console.warn('Error getting location: ', code, message);
            // Alert.alert('Error getting location', message);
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


    useEffect(() => {
        setTimeout(() => {
            if (swiperRef.current) {
                swiperRef.current.scrollBy(1);
            }
        }, 5000);

    }, []);

    const handlePageChange = async (index) => {
        await setCurrentPageIndex(index);
    };

    const handleNextScreen = () => {
        if (currentPageIndex === 0) {
            swiperRef.current.scrollBy(1);
        } else if (currentPageIndex === 1) {
            navigation.navigate('RegisterAccount');
        }
    }

    const handleBackBtn = (e) => {
        if (currentPageIndex === 1) {
            // setCurrentPageIndex((oldCurrentPageIndex) => oldCurrentPageIndex - 1)
            swiperRef.current.scrollBy(-1)
        } else if (currentPageIndex === 0) {
            navigation.navigate('Signup')
        }
    }

    return (
        <View style={[styles.container, {position: "relative"}]}>
            <TouchableOpacity onPress={handleBackBtn} style={[appStyle.marginTopIosForBackBtn, {
                position: "absolute",
                top: 10,
                left: 10,
                zIndex: 1000
            }]}>
                <Image resizeMode="contain" style={{width: 35, height: 45}}
                       source={require("../../assets/images/left-arrow-white.png")}/>
            </TouchableOpacity>

            <Swiper
                loop={false}
                showsPagination={false}
                onIndexChanged={handlePageChange}
                ref={swiperRef}
            >
                {slides.map((slide) => (
                    <View key={slide.id} style={styles.slide}>
                        <View style={styles.imageContainer}>
                            <Image source={slide.image} style={styles.splashImage}/>
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={styles.text1}>{slide.text1}</Text>
                            <Text style={styles.text2}>{slide.text2}</Text>


                            <View style={styles.progressBarContainer}>
                                {currentPageIndex === 0 ? (
                                    <>
                                        <View style={styles.progressBar1}></View>
                                        <View style={styles.progressBar2}></View>
                                    </>
                                ) : (
                                    <>
                                        <View style={styles.progressBar2}></View>
                                        <View style={styles.progressBar1}></View>
                                    </>
                                )}
                            </View>
                        </View>
                    </View>
                ))}
            </Swiper>
            <View style={{marginBottom: 0, justifyContent: 'center', alignItems: 'center'}}>
                <TouchableOpacity
                    style={appStyle.btnPrimarySplashScreen}
                    onPress={handleNextScreen}
                >
                    <Text style={appStyle.btnTextWhite}>Next</Text>
                </TouchableOpacity>
            </View>

        </View>

    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        paddingBottom: 30,
    },
    slide: {
        flex: 1,
        justifyContent: 'center',
    },
    imageContainer: {
        flex: 0.6,
        position: 'relative'
    },
    textContainer: {
        backgroundColor: '#fff',
        flex: 0.4,
        display: 'flex',
        justifyContent: 'center',
        // alignItems: 'center',
    },
    splashImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    text1: {
        fontSize: 24,
        color: '#000000',
        fontWeight: '800',
        textAlign: 'center'
    },
    text2: {
        marginTop: 15,
        fontSize: 16,
        lineHeight: 23,
        textAlign: 'center'
    },

    progressBarContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginVertical: 20,
    },
    progressBar1: {
        height: 6,
        width: 60,
        marginHorizontal: 2,
        backgroundColor: '#6EB1FF',
        borderRadius: 10,
    },
    progressBar2: {
        height: 6,
        width: 20,
        marginHorizontal: 2,
        backgroundColor: '#d5cdcd',
        borderRadius: 10,
    },

});
export default OnboardSplash;
