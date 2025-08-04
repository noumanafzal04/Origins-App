import React, {useContext, useEffect, useState} from "react";
import {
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
import {AuthContext} from "../../context/AuthContext";
import * as ImagePicker from "react-native-image-picker";
import axios from "axios";
import {BASE_URL, SITE_URL} from "../../config";
import DateTimePicker from '@react-native-community/datetimepicker';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';
import NavigationService from "../../navigation/NavigationService";
import ErrorModal from "../../components/modals/ErrorModal";
import SmallLoader from "../../components/loader/SmallLoader";
import SuccessModal from "../../components/modals/SuccessModal";
import {color} from "react-native-elements/dist/helpers";
import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";
import {useFocusEffect} from "@react-navigation/native";
import moment from "moment/moment";
import DateTimePickerModal from "react-native-modal-datetime-picker";

const EditEvent = ({navigation, route}) => {
    const {postId} = route.params;

    const [showPicker, setShowPicker] = useState(false);
    const [date, setDate] = useState(new Date());
    const lineHeight = 20;
    const numberOfLines = 7;
    const inputHeight = lineHeight * numberOfLines;
    const {userInfo} = useContext(AuthContext);
    const [errors, setErrors] = useState({});
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [address, setAddress] = useState('');
    const [locationData, setLocationData] = useState({});

    const [address1, setAddress1] = useState('');
    const [locationData1, setLocationData1] = useState({});

    const [thumbnail, setThumbnail] = useState(null);
    const [thumbnailImageExtension, setThumbnailImageExtension] = useState(null);

    const [selectedImages, setSelectedImages] = useState([]);
    const [imageExtensions, setImageExtensions] = useState([]);

    const [startDate1, setStartDate1] = useState(new Date());
    const [endDate1, setEndDate1] = useState(new Date());
    const [isPickerVisible, setPickerVisibility] = useState(false);
    const [currentPicker, setCurrentPicker] = useState(null);


    const [isLoading, setIsLoading] = useState(false);
    const [successTitle, setSuccessTitle] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);

    const [event, setEvent] = useState([]);


    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const handleShowModal = () => {
        setIsModalVisible(true);
    };

    const handleCloseModal = () => {
        setIsModalVisible(false);
    };


    const handleThumbnailImage = () => {
        const options = {
            title: 'Select Image',
            storageOptions: {
                skipBackup: true,
                path: 'images',
            },
        };

        ImagePicker.launchImageLibrary(options, (response) => {
            if (response.didCancel) {
                console.log('User cancelled image picker');
            } else if (response.error) {
                console.log('ImagePicker Error: ', response.error);
            } else if (response.assets && response.assets.length > 0) {
                const fileExtension = response.assets[0]?.uri.split('.').pop();
                setThumbnail(response.assets[0]?.uri);
                setThumbnailImageExtension(fileExtension);
            } else {
                console.log('Unknown response from image picker:', response);
            }
        });
    };

    const handleSelectImage = () => {

        const options = {
            title: 'Select Image',
            storageOptions: {
                skipBackup: true,
                path: 'images',
            },
        };

        if (selectedImages.length < 4) {

            ImagePicker.launchImageLibrary(options, (response) => {
                if (!response.didCancel && !response.error) {
                    const selectedImage = response.assets[0].uri;
                    const imageExtension = response.assets[0].type.split('/')[1];
                    setSelectedImages(prevImages => [...prevImages, {uri: selectedImage, extension: imageExtension}]);
                }
            });
        } else {
            // Display a message to the user indicating they cannot add more images
            console.log("You can only add up to 4 images.");
        }
    };


    useFocusEffect(
        React.useCallback(() => {
            if (userInfo && postId) {
                getEventDetail();
            }
        }, [userInfo, postId])
    );

    const getEventDetail = async () => {
        try {
            const response = await fetch(BASE_URL + `/event/get/${postId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    const eventData = result.data[0];
                    setEvent(eventData);

                    setTitle(eventData.title);
                    setDescription(eventData.description);
                    setStartDate1(eventData.start_time)
                    setEndDate1(eventData.end_time)

                    if (eventData.images) {
                        setSelectedImages(eventData.images.map((mediaItem) => ({
                            uri: `${SITE_URL}${mediaItem}`,
                            type: mediaItem.split('.').pop() === 'mp4' ? 'video' : 'image',
                            extension: mediaItem.split('.').pop(),
                        })));
                    }

                    setAddress(eventData.address);
                    setLocationData(eventData.location_data);

                }
            }
        } catch (error) {
            openErrorModal('Something went wrong please try again.!');
        }
    };


    const showDatePicker = (picker) => {
        setCurrentPicker(picker);
        setPickerVisibility(true);
    };

    const hideDatePicker = () => {
        setPickerVisibility(false);
    };

    const formatDateTime = (date) => {
        return moment(date).format('YYYY-MM-DD HH:mm:ss');
    };


    const handleConfirm = (date) => {
        if (currentPicker === 'start') {
            const formattedDate = formatDateTime(date);
            setStartDate1(formattedDate);
            console.log("Selected Start Date and Time: ", formattedDate);
        } else if (currentPicker === 'end') {
            const formattedDate = formatDateTime(date);
            setEndDate1(formattedDate);
            console.log("Selected End Date and Time: ", formattedDate);
        }
        hideDatePicker();
    };


    // useEffect(() => {
    //     console.log("Start Date Updated: ", formatDateTime(startDate1));
    // }, [startDate1]);
    //
    // useEffect(() => {
    //     console.log("End Date Updated: ", formatDateTime(endDate1));
    // }, [endDate1]);

    const handleUpdateEvent = () => {
        let newErrors = {};

        if (!title.trim()) {
            newErrors.title = 'Title is required';
        }

        if (!description.trim()) {
            newErrors.description = 'Description is required';
        }


        let locationDataUpdate;
        let addressUpdate;

        if (address1 && locationData1) {
            locationDataUpdate = JSON.stringify(locationData1);
            addressUpdate = address1;
        } else {
            locationDataUpdate = locationData;
            addressUpdate = address;
        }


        console.log(locationDataUpdate);
        console.log(addressUpdate)

        // if (!address.trim()) {
        //     newErrors.address = 'Address is required';
        // }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            setIsLoading(true);

            const currentDateFormat = new Date();

            if (startDate1 < currentDateFormat) {
                Alert.alert("Start date cannot be before current date");
                setIsLoading(false);
                return;
            }

            if (endDate1 < startDate1) {
                Alert.alert("End date cannot be before start date");
                setIsLoading(false);
                return;
            }


            const formData = new FormData();

            if (thumbnail) {
                formData.append('thumbnail', {
                    uri: thumbnail,
                    type: `image/${thumbnailImageExtension}`,
                    name: `thumbnail.${thumbnailImageExtension}`,
                });
            }

            selectedImages.forEach((image, index) => {
                formData.append(`photo[]`, {
                    uri: image.uri,
                    type: `image/${image.extension}`,
                    name: `image${index}.${image.extension}`,
                });
            });

            // formData.append('images', []);
            formData.append('title', title);
            formData.append('description', description);
            formData.append('address', addressUpdate);
            formData.append('location_data', locationDataUpdate);
            formData.append('start_time', startDate1);
            formData.append('end_time', endDate1);
            axios
                .post(
                    `${BASE_URL}/event/update/${postId}`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                            'Content-Type': 'multipart/form-data',
                        },
                    },
                )
                .then(async res => {


                    console.log(res.data);

                    if (res.status === 200) {
                        console.log(res.data.success)
                        if (res.data.success) {
                            setTimeout(
                                function () {
                                    setIsLoading(false);
                                    setSuccessTitle('Event Updated');
                                    setSuccessMessage('You have successfully update this event.')
                                    handleShowModal();
                                    // NavigationService.navigate('HomeIndex');
                                }, 1000
                            )

                            setTitle('');
                            setDescription('');
                            setAddress('');
                            setLocationData({});
                            setThumbnail(null);
                            setThumbnailImageExtension(null);
                            setSelectedImages([]);
                            setImageExtensions([]);
                            setStartDate1(new Date());
                            setEndDate1(new Date());

                        } else {
                            // console.log("Something went wrong please try again.!");
                            openErrorModal('Something went wrong please try again.!');
                        }

                    }
                    setIsLoading(false);

                })
                .catch(error => {

                    setIsLoading(false);

                    console.log(error);

                    if (error.response && (error.response.status === 401)) {
                        setIsLoading(false);
                        console.log(error.response)
                    } else if (error.response && (error.response.status === 404 || error.response.status === 500 || error.response.status === 422)) {
                        if (error.response.data && error.response.data.errors) {
                            const responseResult = error.response.data.errors;
                            const errorMessages = Object.values(responseResult).flatMap(messages => messages);
                            console.log("errorMessages 1 ")
                            openErrorModal(errorMessages.join('\n'));
                        } else {
                            console.log("errorMessages 2 ")
                            openErrorModal(error.response.data.message);
                        }
                    } else {
                        setIsLoading(false);
                        console.log("Something went wrong please try again.!")
                        openErrorModal('Something went wrong please try again.!');
                    }
                });


        } else {
            setIsLoading(false);

            console.log('Form has errors. Please fix them.');
            return false;
        }
    };

    const handleRemoveImage = (indexToRemove) => {
        setSelectedImages(prevImages => prevImages.filter((image, index) => index !== indexToRemove));
    };

    // const showDatepicker = () => {
    //     setShowPicker(true);
    //
    //     console.log(startTime);
    //     console.log(date);
    // };

    // const ref = useRef();
    //
    // useEffect(() => {
    //     ref.current?.setAddressText('Some Text');
    // }, []);


    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }


    return (
        <View style={[styles.container]}>
            {isLoading && <SmallLoader/>}
            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, appStyle.marginTopIosForBackBtn]}>
                <View style={[appStyle.dFlexJS]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Create Event</Text>
                </View>
                <View style={[appStyle.dFlexJE]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Text style={appStyle.pageHeading2}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/*<View style={[appStyle.formGroup, appStyle.px20]}>*/}
            {/*    <Text style={appStyle.label}>Address</Text>*/}
            <View style={styles.search}>
                <View style={[appStyle.px20]}>
                    <Text style={appStyle.label2}>Address <Text style={{color: "#ff0000"}}>*</Text></Text>
                </View>
                <View style={[appStyle.dFlexJB]}>
                    <GooglePlacesAutocomplete
                        placeholder="Address"
                        onPress={(data, details = null) => {
                            setAddress1(data.description);
                            setLocationData1(details.geometry)
                        }}
                        query={{
                            key: 'AIzaSyAnmLf5dFgpVOHgU_EVJpphktbX7zYEOVk',
                            language: 'en',
                        }}
                        fetchDetails={true}
                        onFail={error => console.log(error)}
                        onNotFound={() => console.log('no results')}

                        styles={{
                            textInput: {
                                borderWidth: 1,
                                borderColor: '#D5D5D5',
                                borderRadius: 10,
                                padding: 10,
                                fontSize: 14,
                                color: '#000',
                                paddingVertical: 13,
                                marginHorizontal: 20
                            },

                        }}

                        textInputProps={{
                            placeholderTextColor: '#00000070',
                        }}

                        // currentLocation={true}

                    />
                </View>
                <View style={[appStyle.px20]}>
                    {errors.address && <Text style={appStyle.errorText}>{errors.address}</Text>}
                </View>
            </View>

            {/*</View>*/}

            <KeyboardAwareScrollView
                keyboardShouldPersistTaps="handled"
                style={{flex: 1}}
                contentContainerStyle={styles.container}
                resetScrollToCoords={{x: 0, y: 0}}
                scrollEnabled={true}
                extraHeight={Platform.OS === 'ios' ? 60 : 0}
            >

                <ScrollView style={[{flex: 1,}]} keyboardShouldPersistTaps="handled">
                    <View style={[appStyle.formGroup, appStyle.px20, {marginTop: 0}]}>
                        <Text style={[appStyle.label]}>Thumbnail <Text style={{color: "#ff0000"}}>*</Text></Text>
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={styles.addPicture}>
                            </View>
                            <TouchableOpacity
                                activeOpacity={1}
                                style={styles.addPictureIcon}
                                onPress={handleThumbnailImage}
                            >

                                {thumbnail ? (
                                    <>
                                        <Image
                                            source={{uri: thumbnail}}
                                            style={{width: 60, height: 60}}
                                        />
                                        <Text style={styles.pictureText}>Update <Text
                                            style={[styles.pictureText, styles.thumbText]}>Thumbnail</Text></Text>
                                    </>
                                ) : (
                                    <>
                                        <Image
                                            source={{uri: `${SITE_URL}${event.thumbnail}`}}
                                            resizeMode="cover"
                                            style={styles.plusIcon}
                                        />
                                        <Text style={styles.pictureText}>Update <Text
                                            style={[styles.pictureText, styles.thumbText]}>Thumbnail</Text></Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                        {errors.thumbnail &&
                            <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.thumbnail}</Text>}

                    </View>

                    <View style={[appStyle.px20, {flexDirection: 'row', marginBottom: 15}]}>
                        <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
                            {selectedImages.map((image, index) => (
                                <View key={index} style={{position: 'relative'}}>
                                    <Image
                                        source={{uri: image.uri}}
                                        style={styles.selectedImage}
                                    />
                                    <TouchableOpacity
                                        activeOpacity={1}
                                        style={[styles.removeImageIcon, {position: 'absolute', top: -3, right: 2}]}
                                        onPress={() => handleRemoveImage(index)}
                                    >
                                        <Text style={{
                                            fontSize: 8,
                                            backgroundColor: '#efefef',
                                            padding: 5,
                                            color: '#FF0000',
                                            borderRadius: 50
                                        }}>❌</Text>
                                    </TouchableOpacity>
                                </View>
                            ))}

                            {selectedImages.length < 4 && (

                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={handleSelectImage}
                                    style={styles.item2}>
                                    <Image
                                        source={require('../../assets/images/plus-icon.png')}
                                        resizeMode="cover"
                                        style={styles.plusIconSmall}
                                    />
                                    <Text style={{fontSize: 10, marginTop: 8}}>Add Image</Text>
                                </TouchableOpacity>

                            )}

                            <View style={{display: 'flex', alignSelf: 'center'}}>
                                {errors.selectedImage &&
                                    <Text style={[appStyle.errorText, {marginLeft: 10}]}>{errors.selectedImage}</Text>}
                            </View>
                        </View>

                    </View>

                    <View style={[appStyle.formGroup, appStyle.px20]}>
                        <Text style={appStyle.label}>Event Title <Text style={{color: "#ff0000"}}>*</Text></Text>
                        <TextInput
                            style={[appStyle.input]}
                            placeholder="Add Event Title"
                            placeholderTextColor="#898989"
                            autoCapitalize="none"
                            keyboardType="default"
                            value={title}
                            onChangeText={setTitle}
                        />
                        {errors.title && <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.title}</Text>}
                    </View>

                    <View style={[appStyle.formGroup, appStyle.px20]}>
                        <Text style={appStyle.label}>Add Description <Text style={{color: "#ff0000"}}>*</Text></Text>
                        <TextInput
                            multiline
                            placeholder="Add Description"
                            placeholderTextColor="#00000080"
                            style={[styles.inputTextArea, {height: inputHeight}]}
                            textAlignVertical='top'
                            value={description}
                            onChangeText={setDescription}
                        />
                        {errors.description &&
                            <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.description}</Text>}

                    </View>


                    <View style={[appStyle.formGroup, appStyle.px20]}>
                        <Text style={appStyle.label}>Date & Time</Text>
                        {/*start*/}

                        <View style={[appStyle.dFlexJB]}>
                            <View style={{flex: 0.4, flexDirection: 'row', alignItems: 'center'}}>
                                <Text style={[styles.dots, {color: 'green'}]}>.</Text>
                                <Text style={styles.dotText}>Start Date & Time</Text>
                            </View>
                        </View>


                        {/*<View style={[appStyle.dFlexJB]}>*/}

                        <View
                            style={[appStyle.dFlexJB, styles.timeView, errors.startTime ? {borderColor: '#ff0000'} : null]}>
                            <View>
                                <View style={appStyle.dFlexJS}>
                                    <TouchableOpacity
                                        onPress={() => showDatePicker('start')}
                                        // style={styles.inputContainer}
                                        activeOpacity={1}
                                    >
                                        <Text
                                            style={styles.textInput}
                                        >
                                            {moment(startDate1).format('YYYY-MM-DD HH:mm')}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <TouchableOpacity activeOpacity={1}
                                                  onPress={() => showDatePicker('start')}
                                >
                                    <Image
                                        source={require('../../assets/images/Clock.png')}
                                        resizeMode="cover"
                                        style={styles.plusIconSmall}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>


                        {/*end*/}
                        <View style={[appStyle.dFlexJB, {marginTop: 10}]}>
                            <View style={{flex: 0.4, flexDirection: 'row', alignItems: 'center'}}>
                                <Text style={[styles.dots, {color: 'red'}]}>.</Text>
                                <Text style={styles.dotText}>End Date & Time</Text>
                            </View>
                        </View>

                        <View
                            style={[appStyle.dFlexJB, styles.timeView, errors.startTime ? {borderColor: '#ff0000'} : null]}>
                            <View>
                                <View style={appStyle.dFlexJS}>
                                    <TouchableOpacity
                                        onPress={() => showDatePicker('end')}
                                        activeOpacity={1}
                                    >
                                        <Text
                                            style={styles.textInput}
                                        >
                                            {moment(endDate1).format('YYYY-MM-DD HH:mm')}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <TouchableOpacity activeOpacity={1}
                                                  onPress={() => showDatePicker('end')}
                                >
                                    <Image
                                        source={require('../../assets/images/Clock.png')}
                                        resizeMode="cover"
                                        style={styles.plusIconSmall}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <DateTimePickerModal
                            isVisible={isPickerVisible}
                            mode="datetime"
                            onConfirm={handleConfirm}
                            onCancel={hideDatePicker}
                        />

                    </View>

                </ScrollView>

                <View style={[appStyle.px20, appStyle.ps20]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={handleUpdateEvent}
                        style={appStyle.btnPrimary}
                    >
                        <Text style={appStyle.btnTextWhite}>Update Event</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAwareScrollView>
            <SuccessModal
                isVisible={isModalVisible}
                title={successTitle}
                message={successMessage}
                onClose={handleCloseModal}
            />

        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 10,
        // paddingBottom: 20,
        backgroundColor: '#ffffff',
    },
    left: {
        flexDirection: 'row',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    addPicture: {
        height: 150,
        width: '100%',
        backgroundColor: '#E9F4FF',
        borderRadius: 25,
        borderStyle: 'dotted',
        borderWidth: 2,
        borderColor: '#6EB1FF',
    },
    addPictureIcon: {
        // marginLeft:-240,
        marginLeft: '-63%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    plusIcon: {
        marginBottom: 5,
        width: 50,
        height: 50
    },
    pictureText: {
        color: '#898989',
        fontSize: 16,
        fontWeight: '600',
    },
    thumbText: {
        textDecorationLine: 'underline',
        color: '#6EB1FF',
    },
    inputTextArea: {
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        padding: 15,
        fontSize: 14,
        color: '#898989',
    },
    plusIconSmall: {
        width: 25,
        height: 25
    },
    item: {
        marginRight: '2.2%',
        width: '23%',
        height: 60,
        borderRadius: 20,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: '#6EB1FF',
        backgroundColor: '#E9F4FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    item2: {
        width: 80,
        height: 80,
        borderRadius: 10,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: '#6EB1FF',
        backgroundColor: '#E9F4FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dots: {
        fontSize: 50,
        fontWeight: 'bold',
        marginTop: -30,
    },
    dotText: {
        marginLeft: 5,
        color: '#898989',
        fontSize: 16,
        fontWeight: '600',
    },
    timeView: {
        paddingVertical: 15,
        paddingHorizontal: 10,
        flex: 0.39,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#D5D5D5',
    },
    dateView: {
        paddingVertical: 15,
        paddingHorizontal: 10,
        flex: 0.58,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#D5D5D5',
    },
    selectedImage: {
        width: 75, // Adjust width as needed
        height: 75, // Adjust height as needed
        margin: 5, // Add margin to separate images
        borderRadius: 10
    },
});
export default EditEvent;