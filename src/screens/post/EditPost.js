import React, {useContext, useEffect, useState} from "react";
import {
    Alert,
    Image,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import axios from "axios";
import {BASE_URL, SITE_URL} from "../../config";
import NavigationService from "../../navigation/NavigationService";
import {AuthContext} from "../../context/AuthContext";
import ErrorModal from "../../components/modals/ErrorModal";
import ImagePicker from 'react-native-image-crop-picker';

import {useFocusEffect} from "@react-navigation/native";
import SmallLoader from "../../components/loader/SmallLoader";
import SuccessModal from "../../components/modals/SuccessModal";

const EditPost = ({route, navigation}) => {

    const {postId} = route.params;

    const {userInfo} = useContext(AuthContext);
    const {updatedUserInfo} = useContext(AuthContext);
    const lineHeight = 20;
    const postLines = 15;
    const postHeight = lineHeight * postLines;
    const [userData, setUserData] = useState([]);
    const [errors, setErrors] = useState({});
    const [description, setDescription] = useState('');
    const [selectedMedia, setSelectedMedia] = useState([]);
    const [location, setLocation] = useState({});
    const [location1, setLocation1] = useState({});
    const [address, setAddress] = useState('');
    const [address1, setAddress1] = useState('');
    const [countryName, setCountryName] = useState(null);
    const [place, setPlace] = useState(null);
    const [selectedId, setSelectedId] = useState(null);

    const [isInputVisible, setInputVisible] = useState(false);
    const [link, setLink] = useState('');
    const [isFocused, setFocused] = useState(false);


    const [countryID, setCountryID] = useState('');
    const locationData = route.params?.locationData;
    const [isLoading, setIsLoading] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [dataFetched, setDataFetched] = useState(false);


    const [post, setPost] = useState([]);


    const [successTitle, setSuccessTitle] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const toggleInputField = () => {
        setInputVisible(!isInputVisible);
        setFocused(true); // Automatically focus the input when it becomes visible
    };

    const handleBlur = () => {
        setFocused(false); // Input is no longer focused
        setInputVisible(false); // Hide input after focus out
    };

    const handleShowModal = () => {
        setIsModalVisible(true);
    };

    const handleCloseModal = () => {
        setIsModalVisible(false);
    };

    useFocusEffect(
        React.useCallback(() => {
            userProfile();

        }, [userInfo])
    );

    const userProfile = async () => {
        try {
            const response = await fetch(BASE_URL + `/user/getUserProfile/${userInfo.user.id}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setUserData(result.data[0]);
                }
            }
        } catch (error) {
            openErrorModal('Something went wrong please try again.!');
        }
    };

    // useFocusEffect(
    //     React.useCallback(() => {
    //         if (userInfo && postId) {
    //             getPostDetail();
    //         }
    //     }, [userInfo, postId])
    // );

    const getPostDetail = async () => {
        try {
            const response = await fetch(BASE_URL + `/post/get/${postId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    const postData = result.data[0];

                    setPost(postData);
                    setSelectedMedia(postData.media.map((mediaItem) => ({
                        uri: `${SITE_URL}${mediaItem}`,
                        type: mediaItem.split('.').pop() === 'mp4' ? 'video' : 'image',
                        extension: mediaItem.split('.').pop(),
                    })));
                    setAddress1(postData.address);
                    setLocation1(postData.location_data);
                    setDescription(postData.description);

                    // Mark data as fetched
                    setDataFetched(true);
                }
            }
        } catch (error) {
            openErrorModal('Something went wrong please try again.!');
        }
    };

    useEffect(() => {
        if (dataFetched) {
            if (route.params?.locationData) {
                const { data, details,postId1 } = route.params.locationData;
                const { geometry } = details || {};

                console.log(postId1);
                setSelectedId(postId1);
                if (data && details) {
                    let countryName = '';
                    data.terms.forEach(term => {
                        countryName = term.value;
                    });

                    console.log("Location data from route.params:");
                    console.log("Address:", data.description);
                    console.log("Geometry:", JSON.stringify(geometry));

                    // Update state with route params data
                    setPlace(data.description);
                    setLink(data.link);

                    if (data.link) {
                        setInputVisible(true); // Set input visible if data.link has a value
                    }

                    setLocation(JSON.stringify(geometry));
                    setCountryName(countryName);
                    setAddress(data.description);
                } else {
                    console.log("Location data from route.params is invalid or missing.");
                }
            } else {
                // If no locationData from route.params, use post data
                console.log(post)
                console.log("Fallback to post data");

                setLink(post.link);

                if (post.link) {
                    setInputVisible(true); // Set input visible if data.link has a value
                }

                setSelectedId(postId);
                setAddress(address1 || post.address);
                setLocation(location1 || post.location_data);
            }
        }
    }, [route.params, post, dataFetched]);



    useFocusEffect(
        React.useCallback(() => {
            if (userInfo && postId) {
                getPostDetail();
            }
        }, [userInfo, postId])
    );

    const handleSelectMedia = () => {
        const maxAllowed = 5;
        const remainingSlots = maxAllowed - selectedMedia.length;

        if (remainingSlots <= 0) {
            alert('You have already selected the maximum number of media items.');
            return;
        }

        const options = {
            mediaType: "photo",
            multiple: true,
            maxFiles: remainingSlots,
        };

        ImagePicker.openPicker(options)
            .then((media) => {
                const newMedia = media.map((item) => ({
                    uri: item.path,
                    type: item.mime.startsWith("image") ? "image" : "video",
                    extension: item.mime.split("/")[1],
                }));

                // Add the new media to selectedMedia
                setSelectedMedia((prevMedia) => [...prevMedia, ...newMedia]);
            })
            .catch((error) => {
                console.log("ImagePicker Error: ", error);
            });
    };


    // const handleRemoveMedia = (indexToRemove) => {
    //     setSelectedMedia((prevMedia) =>
    //         prevMedia.filter((media, index) => index !== indexToRemove)
    //     );
    // };

    const handleRemoveMedia = (indexToRemove) => {
        setSelectedMedia((prevMedia) =>
            prevMedia.filter((media, index) => index !== indexToRemove)
        );

        // If there's any media left, update the second item as default
        if (selectedMedia.length > 1) {
            const updatedMedia = selectedMedia.filter((_, index) => index !== indexToRemove);
            if (updatedMedia.length >= 2) {
                setSelectedMedia(updatedMedia);
            }
        }
    };


    const openCameraAndCaptureImage = () => {
        // Check if any media is already selected
        if (selectedMedia.length > 0) {
            // Show confirmation popup to replace existing media
            Alert.alert(
                'Replace Media',
                'Do you want to replace the existing media with a captured image?',
                [
                    {
                        text: 'Cancel',
                        onPress: () => console.log('Cancel Pressed'),
                        style: 'cancel',
                    },
                    {
                        text: 'Capture Image',
                        onPress: () => {
                            // Remove existing media
                            setSelectedMedia([]);
                            // Open camera to capture image
                            captureImage();
                        },
                    },
                ],
                {cancelable: false}
            );
        } else {
            // If no media is selected, directly open camera to capture image
            captureImage();
        }
    };

    const openVideoRecorder = () => {
        // Check if any media is already selected
        if (selectedMedia.length > 0) {
            // Show confirmation popup to replace existing media
            Alert.alert(
                'Replace Media',
                'Do you want to replace the existing media with a recorded video?',
                [
                    {
                        text: 'Cancel',
                        onPress: () => console.log('Cancel Pressed'),
                        style: 'cancel',
                    },
                    {
                        text: 'Record Video',
                        onPress: () => {
                            // Remove existing media
                            setSelectedMedia([]);
                            // Open video recorder to record video
                            recordVideo();
                        },
                    },
                ],
                {cancelable: false}
            );
        } else {
            // If no media is selected, directly open video recorder to record video
            recordVideo();
        }
    };

    const captureImage = () => {
        ImagePicker.openCamera({
            width: 300,
            height: 400,
            cropping: true,
        }).then(image => {
            // Set the captured image as selectedMedia
            setSelectedMedia([
                {
                    uri: image.path,
                    type: 'image',
                    extension: image.mime.split('/')[1],
                }
            ]);
        }).catch(error => {
            console.log('ImagePicker Error: ', error);
        });
    };

    const recordVideo = () => {
        ImagePicker.openCamera({
            mediaType: 'video',
        }).then(video => {
            // Set the recorded video as selectedMedia
            setSelectedMedia([
                {
                    uri: video.path,
                    type: 'video',
                    extension: video.mime.split('/')[1],
                }
            ]);
        }).catch(error => {
            console.log('ImagePicker Error: ', error);
        });
    };

    const handleCreatePost = () => {

        let newErrors = {};

        if (!description.trim()) {
            newErrors.description = 'Description is required';
        }

        if (selectedMedia.length === 0) {
            newErrors.image = 'Please select at least one Media file';
        }

        // if (Object.keys(location).length === 0) {
        //     newErrors.location = 'Location is required';
        // }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            setIsLoading(true);
            const formData = new FormData();

            selectedMedia.forEach((media, index) => {
                // Determine the MIME type based on the media type
                const mimeType = media.type === 'image' ? `image/${media.extension}` : `video/${media.extension}`;

                // Append the media item to the FormData
                formData.append(`media[${index}]`, {
                    uri: media.uri,
                    type: mimeType,
                    name: `media_${index}.${media.extension}`, // Adjust the name as needed
                });
            });

            formData.append('description', description);
            formData.append('link', link);
            formData.append('address', address);
            formData.append('country_id', countryID);
            formData.append('location_data', location);

            console.log(formData)
            // return
            axios
                .post(
                    `${BASE_URL}/post/update/${selectedId}`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                            'Content-Type': 'multipart/form-data',
                        },
                    },
                )
                .then(async res => {
                    if (res.status === 200 && res.data.success) {
                        console.log("Post Saved Successfully...");
                        // return

                        setDescription('');
                        setSelectedMedia([]);
                        setLocation({});
                        setAddress('');
                        setCountryName('');
                        setPlace('');
                        setCountryID('');

                        setTimeout(
                            function () {
                                setIsLoading(false);
                                setSuccessTitle('Successfully Updated');
                                setSuccessMessage('You have successfully update this post.')
                                handleShowModal();
                                // NavigationService.navigate('HomeIndex');
                            }, 1000
                        )

                    }

                })
                .catch(error => {
                    setIsLoading(false);
                    console.log(error);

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
                        console.log("Something went wrong please try again.!")
                        openErrorModal('Something went wrong please try again.!');
                    }
                });


        } else {
            console.log('Form has errors. Please fix them.');
            setIsLoading(false);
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
        <View style={[styles.container]}>
            {isLoading && <SmallLoader/>}
            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, appStyle.marginTopIosForBackBtn]}>
                <View style={[appStyle.dFlexJS, {gap: 8}]}>
                    <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                        <Image resizeMode="contain" style={{width: 25, height: 25}}
                               source={require("../../assets/images/back.png")}/>
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Update Post</Text>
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

            <ScrollView style={appStyle.flex} keyboardShouldPersistTaps="handled">
                <View style={appStyle.px20}>
                    <View style={[appStyle.postDescription, appStyle.mt20]}>
                        <View style={styles.left}>
                            <View style={appStyle.postUserView}>
                                {userData.profile_picture && (
                                    <Image
                                        style={appStyle.postUser}
                                        source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                        resizeMode="cover"
                                    />
                                )}
                            </View>
                            <View style={{marginLeft: 10}}>
                                <Text style={appStyle.userName}>{userData.user_name ?? ''}</Text>
                            </View>
                        </View>

                        <View style={styles.descriptionTextView}>
                            <TextInput
                                style={{paddingVertical: 20, marginTop: 20}}
                                multiline
                                numberOfLines={8}
                                placeholder="Type here..."
                                placeholderTextColor="#00000070"
                                value={description}
                                onChangeText={setDescription}
                                textAlignVertical="top"
                            />
                            {errors.description && <Text style={appStyle.errorText}>{errors.description}</Text>}


                            {
                                !!link && (
                                    <Text
                                        style={styles.linkText}
                                        onPress={() => {
                                            Linking.openURL(link); // Open the link when clicked
                                        }}
                                    >
                                        {link}
                                    </Text>
                                )
                            }

                            {isInputVisible && (
                                <TextInput
                                    style={styles.inputLink}
                                    placeholder="Add link"
                                    placeholderTextColor="#898989"
                                    value={link}
                                    onChangeText={setLink}
                                />
                            )}

                            {errors.image &&
                                <Text style={appStyle.errorText}>{!selectedMedia.length ? errors.image : ''}</Text>}
                            {errors.location &&
                                <Text style={appStyle.errorText}>{!countryName ? errors.location : ''}</Text>}
                        </View>

                        {/*{post.media.map((mediaItem, mediaIndex) => (*/}
                        {/*    <View style={styles.suggestedPhotoItem} key={mediaIndex}>*/}

                        {/*        <Image*/}
                        {/*            style={{width: 80, height: 80, borderRadius: 16}}*/}
                        {/*            source={{uri: `${SITE_URL}${mediaItem}`}}*/}
                        {/*            resizeMode="cover"*/}
                        {/*        />*/}

                        {/*    </View>*/}
                        {/*))}*/}

                        <ScrollView horizontal>

                            {/*{post.media.map((mediaItem, mediaIndex) => (*/}
                            {/*    <View*/}
                            {/*        key={mediaIndex}*/}
                            {/*        style={{*/}
                            {/*            position: 'relative',*/}
                            {/*            marginRight: 8,*/}
                            {/*            marginBottom: 2,*/}
                            {/*            paddingVertical: 10,*/}
                            {/*        }}*/}
                            {/*    >*/}
                            {/*        <Image*/}
                            {/*            source={{uri: `${SITE_URL}${mediaItem}`}}*/}
                            {/*            style={{width: 75, height: 75}}*/}
                            {/*        />*/}
                            {/*    </View>*/}
                            {/*))}*/}


                            {selectedMedia?.length > 0 && selectedMedia.map((media, index) => (
                                <View key={index}
                                      style={{
                                          position: 'relative',
                                          marginRight: 8,
                                          marginBottom: 2,
                                          paddingVertical: 10
                                      }}
                                >
                                    {
                                        post.media?.length > 0 && (
                                            <>
                                                {
                                                    media.uri ? (
                                                        <Image
                                                            source={{uri: media.uri}}
                                                            style={{width: 75, height: 75}}
                                                        />
                                                    ) : (
                                                        <Image
                                                            style={{width: 75, height: 75}}
                                                            source={{uri: `${SITE_URL}${media}`}}
                                                            resizeMode="cover"
                                                        />
                                                    )
                                                }

                                            </>
                                        )
                                    }

                                    <TouchableOpacity
                                        activeOpacity={1}
                                        style={{position: 'absolute', top: 2, right: -5}}
                                        onPress={() => handleRemoveMedia(index)}
                                    >
                                        <Text style={{
                                            fontSize: 7,
                                            backgroundColor: '#fdfcfc',
                                            paddingHorizontal: 4,
                                            paddingVertical: 4,
                                            color: '#FF0000',
                                            borderColor: '#FF0000',
                                            borderWidth: 1,
                                            borderRadius: 50,
                                            textAlign: 'center',
                                            alignSelf: 'center',
                                        }}>❌</Text>
                                    </TouchableOpacity>

                                </View>
                            ))}
                        </ScrollView>

                        {countryName ? (
                            <View style={[appStyle.dFlexJB, {
                                backgroundColor: '#00000010',
                                padding: 10,
                                borderRadius: 10,
                                marginTop: 10,
                                flex: 1,
                                width: "100%"
                            }]}>
                                <TouchableOpacity activeOpacity={1}
                                                  onPress={() => NavigationService.navigate('EditPostLocation', {postId})}

                                >
                                    <View style={[{justifyContent: 'flex-start', width: '93%'}]}>
                                        <Text style={[appStyle.label, {marginBottom: 6}]}>
                                            {countryName ?? ''}
                                        </Text>
                                        <View style={[appStyle.dFlex, {alignItems: "center"}]}>
                                            <Image
                                                style={{width: 20, height: 25}}
                                                source={require('../../assets/images/Group.png')}
                                                resizeMode="cover"
                                            />
                                            <Text style={[appStyle.paraText, appStyle.ml10, {fontSize: 13}]}>
                                                {place ?? ''}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>

                                {/*<View style={[appStyle.dFlexJE, {flex: 1, marginLeft: 2}]}>*/}
                                {/*    <View>*/}
                                {/*        <TouchableOpacity>*/}
                                {/*            <Image*/}
                                {/*                // style={[appStyle.mb10, {width: 13, height: 22}]}*/}
                                {/*                style={[{width: 13, height: 22}]}*/}
                                {/*                source={require('../../assets/images/arrow-right.png')}*/}
                                {/*                resizeMode="contain"*/}
                                {/*            />*/}
                                {/*        </TouchableOpacity>*/}
                                {/*    </View>*/}
                                {/*</View>*/}
                            </View>
                        ) : (
                            <View style={[appStyle.dFlexJB, {
                                backgroundColor: '#00000010',
                                padding: 10,
                                borderRadius: 10,
                                marginTop: 10,
                                flex: 1,
                                width: "100%",
                                flexWrap: 'wrap'
                            }]}>

                                {post.address && (
                                    <TouchableOpacity activeOpacity={1}
                                                      onPress={() => NavigationService.navigate('EditPostLocation', {postId})}
                                    >
                                        <View style={[{justifyContent: 'flex-start', width: '93%'}]}>
                                            <Text style={[appStyle.label, {marginBottom: 6}]}>
                                                Location
                                            </Text>
                                            <View style={[appStyle.dFlex, {alignItems: "center"}]}>
                                                <Image
                                                    style={{width: 20, height: 25}}
                                                    source={require('../../assets/images/Group.png')}
                                                    resizeMode="cover"
                                                />
                                                <Text style={[appStyle.paraText,appStyle.ml10, {fontSize: 13}]}>
                                                    {post.address ?? ''}
                                                </Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                )}

                            </View>
                        )}


                        <View style={[appStyle.dFlexJB, {paddingTop: 25}]}>
                            <View style={styles.left}>
                                <View style={styles.iconsView}>
                                    <TouchableOpacity activeOpacity={1} onPress={openCameraAndCaptureImage}>
                                        <Image
                                            style={styles.iconSize}
                                            source={require('../../assets/images/camera.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.iconsView}>
                                    <TouchableOpacity
                                        activeOpacity={1}
                                        onPress={handleSelectMedia}
                                        style={[styles.addPictureIcon]}
                                    >
                                        <Image
                                            style={styles.iconSize}
                                            source={require('../../assets/images/gallery.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                </View>
                                {/*<View style={styles.iconsView}>*/}
                                {/*    <TouchableOpacity onPress={openVideoRecorder}>*/}
                                {/*        <Image*/}
                                {/*            style={styles.iconSize}*/}
                                {/*            source={require('../../assets/images/camcorder.png')}*/}
                                {/*            resizeMode="cover"*/}
                                {/*        />*/}
                                {/*    </TouchableOpacity>*/}
                                {/*</View>*/}
                                <View style={styles.iconsView}>
                                    <TouchableOpacity activeOpacity={1}
                                                      onPress={() => NavigationService.navigate('EditPostLocation', {postId})}
                                    >
                                        <Image
                                            style={styles.iconSize}
                                            source={require('../../assets/images/map-pin.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.iconsView}>
                                    <TouchableOpacity activeOpacity={1}
                                                      onPress={toggleInputField}
                                    >
                                        <Image
                                            style={styles.iconSize}
                                            source={require('../../assets/images/link-icon.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                </View>

                            </View>
                            <View style={styles.right}>
                                <View style={styles.button}>
                                    <TouchableOpacity
                                        activeOpacity={1}
                                        onPress={handleCreatePost}
                                    >
                                        <Text style={styles.buttonText}>Pin</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                    </View>
                </View>
            </ScrollView>


            <SuccessModal
                isVisible={isModalVisible}
                title={successTitle}
                message={successMessage}
                onClose={handleCloseModal}
            />
        </View>
    )
        ;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: '#ffffff',
    },
    image: {},
    left: {
        flexDirection: 'row',
    },
    descriptionTextView: {
        flex: 1
    },
    iconsView: {
        marginRight: 15,
        flexDirection: 'row'
    },
    button: {
        backgroundColor: '#6EB1FF',
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 30,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    iconSize: {
        width: 28,
        height: 25
    },

    inputLink: {
        height: 50,
        backgroundColor: '#ffffff',
        borderColor: '#ece7e7',
        borderWidth: 1,
        marginTop: 30,
        paddingHorizontal: 10,
        borderRadius: 10,
        marginBottom: 10,
        textTransform: 'lowercase'
    },
    linkText: {
        color: '#1b4080',
        textDecorationLine: 'underline',
        marginTop: 10,
        fontSize: 16,
        textTransform: 'lowercase'

    },

});
export default EditPost;
