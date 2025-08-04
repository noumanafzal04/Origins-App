import React, {useContext, useEffect, useState} from "react";
import {
    Image, Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import {AuthContext} from "../../context/AuthContext";
import ErrorModal from "../../components/modals/ErrorModal";
import DropDownPicker from "react-native-dropdown-picker";
import {BASE_URL, SITE_URL} from "../../config";
import SmallLoader from "../../components/loader/SmallLoader";
import ImageCropPicker from 'react-native-image-crop-picker';
import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";

const UserEdit = ({navigation, route}) => {
    const {userInfo, editUserInfo} = useContext(AuthContext);

    const {userData} = route.params;
    const [loading, setLoading] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [name, setName] = useState('');
    const [userName, setUserName] = useState('');
    const [errors, setErrors] = useState({});
    const [isFocus, setIsFocus] = useState(false);
    const [profilePicture, setProfilePicture] = useState(null);

    const [selectedImage, setSelectedImage] = useState(null);
    const [imageExtension, setImageExtension] = useState(null);


    const [countryOpen, setCountryOpen] = useState(false);
    const [countries, setCountries] = useState([]);
    const [selectedCountryId, setSelectedCountryId] = useState(null);
    const [stateOpen, setStateOpen] = useState(false);
    const [states, setStates] = useState([]);
    const [selectedStateId, setSelectedStateId] = useState(null);
    const [cityOpen, setCityOpen] = useState(false);
    const [cities, setCities] = useState([]);
    const [selectedCityId, setSelectedCityId] = useState(null);
    const [originOne, setOriginOne] = useState(null);

    const [isSecondOrigin, setIsSecondOrigin] = useState(userData?.origins?.length > 1 ? true : false);

    const [countryOpen2, setCountryOpen2] = useState(false);
    const [countries2, setCountries2] = useState([]);
    const [selectedCountryId2, setSelectedCountryId2] = useState(null);
    const [stateOpen2, setStateOpen2] = useState(false);
    const [states2, setStates2] = useState([]);
    const [selectedStateId2, setSelectedStateId2] = useState(null);
    const [cityOpen2, setCityOpen2] = useState(false);
    const [cities2, setCities2] = useState([]);
    const [selectedCityId2, setSelectedCityId2] = useState(null);
    const [originTwo, setOriginTwo] = useState(null);

    const [countryOpen3, setCountryOpen3] = useState(false);
    const [countries3, setCountries3] = useState([]);
    const [selectedCountryId3, setSelectedCountryId3] = useState(null);
    const [stateOpen3, setStateOpen3] = useState(false);
    const [states3, setStates3] = useState([]);
    const [selectedStateId3, setSelectedStateId3] = useState(null);
    const [cityOpen3, setCityOpen3] = useState(false);
    const [cities3, setCities3] = useState([]);
    const [selectedCityId3, setSelectedCityId3] = useState(null);
    const [residence, setResidence] = useState(null);

    const [items, setItems] = useState([]);
    const [items2, setItems2] = useState([]);
    const [items3, setItems3] = useState([]);

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    useEffect(() => {
        if (userData && userData.origins && userData.origins[0] && userData.origins[0].country_id) {
            const countryId = userData.origins[0].country_id;
            handleCountryChange(countryId);
            setSelectedStateId(userData.origins[0].state_id);

            fetchCitiesForStates(userData.origins[0].state_id);
            setSelectedCityId(userData.origins[0].city_id)
            setOriginOne([countryId, userData.origins[0].state_id, userData.origins[0].city_id]);
        }

        if (userData?.origins?.length > 1) {
            if (userData && userData.origins && userData.origins[1] && userData.origins[1].country_id) {
                const countryId2 = userData.origins[1].country_id;
                handleCountryChange2(countryId2);
                setSelectedStateId2(userData.origins[1].state_id)
                fetchCitiesForStates2(userData.origins[1].state_id);
                setSelectedCityId2(userData.origins[1].city_id)

                setOriginTwo([countryId2, userData.origins[1].state_id, userData.origins[1].city_id]);

            }
        }

        if (userData && userData.residence && userData.residence[0] && userData.residence[0].country_id) {
            const countryId3 = userData.residence[0].country_id;
            handleCountryChange3(countryId3);
            setSelectedStateId3(userData.residence[0].state_id);
            fetchCitiesForStates3(userData.residence[0].state_id);
            setSelectedCityId3(userData.residence[0].city_id);

            setResidence([countryId3, userData.residence[0].state_id, userData.residence[0].city_id]);

        }

    }, [userData]);


    useEffect(() => {
        if (userData) {
            setName(userData.name);

            setUserName(userData.user_name);

            if (userData.origins && userData.origins[0]) {
                setSelectedCountryId(userData.origins[0].country_id);
            }

            if (userData.origins && userData?.origins?.length > 1) {
                setSelectedCountryId2(userData.origins[1].country_id);
            }

            if (userData.residence && userData.residence[0]) {
                setSelectedCountryId3(userData.residence[0].country_id);
            }
        }
    }, [userData]);


    const selectImageFromGallery = () => {
        ImageCropPicker.openPicker({
            mediaType: 'photo',
            cropping: true,
            compressImageMaxWidth: 800,
            compressImageMaxHeight: 800,
            compressImageQuality: 0.8,
        }).then(image => {
            const fileExtension = image.path.split('.').pop();
            const fileSizeInMB = image.size / (1024 * 1024); // Convert bytes to MB

            if (fileSizeInMB > 5) {
                console.log('Image size exceeds 5 MB');
                openErrorModal('Selected image exceeds the maximum size of 5 MB. Please choose a smaller image.');
            } else {
                setSelectedImage(image.path);
                setImageExtension(fileExtension);
            }
        }).catch(error => {
            if (error.message.includes('User cancelled')) {
                console.log('User cancelled image picker');
            } else {
                console.log('ImageCropPicker Error: ', error);
            }
        });
    };


    const handleIsSecondOrigin = () => {
        setIsSecondOrigin(true);
    };

    const addOrigin = () => {

    };

    useEffect(() => {
        fetchCountries();
    }, []);

    const fetchCountries = async () => {
        try {
            const response = await fetch(BASE_URL + `/countries`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response) {
                const countries = await response.json();
                setCountries(countries.data);
                setCountries2(countries.data);
                setCountries3(countries.data);

                // console.log(countries)
            }

        } catch (error) {
            console.error('An error occurred while fetching countries:', error);
            openErrorModal(`Failed to fetch countries. Error: ${error.message}`);
        }
    };


    const fetchStatesForCountry = async (countryId) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/states/${countryId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                setIsLoading(false);
                throw new Error(`Failed to fetch states: ${response.status} ${response.statusText}`);
            }
            const responseData = await response.json();
            setIsLoading(false);
            if (responseData && typeof responseData === 'object') {
                if (countryId === 233) {
                    setStates(responseData.data);
                } else {
                    setCities(responseData.data)
                }
                setIsLoading(false);
                console.log("States fetched successfully");
            } else {
                setIsLoading(false);
                throw new Error("Invalid response data format: not a valid JSON object");
            }
        } catch (error) {
            console.error('An error occurred while fetching Cities:', error);
            openErrorModal(`Failed to fetch Cities. Error: ${error.message}`);
        }
    };

    const fetchCitiesForStates = async (stateId) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/cities/${stateId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                setIsLoading(false);
                throw new Error(`Failed to fetch cities: ${response.status} ${response.statusText}`);
            }
            const responseData = await response.json();
            setIsLoading(false);

            if (responseData && typeof responseData === 'object') {
                setCities(responseData.data);
                setIsLoading(false);
                console.log("Cities fetched successfully");
            } else {
                setIsLoading(false);
                throw new Error("Invalid response data format: not a valid JSON object");
            }
        } catch (error) {
            console.error('An error occurred while fetching Cities:', error);
            openErrorModal(`Failed to fetch Cities. Error: ${error.message}`);
        }
    };


    const fetchStatesForCountry2 = async (countryIdState2) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/states/${countryIdState2}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                setIsLoading(false);
                throw new Error(`Failed to fetch cities: ${response.status} ${response.statusText}`);
            }
            const responseData = await response.json();
            setIsLoading(false);

            if (responseData && typeof responseData === 'object') {
                if (countryIdState2 === 233) {
                    setStates2(responseData.data);
                } else {
                    setCities2(responseData.data)
                }
                setIsLoading(false);
                console.log("States fetched successfully");
            } else {
                setIsLoading(false);
                throw new Error("Invalid response data format: not a valid JSON object");
            }
        } catch (error) {
            console.error('An error occurred while fetching Cities:', error);
            openErrorModal(`Failed to fetch Cities. Error: ${error.message}`);
        }
    };

    const fetchCitiesForStates2 = async (stateId2) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/cities/${stateId2}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch cities: ${response.status} ${response.statusText}`);
            }
            const responseData = await response.json();
            setIsLoading(false);
            if (responseData && typeof responseData === 'object') {
                setCities2(responseData.data);
                console.log("Cities fetched successfully");
                setIsLoading(false);
            } else {
                setIsLoading(false);
                throw new Error("Invalid response data format: not a valid JSON object");
            }
        } catch (error) {
            console.error('An error occurred while fetching Cities:', error);
            openErrorModal(`Failed to fetch Cities. Error: ${error.message}`);
        }
    };


    const fetchStatesForCountry3 = async (countryId3) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/states/${countryId3}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                setIsLoading(false);
                throw new Error(`Failed to fetch cities: ${response.status} ${response.statusText}`);
            }
            const responseData = await response.json();
            setIsLoading(false);
            if (responseData && typeof responseData === 'object') {
                if (countryId3 === 233) {
                    setStates3(responseData.data);
                } else {
                    setCities3(responseData.data)
                }
                setIsLoading(false);
                console.log("States fetched successfully");
            } else {
                setIsLoading(false);
                throw new Error("Invalid response data format: not a valid JSON object");
            }
        } catch (error) {
            console.error('An error occurred while fetching Cities:', error);
            openErrorModal(`Failed to fetch Cities. Error: ${error.message}`);
        }
    };

    const fetchCitiesForStates3 = async (stateId3) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/cities/${stateId3}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                setIsLoading(false);
                throw new Error(`Failed to fetch cities: ${response.status} ${response.statusText}`);
            }
            const responseData = await response.json();
            setIsLoading(false);
            if (responseData && typeof responseData === 'object') {
                setCities3(responseData.data);
                setIsLoading(false);
                console.log("Cities fetched successfully");
            } else {
                setIsLoading(false);
                throw new Error("Invalid response data format: not a valid JSON object");
            }
        } catch (error) {
            console.error('An error occurred while fetching Cities:', error);
            openErrorModal(`Failed to fetch Cities. Error: ${error.message}`);
        }
    };


    const formatCountriesForDropDown = () => {
        return countries.map(country => ({label: country.name, value: country.id}));
    };

    const formatStatesForDropDown = () => {
        return states.map(state => ({label: state.name, value: state.id}));
    };
    const formatCitiesForDropDown = () => {
        return cities.map(city => ({label: city.name, value: city.id}));
    };


    const formatCountriesForDropDown2 = () => {
        return countries2.map(country => ({label: country.name, value: country.id}));
    };

    const formatStatesForDropDown2 = () => {
        return states2.map(state => ({label: state.name, value: state.id}));
    };

    const formatCitiesForDropDown2 = () => {
        return cities2.map(city => ({label: city.name, value: city.id}));
    };


    const formatCountriesForDropDown3 = () => {
        return countries3.map(country => ({label: country.name, value: country.id}));
    };
    const formatStatesForDropDown3 = () => {
        return states3.map(state => ({label: state.name, value: state.id}));
    };
    const formatCitiesForDropDown3 = () => {
        return cities3.map(city => ({label: city.name, value: city.id}));
    };


    const handleCountryChange = (countryId) => {
        setSelectedCountryId(countryId);
        fetchStatesForCountry(countryId);
        setOriginOne([countryId, selectedStateId, selectedCityId]);
    };

    const handleStateChange = (stateId) => {
        setSelectedStateId(stateId);
        fetchCitiesForStates(stateId);

    };

    const handleCityChange = (cityId) => {
        setSelectedCityId(cityId);

        if (selectedCountryId === 233) {
            setOriginOne([selectedCountryId, selectedStateId, cityId]);
        } else {
            setOriginOne([selectedCountryId, 0, cityId]);
        }
    };


    const handleCountryChange2 = (countryId2) => {
        setSelectedCountryId2(countryId2);
        setOriginTwo([countryId2, selectedStateId2, selectedCityId2]);
        fetchStatesForCountry2(countryId2);
    };

    const handleStateChange2 = (stateId) => {
        setSelectedStateId2(stateId);
        fetchCitiesForStates2(stateId);

    };

    const handleCityChange2 = (cityId2) => {
        setSelectedCityId2(cityId2);
        if (selectedCountryId2 === 233) {
            setOriginTwo([selectedCountryId2, selectedStateId2, cityId2]);
        } else {
            setOriginTwo([selectedCountryId2, 0, cityId2]);
        }
    };


    const handleCountryChange3 = (countryId3) => {
        setSelectedCountryId3(countryId3);
        fetchStatesForCountry3(countryId3);

        setResidence([countryId3, selectedStateId3, selectedCityId3]);
    };

    const handleStateChange3 = (stateId) => {
        setSelectedStateId3(stateId);
        fetchCitiesForStates3(stateId);

    };

    const handleCityChange3 = (cityId3) => {
        setSelectedCityId3(cityId3);
        if (selectedCountryId3 === 233) {
            setResidence([selectedCountryId3, selectedStateId3, cityId3]);
        } else {
            setResidence([selectedCountryId3,0, cityId3]);
        }
    };

    const handleUnselectCountry = (countryIndex) => {
        if (countryIndex === 1) {
            setSelectedCountryId(null);
            setSelectedStateId(null);
            setSelectedCityId(null);
            setIsSecondOrigin(false);
        } else if (countryIndex === 2) {
            setSelectedCountryId2(null);
            setSelectedStateId2(null);
            setSelectedCityId2(null);
            setIsSecondOrigin(false);
        } else if (countryIndex === 3) {
            setSelectedCountryId3(null);
            setSelectedStateId3(null);
            setSelectedCityId3(null);
        }

        setErrors(prevErrors => {
            return {
                ...prevErrors,
                selectedCountryId: null,
                selectedStateId: null,
                selectedCityId: null,
                selectedCountryId2: null,
                selectedState2Id: null,
                selectedCityId2: null,
                selectedCountryId3: null,
                selectedStateId3: null,
                selectedCityId3: null,
            };
        });
    };

    const handleUserAccountRegister = () => {
        let newErrors = {};

        if (!name.trim()) {
            newErrors.name = 'Name is required';
        }

        // if (!userName.trim()) {
        //     newErrors.userName = 'Username is required';
        // }


        if (!userName || !userName.trim()) {
            newErrors.userName = 'Username is required';
        } else if (/\s/.test(userName)) {
            newErrors.userName = 'Username should not contain spaces';
        } else {
            delete newErrors.userName;
        }


        // if (!selectedImage) {
        //     newErrors.image = 'Please select an image';
        // }

        if (!selectedCountryId) {
            newErrors.selectedCountryId = 'Please select country';
        }
        if (selectedCountryId === 233 && !selectedStateId) {
            newErrors.selectedStateId = 'Please select State';
        }


        if (!selectedCityId) {
            newErrors.selectedCityId = 'Please select City';
        }

        if (isSecondOrigin) {
            if (!selectedCountryId2) {
                newErrors.selectedCountryId2 = 'Please select country';
            }


            if (selectedCountryId2 === 233 && !selectedStateId2) {
                newErrors.selectedStateId2 = 'Please select State';
            }


            if (!selectedCityId2) {
                newErrors.selectedCityId2 = 'Please select City';
            }
        }

        if (!selectedCountryId3) {
            newErrors.selectedCountryId3 = 'Please select country';
        }

        if (selectedCountryId3 === 233 && !selectedStateId3) {
            newErrors.selectedStateId3 = 'Please select State';
        }

        if (!selectedCityId3) {
            newErrors.selectedCityId3 = 'Please select City';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            let origins = [];

            if (!isSecondOrigin) {
                origins = [[...originOne]];
            } else {
                origins = [[...originOne], [...originTwo]];
            }

            editUserInfo(selectedImage, imageExtension, residence, origins, name, userName, setIsLoading, openErrorModal);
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
        <>
            <View style={[styles.container, styles.appContainer]}>
                {isLoading && <SmallLoader/>}
                <View style={styles.section1}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Profile', {userData})}
                    >
                        <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn2, appStyle.alignItemCenter]}>
                            <Image
                                source={require('../../assets/images/back.png')}
                                resizeMode="cover"
                                style={[appStyle.back, {marginBottom: 13}]}
                            />

                            <Text style={{
                                color: '#000000',
                                fontSize: 17,
                                fontWeight: '700',
                                marginBottom: 15,
                            }}>Edit Profile</Text>

                        </View>
                    </TouchableOpacity>
                </View>


                <KeyboardAwareScrollView
                    keyboardShouldPersistTaps="handled"
                    style={{flex: 1}}
                    contentContainerStyle={styles.container}
                    resetScrollToCoords={{x: 0, y: 0}}
                    scrollEnabled={true}
                    extraHeight={Platform.OS === 'ios' ? 60 : 0}
                >
                    <ScrollView style={[styles.section2]}
                                showsVerticalScrollIndicator={false}
                                showsHorizontalScrollIndicator={false}

                                keyboardShouldPersistTaps="handled"
                    >

                        <View style={{justifyContent: 'center', alignItems: 'center', paddingVertical: 10}}>
                            {selectedImage ? (
                                <View style={{position: 'relative'}}>
                                    <Image
                                        source={{uri: selectedImage}}
                                        style={{width: 100, height: 100, borderRadius: 50}}
                                    />
                                    <TouchableOpacity
                                        onPress={selectImageFromGallery}
                                        style={{justifyContent: 'center', alignItems: 'center'}}
                                    >
                                        <Image
                                            source={require('../../assets/images/edit-profile-icon.png')}
                                            resizeMode="cover"
                                            style={{width: 35, height: 35, position: 'absolute', right: 0, bottom: 0}}
                                        />
                                    </TouchableOpacity>

                                </View>
                            ) : (
                                <View style={{position: 'relative'}}>
                                    <Image
                                        source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                        resizeMode="cover"
                                        style={{width: 100, height: 100, borderRadius: 50}}
                                    />
                                    <TouchableOpacity
                                        onPress={selectImageFromGallery}
                                        style={{justifyContent: 'center', alignItems: 'center'}}
                                    >
                                        <Image
                                            source={require('../../assets/images/edit-profile-icon.png')}
                                            resizeMode="cover"
                                            style={{width: 35, height: 35, position: 'absolute', right: 0, bottom: 0}}
                                        />
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                        {errors.image && <Text style={appStyle.errorText}>{errors.image}</Text>}


                        {/*<View>*/}
                        {/*    <TouchableOpacity*/}
                        {/*        onPress={selectImageFromGallery}*/}
                        {/*        style={styles.addPictureIcon}*/}
                        {/*    >*/}
                        {/*        {selectedImage ? (*/}
                        {/*            <View style={[{*/}
                        {/*                backgroundColor: '#ff0000',*/}
                        {/*                display: 'flex',*/}
                        {/*                justifyContent: 'center',*/}
                        {/*                alignItems: 'center',*/}
                        {/*                width: '100%',*/}
                        {/*            }]}>*/}
                        {/*                <Image*/}
                        {/*                    source={{uri: selectedImage}}*/}
                        {/*                    style={{width: 70, height: 70, borderRadius: 50}}*/}
                        {/*                />*/}
                        {/*            </View>*/}
                        {/*        ) : (*/}
                        {/*            <View style={[{*/}
                        {/*                backgroundColor: '#ff0000',*/}
                        {/*                justifyContent: 'center',*/}
                        {/*                alignItems: 'center'*/}
                        {/*            }]}>*/}
                        {/*                <Image*/}
                        {/*                    source={{uri: `${SITE_URL}${userData.profile_picture}`}}*/}
                        {/*                    resizeMode="cover"*/}
                        {/*                    style={{width: 70, height: 70, borderRadius: 50}}*/}
                        {/*                />*/}
                        {/*                /!*<Text>Update Picture</Text>*!/*/}
                        {/*            </View>*/}
                        {/*        )}*/}

                        {/*    </TouchableOpacity>*/}
                        {/*</View>*/}

                        {errors.image && <Text style={appStyle.errorText}>{errors.image}</Text>}


                        <View style={appStyle.formGroup}>
                            <Text style={appStyle.label}>Name</Text>
                            {/*<Text style={appStyle.label}>Email</Text>*/}
                            <TextInput
                                style={[appStyle.input, errors.name && appStyle.inputError, {height: 60}]}
                                placeholder="Enter your name"
                                placeholderTextColor="#898989"
                                autoCapitalize="none"
                                keyboardType="default"
                                value={name}
                                onChangeText={(text) => setName(text)}
                            />
                            {errors.name && <Text style={appStyle.errorText}>{errors.name}</Text>}
                        </View>

                        <View style={appStyle.formGroup}>
                            <Text style={appStyle.label}>Username</Text>
                            {/*<Text style={appStyle.label}>Email</Text>*/}
                            <TextInput
                                style={[appStyle.input, errors.userName && appStyle.inputError, {height: 60}]}
                                placeholder="Enter your username"
                                placeholderTextColor="#898989"
                                autoCapitalize="none"
                                keyboardType="default"
                                value={userName}
                                onChangeText={(text) => setUserName(text)}
                            />
                            {errors.userName && <Text style={appStyle.errorText}>{errors.userName}</Text>}
                        </View>

                        {/*<Text style={{marginBottom: 6}}>This name is your username. This name will show to your profile, Post, Forum, Events, and on Comments.</Text>*/}
                        {/*<Text style={appStyle.label}>Profile Picture</Text>*/}


                        {/*Origin*/}
                        <View style={[appStyle.dFlexJB, {marginTop: 10}]}>
                            <Text style={[appStyle.label, {marginTop: 10}]}>Origin</Text>
                            {!isSecondOrigin && (
                                <View>
                                    <TouchableOpacity onPress={handleIsSecondOrigin}>
                                        <Image
                                            source={require('../../assets/images/plus-icon.png')}
                                            resizeMode="cover"
                                            style={styles.addLocationIcon}
                                        />
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>


                        <View style={{flexDirection: 'column', alignItems: 'center'}}>
                            <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 5}}>
                                <View style={{flex: 9, justifyContent: 'space-between'}}>
                                    <View style={{flexDirection: 'column', alignItems: 'center',}}>
                                        <View style={{flex: 0.49, marginBottom: 10}}>
                                            <DropDownPicker
                                                // style={[isFocus && {borderColor: 'blue'}]}
                                                open={countryOpen}
                                                setOpen={setCountryOpen}
                                                value={selectedCountryId}
                                                items={formatCountriesForDropDown()}
                                                setValue={setSelectedCountryId}
                                                setItems={setItems}
                                                searchable={true}
                                                placeholder={!isFocus ? 'Select Country' : '...'}
                                                searchPlaceholder="Search country..."
                                                searchPlaceholderTextColor="#00000060"
                                                listMode="MODAL"

                                                onSelectItem=
                                                    {(item) => {
                                                        handleCountryChange(item.value);
                                                        setIsFocus(false);
                                                    }}

                                                style={{
                                                    borderWidth: 1,
                                                    borderColor: '#D5D5D5',
                                                    borderRadius: 10,
                                                    height: 60,
                                                }}
                                                searchContainerStyle={{
                                                    borderBottomColor: '#D5D5D5',
                                                    borderBottomWidth: 1,
                                                }}
                                                dropDownContainerStyle={{
                                                    borderColor: '#D5D5D5',
                                                }}
                                                searchTextInputStyle={{
                                                    height: 42, // Adjust input height
                                                    paddingHorizontal: 10, // Adjust horizontal padding
                                                    borderRadius: 10, // Radius for the search input box
                                                    borderWidth: 1, // Add border for the input box
                                                    borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                    backgroundColor: '#FFFFFF', // Background color for input
                                                    color: '#333333', // Text color inside the input box
                                                    fontSize: 13, // Font size of the input text
                                                }}

                                            />
                                            {errors.selectedCountryId &&
                                                <Text style={appStyle.errorText}>{errors.selectedCountryId}</Text>}
                                        </View>
                                        <View style={{flexDirection: 'row', alignItems: 'center',}}>
                                            {selectedCountryId === 233 && (

                                                <View style={{flex: 0.50, marginBottom: 0}}>
                                                    <DropDownPicker
                                                        open={stateOpen}
                                                        setOpen={setStateOpen}
                                                        value={selectedStateId}
                                                        items={formatStatesForDropDown()}
                                                        setValue={setSelectedStateId}
                                                        setItems={setItems}
                                                        placeholder="Select State"
                                                        searchable={true}
                                                        searchPlaceholder="Search State..."

                                                        searchPlaceholderTextColor="#00000060"
                                                        listMode="MODAL"


                                                        onSelectItem=
                                                            {(item) => {
                                                                handleStateChange(item.value);
                                                                setIsFocus(false);
                                                            }}

                                                        style={{
                                                            borderWidth: 1,
                                                            borderColor: '#D5D5D5',
                                                            borderRadius: 10,
                                                            height: 60,
                                                        }}
                                                        searchContainerStyle={{
                                                            borderBottomColor: '#D5D5D5',
                                                            borderBottomWidth: 1,
                                                        }}
                                                        dropDownContainerStyle={{
                                                            borderColor: '#D5D5D5',
                                                        }}
                                                        searchTextInputStyle={{
                                                            height: 42, // Adjust input height
                                                            paddingHorizontal: 10, // Adjust horizontal padding
                                                            borderRadius: 10, // Radius for the search input box
                                                            borderWidth: 1, // Add border for the input box
                                                            borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                            backgroundColor: '#FFFFFF', // Background color for input
                                                            color: '#333333', // Text color inside the input box
                                                            fontSize: 13, // Font size of the input text
                                                        }}
                                                    />
                                                    {errors.selectedStateId &&
                                                        <Text
                                                            style={appStyle.errorText}>{errors.selectedStateId}</Text>}

                                                </View>
                                            )}
                                            {
                                                selectedCountryId === 233 && (
                                                    <View style={{width: 5}}></View>
                                                )
                                            }
                                            <View style={{flex: selectedCountryId === 233 ? 0.50 : 1,}}>
                                                <DropDownPicker
                                                    open={cityOpen}
                                                    setOpen={setCityOpen}
                                                    value={selectedCityId}
                                                    items={formatCitiesForDropDown()}
                                                    setValue={setSelectedCityId}
                                                    setItems={setItems}
                                                    placeholder="Select City"
                                                    searchable={true}
                                                    searchPlaceholder="Search city..."
                                                    searchPlaceholderTextColor="#00000060"
                                                    listMode="MODAL"
                                                    onSelectItem=
                                                        {(item) => {
                                                            handleCityChange(item.value);
                                                            setIsFocus(false);
                                                        }}

                                                    style={{
                                                        borderWidth: 1,
                                                        borderColor: '#D5D5D5',
                                                        borderRadius: 10,
                                                        height: 60,
                                                    }}
                                                    searchContainerStyle={{
                                                        borderBottomColor: '#D5D5D5',
                                                        borderBottomWidth: 1,
                                                    }}
                                                    dropDownContainerStyle={{
                                                        borderColor: '#D5D5D5',
                                                    }}
                                                    searchTextInputStyle={{
                                                        height: 42, // Adjust input height
                                                        paddingHorizontal: 10, // Adjust horizontal padding
                                                        borderRadius: 10, // Radius for the search input box
                                                        borderWidth: 1, // Add border for the input box
                                                        borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                        backgroundColor: '#FFFFFF', // Background color for input
                                                        color: '#333333', // Text color inside the input box
                                                        fontSize: 13, // Font size of the input text
                                                    }}
                                                />
                                                {errors.selectedCityId &&
                                                    <Text style={appStyle.errorText}>{errors.selectedCityId}</Text>}

                                            </View>
                                        </View>
                                    </View>
                                </View>


                            </View>

                            {isSecondOrigin && (
                                <>
                                    <Text style={[appStyle.label, {alignSelf: 'flex-start', marginVertical: 10}]}>Add
                                        Second
                                        Origin</Text>

                                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                                        <View style={{flex: 9, justifyContent: 'space-between'}}>
                                            <View style={{flexDirection: 'column', alignItems: 'center',}}>
                                                <View style={{flex: 0.49, marginBottom: 10}}>
                                                    <DropDownPicker
                                                        open={countryOpen2}
                                                        setOpen={setCountryOpen2}
                                                        value={selectedCountryId2}
                                                        items={formatCountriesForDropDown2()}
                                                        setValue={setSelectedCountryId2}
                                                        setItems={setItems2}
                                                        searchable={true}
                                                        placeholder={!isFocus ? 'Select Country' : '...'}
                                                        searchPlaceholder="Search country..."

                                                        searchPlaceholderTextColor="#00000060"
                                                        listMode="MODAL"

                                                        onSelectItem=
                                                            {(item) => {
                                                                handleCountryChange2(item.value);
                                                                setIsFocus(false);
                                                            }}

                                                        style={{
                                                            borderWidth: 1,
                                                            borderColor: '#D5D5D5',
                                                            borderRadius: 10,
                                                            height: 60,
                                                        }}
                                                        searchContainerStyle={{
                                                            borderBottomColor: '#D5D5D5',
                                                            borderBottomWidth: 1,
                                                        }}
                                                        dropDownContainerStyle={{
                                                            borderColor: '#D5D5D5',
                                                        }}
                                                        searchTextInputStyle={{
                                                            height: 42, // Adjust input height
                                                            paddingHorizontal: 10, // Adjust horizontal padding
                                                            borderRadius: 10, // Radius for the search input box
                                                            borderWidth: 1, // Add border for the input box
                                                            borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                            backgroundColor: '#FFFFFF', // Background color for input
                                                            color: '#333333', // Text color inside the input box
                                                            fontSize: 13, // Font size of the input text
                                                        }}

                                                    />
                                                    {errors.selectedCountryId2 &&
                                                        <Text
                                                            style={appStyle.errorText}>{errors.selectedCountryId2}</Text>}

                                                </View>
                                                <View style={{flexDirection: 'row', alignItems: 'center',}}>
                                                    {selectedCountryId2 === 233 && (
                                                        <View style={{flex: 0.50}}>
                                                            <DropDownPicker
                                                                open={stateOpen2}
                                                                setOpen={setStateOpen2}
                                                                value={selectedStateId2}
                                                                items={formatStatesForDropDown2()}
                                                                setValue={setSelectedStateId2}
                                                                setItems={setItems2}
                                                                placeholder="Select State"
                                                                searchable={true}
                                                                searchPlaceholder="Search state..."

                                                                searchPlaceholderTextColor="#00000060"
                                                                listMode="MODAL"
                                                                onSelectItem=
                                                                    {(item) => {
                                                                        handleStateChange2(item.value);
                                                                        setIsFocus(false);
                                                                    }}

                                                                style={{
                                                                    borderWidth: 1,
                                                                    borderColor: '#D5D5D5',
                                                                    borderRadius: 10,
                                                                    height: 60,
                                                                }}
                                                                searchContainerStyle={{
                                                                    borderBottomColor: '#D5D5D5',
                                                                    borderBottomWidth: 1,
                                                                }}
                                                                dropDownContainerStyle={{
                                                                    borderColor: '#D5D5D5',
                                                                }}
                                                                searchTextInputStyle={{
                                                                    height: 42, // Adjust input height
                                                                    paddingHorizontal: 10, // Adjust horizontal padding
                                                                    borderRadius: 10, // Radius for the search input box
                                                                    borderWidth: 1, // Add border for the input box
                                                                    borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                                    backgroundColor: '#FFFFFF', // Background color for input
                                                                    color: '#333333', // Text color inside the input box
                                                                    fontSize: 13, // Font size of the input text
                                                                }}
                                                            />
                                                            {errors.selectedStateId2 &&
                                                                <Text
                                                                    style={appStyle.errorText}>{errors.selectedStateId2}</Text>}

                                                        </View>
                                                    )}
                                                    {
                                                        selectedCountryId2 === 233 && (
                                                            <View style={{width: 5}}></View>
                                                        )
                                                    }
                                                    <View style={{flex: selectedCountryId2 === 233 ? 0.50 : 1}}>
                                                        <DropDownPicker
                                                            open={cityOpen2}
                                                            setOpen={setCityOpen2}
                                                            value={selectedCityId2}
                                                            items={formatCitiesForDropDown2()}
                                                            setValue={setSelectedCityId2}
                                                            setItems={setItems2}
                                                            placeholder="Select City"
                                                            searchable={true}
                                                            searchPlaceholder="Search city..."

                                                            searchPlaceholderTextColor="#00000060"
                                                            listMode="MODAL"
                                                            onSelectItem=
                                                                {(item) => {
                                                                    handleCityChange2(item.value);
                                                                    setIsFocus(false);
                                                                }}

                                                            style={{
                                                                borderWidth: 1,
                                                                borderColor: '#D5D5D5',
                                                                borderRadius: 10,
                                                                height: 60,
                                                            }}
                                                            searchContainerStyle={{
                                                                borderBottomColor: '#D5D5D5',
                                                                borderBottomWidth: 1,
                                                            }}
                                                            dropDownContainerStyle={{
                                                                borderColor: '#D5D5D5',
                                                            }}
                                                            searchTextInputStyle={{
                                                                height: 42, // Adjust input height
                                                                paddingHorizontal: 10, // Adjust horizontal padding
                                                                borderRadius: 10, // Radius for the search input box
                                                                borderWidth: 1, // Add border for the input box
                                                                borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                                backgroundColor: '#FFFFFF', // Background color for input
                                                                color: '#333333', // Text color inside the input box
                                                                fontSize: 13, // Font size of the input text
                                                            }}
                                                        />
                                                        {errors.selectedCityId2 &&
                                                            <Text
                                                                style={appStyle.errorText}>{errors.selectedCityId2}</Text>}

                                                    </View>
                                                </View>
                                            </View>
                                        </View>

                                    </View>
                                </>
                            )}

                        </View>

                        {isSecondOrigin && (
                            <View style={styles.waringLocation}>
                                <TouchableOpacity

                                >
                                    <Image
                                        source={require('../../assets/images/warning.png')}
                                        resizeMode="cover"
                                        style={styles.waringLocationImage}
                                    />
                                </TouchableOpacity>
                                <Text>You can add only two origins!</Text>
                            </View>
                        )}

                        <View>
                            {selectedCountryId &&
                                <View style={styles.origin}>
                                    <View style={[appStyle.dFlexJS]}>

                                        <Text style={{color: '#6EB1FF'}}>
                                            {selectedCityId ? formatCitiesForDropDown().find(city => city.value === selectedCityId)?.label : 'Select a city'}
                                        </Text>
                                        <Text style={{color: '#6EB1FF'}}>, </Text>

                                        {selectedCountryId === 233 && selectedStateId && (
                                            <>
                                                <Text style={{color: '#6EB1FF'}}>
                                                    {formatStatesForDropDown().find(state => state.value === selectedStateId)?.label}
                                                </Text>
                                                <Text style={{color: '#6EB1FF'}}>, </Text>
                                            </>
                                        )}

                                        <Text style={{color: '#6EB1FF'}}>
                                            {selectedCountryId ? formatCountriesForDropDown().find(country => country.value === selectedCountryId)?.label : 'Select a country'}
                                        </Text>

                                    </View>

                                    <TouchableOpacity onPress={() => handleUnselectCountry(1)}>
                                        <Image
                                            source={require('../../assets/images/circle-x1.png')}
                                            resizeMode="cover"
                                            style={styles.crossImage}
                                        />
                                    </TouchableOpacity>
                                </View>
                            }
                            {selectedCountryId2 &&

                                <View style={styles.origin}>
                                    <View style={[appStyle.dFlexJS]}>

                                        <Text style={{color: '#6EB1FF'}}>
                                            {selectedCityId2 ? formatCitiesForDropDown2().find(city => city.value === selectedCityId2)?.label : 'Select a city'}
                                        </Text>

                                        <Text style={{color: '#6EB1FF'}}>, </Text>

                                        {selectedCountryId2 === 233 && selectedStateId2 && (
                                            <>
                                                <Text style={{color: '#6EB1FF'}}>
                                                    {formatStatesForDropDown2().find(state => state.value === selectedStateId2)?.label}
                                                </Text>
                                                <Text style={{color: '#6EB1FF'}}>, </Text>
                                            </>
                                        )}

                                        <Text style={{color: '#6EB1FF'}}>
                                            {selectedCountryId2 ? formatCountriesForDropDown2().find(country => country.value === selectedCountryId2)?.label : 'Select a country'}
                                        </Text>

                                    </View>

                                    <TouchableOpacity onPress={() => handleUnselectCountry(2)}>
                                        <Image
                                            source={require('../../assets/images/circle-x1.png')}
                                            resizeMode="cover"
                                            style={styles.crossImage}
                                        />
                                    </TouchableOpacity>
                                </View>
                            }
                        </View>

                        {/*Residence*/}
                        <Text style={[appStyle.label, {marginTop: 10}]}>Residence</Text>

                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={{flex: 9, justifyContent: 'space-between'}}>
                                <View style={{flexDirection: 'column', alignItems: 'center',}}>
                                    <View style={{flex: 0.49, marginBottom: 10}}>
                                        <DropDownPicker
                                            open={countryOpen3}
                                            setOpen={setCountryOpen3}
                                            value={selectedCountryId3}
                                            items={formatCountriesForDropDown3()}
                                            setValue={setSelectedCountryId3}
                                            setItems={setItems3}
                                            searchable={true}
                                            placeholder={!isFocus ? 'Select Country' : '...'}
                                            searchPlaceholder="Search country..."

                                            searchPlaceholderTextColor="#00000060"
                                            listMode="MODAL"
                                            onSelectItem=
                                                {(item) => {
                                                    handleCountryChange3(item.value);
                                                    setIsFocus(false);
                                                }}

                                            style={{
                                                borderWidth: 1,
                                                borderColor: '#D5D5D5',
                                                borderRadius: 10,
                                                height: 60,
                                            }}
                                            searchContainerStyle={{
                                                borderBottomColor: '#D5D5D5',
                                                borderBottomWidth: 1,
                                            }}
                                            dropDownContainerStyle={{
                                                borderColor: '#D5D5D5',
                                            }}
                                            searchTextInputStyle={{
                                                height: 42, // Adjust input height
                                                paddingHorizontal: 10, // Adjust horizontal padding
                                                borderRadius: 10, // Radius for the search input box
                                                borderWidth: 1, // Add border for the input box
                                                borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                backgroundColor: '#FFFFFF', // Background color for input
                                                color: '#333333', // Text color inside the input box
                                                fontSize: 13, // Font size of the input text
                                            }}
                                        />
                                        {errors.selectedCountryId3 &&
                                            <Text style={appStyle.errorText}>{errors.selectedCountryId3}</Text>}

                                    </View>

                                    <View style={{flexDirection: 'row', alignItems: 'center',}}>
                                        {selectedCountryId3 === 233 && (
                                            <View style={{flex: 0.50, marginBottom: 0}}>
                                                <DropDownPicker
                                                    open={stateOpen3}
                                                    setOpen={setStateOpen3}
                                                    value={selectedStateId3}
                                                    items={formatStatesForDropDown3()}
                                                    setValue={setSelectedStateId3}
                                                    setItems={setItems3}
                                                    placeholder="Select State"
                                                    searchable={true}
                                                    searchPlaceholder="Search state..."

                                                    searchPlaceholderTextColor="#00000060"
                                                    listMode="MODAL"
                                                    onSelectItem=
                                                        {(item) => {
                                                            handleStateChange3(item.value);
                                                            setIsFocus(false);
                                                        }}

                                                    style={{
                                                        borderWidth: 1,
                                                        borderColor: '#D5D5D5',
                                                        borderRadius: 10,
                                                        height: 60,
                                                    }}
                                                    searchContainerStyle={{
                                                        borderBottomColor: '#D5D5D5',
                                                        borderBottomWidth: 1,
                                                    }}
                                                    dropDownContainerStyle={{
                                                        borderColor: '#D5D5D5',
                                                    }}
                                                    searchTextInputStyle={{
                                                        height: 42, // Adjust input height
                                                        paddingHorizontal: 10, // Adjust horizontal padding
                                                        borderRadius: 10, // Radius for the search input box
                                                        borderWidth: 1, // Add border for the input box
                                                        borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                        backgroundColor: '#FFFFFF', // Background color for input
                                                        color: '#333333', // Text color inside the input box
                                                        fontSize: 13, // Font size of the input text
                                                    }}
                                                />
                                                {errors.selectedStateId3 &&
                                                    <Text style={appStyle.errorText}>{errors.selectedStateId3}</Text>}

                                            </View>
                                        )}
                                        {
                                            selectedCountryId3 === 233 && (
                                                <View style={{width: 5}}></View>
                                            )
                                        }

                                        <View style={{flex: selectedCountryId3 === 233 ? 0.5 : 1}}>
                                            <DropDownPicker
                                                open={cityOpen3}
                                                setOpen={setCityOpen3}
                                                value={selectedCityId3}
                                                items={formatCitiesForDropDown3()}
                                                setValue={setSelectedCityId3}
                                                setItems={setItems3}
                                                placeholder="Select City"
                                                searchable={true}
                                                searchPlaceholder="Search city..."

                                                searchPlaceholderTextColor="#00000060"
                                                listMode="MODAL"
                                                onSelectItem=
                                                    {(item) => {
                                                        handleCityChange3(item.value);
                                                        setIsFocus(false);
                                                    }}

                                                style={{
                                                    borderWidth: 1,
                                                    borderColor: '#D5D5D5',
                                                    borderRadius: 10,
                                                    height: 60,
                                                }}
                                                searchContainerStyle={{
                                                    borderBottomColor: '#D5D5D5',
                                                    borderBottomWidth: 1,
                                                }}
                                                dropDownContainerStyle={{
                                                    borderColor: '#D5D5D5',
                                                }}
                                                searchTextInputStyle={{
                                                    height: 42, // Adjust input height
                                                    paddingHorizontal: 10, // Adjust horizontal padding
                                                    borderRadius: 10, // Radius for the search input box
                                                    borderWidth: 1, // Add border for the input box
                                                    borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                                                    backgroundColor: '#FFFFFF', // Background color for input
                                                    color: '#333333', // Text color inside the input box
                                                    fontSize: 13, // Font size of the input text
                                                }}
                                            />
                                            {errors.selectedCityId3 &&
                                                <Text style={appStyle.errorText}>{errors.selectedCityId3}</Text>}

                                        </View>
                                    </View>
                                </View>
                            </View>
                        </View>

                        {selectedCountryId3 &&

                            <View style={styles.origin}>
                                <View style={[appStyle.dFlexJS]}>

                                    <Text style={{color: '#6EB1FF'}}>
                                        {selectedCityId3 ? formatCitiesForDropDown3().find(city => city.value === selectedCityId3)?.label : 'Select a city'}
                                    </Text>
                                    <Text style={{color: '#6EB1FF'}}>, </Text>
                                    {selectedCountryId3 === 233 && selectedStateId3 && (
                                        <>
                                            <Text style={{color: '#6EB1FF'}}>
                                                {formatStatesForDropDown3().find(state => state.value === selectedStateId3)?.label}
                                            </Text>
                                            <Text style={{color: '#6EB1FF'}}>, </Text>
                                        </>
                                    )}
                                    <Text style={{color: '#6EB1FF'}}>
                                        {selectedCountryId3 ? formatCountriesForDropDown3().find(country => country.value === selectedCountryId3)?.label : 'Select a country'}
                                    </Text>
                                </View>

                                <TouchableOpacity onPress={() => handleUnselectCountry(3)}>
                                    <Image
                                        source={require('../../assets/images/circle-x1.png')}
                                        resizeMode="cover"
                                        style={styles.crossImage}
                                    />
                                </TouchableOpacity>
                            </View>
                        }
                    </ScrollView>

                    <View style={{marginBottom: 0, marginTop: 10, justifyContent: 'center', alignItems: 'center'}}>
                        <TouchableOpacity
                            style={[appStyle.btnPrimarySplashScreen, {width: '100%'}]}
                            onPress={handleUserAccountRegister}
                        >
                            <Text style={appStyle.btnTextWhite}>Update</Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAwareScrollView>
            </View>

        </>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 30,
    },
    appContainer: {
        paddingTop: 10,
        paddingBottom: 30,
        paddingHorizontal: 20,
        backgroundColor: '#ffffff',

    },
    section1: {},
    section2: {
        flex: 1,
    },
    addPicture: {
        // position:'relative',
        height: 120,
        width: '100%',
        backgroundColor: '#ffffff',

    },
    addPictureIcon: {
        marginLeft: -215,
        justifyContent: 'center',
        alignItems: 'center',
        // position:'absolute',
        // top:'48%',
        // left:'42%'
    },
    plusIcon: {
        width: 40,
        height: 40
    },
    addLocationIcon: {
        width: 30,
        height: 30,
        marginLeft: 2
    },

    //
    originDropdown: {
        height: 50,
        width: 155,
        borderColor: 'gray',
        borderWidth: 0.5,
        borderRadius: 8,
        paddingHorizontal: 8,
    },
    residenceDropdown: {
        height: 50,
        width: 175,
        borderColor: 'gray',
        borderWidth: 0.5,
        borderRadius: 8,
        paddingHorizontal: 8,
    },
    placeholderStyle: {
        fontSize: 16,
    },
    selectedTextStyle: {
        fontSize: 16,
    },
    iconStyle: {
        width: 20,
        height: 20,
    },
    inputSearchStyle: {
        height: 40,
        fontSize: 16,
    },
    origin: {
        marginTop: 10,
        marginRight: 5,
        width: '98%',
        flexDirection: 'row',
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: '#E9F4FF',
        borderRadius: 20,
    },
    crossImage: {
        marginLeft: 10,
        width: 20,
        height: 20,
    },
    waringLocationImage: {
        marginRight: 7,
        width: 20,
        height: 20,
    },
    waringLocation: {
        marginTop: 10,
        flexDirection: 'row',
        alignItems: 'center',
    }

});
export default UserEdit;
