import React, {useContext, useState} from "react";
import {Alert, Image, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import * as ImagePicker from "react-native-image-picker";
import axios from "axios";
import {BASE_URL, SITE_URL} from "../../config";
import {AuthContext} from "../../context/AuthContext";
import ErrorModal from "../../components/modals/ErrorModal";
import NavigationService from "../../navigation/NavigationService";
import SmallLoader from "../../components/loader/SmallLoader";
import SuccessModal from "../../components/modals/SuccessModal";
import {KeyboardAwareScrollView} from "react-native-keyboard-aware-scroll-view";
import {useFocusEffect} from "@react-navigation/native";
import {GetEventTopics} from "./topics/services/GetEventTopics";

const EditPostForum = ({navigation, route}) => {

    const {postId} = route.params;


    const lineHeight = 20;
    const numberOfLines = 7;
    const inputHeight = lineHeight * numberOfLines;

    const {userInfo} = useContext(AuthContext);
    const [errors, setErrors] = useState({});
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const [selectedImage, setSelectedImage] = useState(null);
    const [imageExtension, setImageExtension] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const [forum, setForum] = useState([]);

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

    const handleShowModal = () => {
        setIsModalVisible(true);
    };

    const handleCloseModal = () => {
        setIsModalVisible(false);
    };

    useFocusEffect(
        React.useCallback(() => {
            if (userInfo && postId) {
                getForumDetail();
            }
        }, [userInfo, postId])
    );

    const getForumDetail = async () => {
        try {
            const response = await fetch(BASE_URL + `/forum/get/${postId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    const forumData = result.data[0];
                    setForum(forumData);
                    setTitle(forumData.title);
                    setDescription(forumData.description);
                }
            }
        } catch (error) {
            openErrorModal('Something went wrong please try again.!');
        }
    };



    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }

    const selectImageFromGallery = () => {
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
                setSelectedImage(response.assets[0]?.uri);
                setImageExtension(fileExtension);
            } else {
                console.log('Unknown response from image picker:', response);
            }
        });
    };

    const handleCreate = () => {
        let newErrors = {};

        if (!title.trim()) {
            newErrors.title = 'Title is required';
        }

        if (!description.trim()) {
            newErrors.description = 'Description is required';
        }

        // if (!selectedImage) {
        //     newErrors.image = 'Thumbnail is required';
        // }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            setIsLoading(true);

            const formData = new FormData();

            // console.log(selectedImage);

            // return

            if (selectedImage) {
                formData.append('thumbnail', {
                    uri: selectedImage,
                    type: `image/${imageExtension}`,
                    name: `photo.${imageExtension}`,
                });
            }

            formData.append('title', title);
            formData.append('description', description);

            axios
                .post(
                    `${BASE_URL}/forum/update/${postId}`,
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

                        setTitle('');
                        setDescription('');
                        setSelectedImage(null)

                        setTimeout(
                            function () {
                                setIsLoading(false);
                                setSuccessTitle('Forum Updated');
                                setSuccessMessage('You have successfully update this forum.')
                                handleShowModal();
                                // NavigationService.navigate('HomeIndex');
                            }, 500
                        )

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
            setIsLoading(false);
            console.log('Form has errors. Please fix them.');
            return false;
        }
    };


    return (
        <View style={[styles.container]}>
            {isLoading && <SmallLoader/>}

            <View style={[appStyle.dFlexJB, appStyle.ps20, appStyle.px20, appStyle.marginTopIosForBackBtn]}>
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
                    <Text style={appStyle.pageHeading1}>Update Forum</Text>
                </View>
                <View style={[appStyle.dFlexJE]}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Text style={appStyle.pageHeading2}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <KeyboardAwareScrollView
                keyboardShouldPersistTaps="handled"
                style={{flex: 1}}
                contentContainerStyle={styles.container}
                resetScrollToCoords={{x: 0, y: 0}}
                scrollEnabled={true}
                extraHeight={Platform.OS === 'ios' ? 60 : 0}
            >
                <ScrollView style={[appStyle.flex, appStyle.px20]} keyboardShouldPersistTaps="handled">
                    <View style={[appStyle.formGroup, {marginTop: 10}]}>
                        <Text style={[appStyle.label]}>Thumbnail</Text>
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                            <View style={styles.addPicture}>
                            </View>
                            <TouchableOpacity
                                style={styles.addPictureIcon}
                                onPress={selectImageFromGallery}
                            >
                                {selectedImage ? (
                                    <>
                                        <Image
                                            source={{uri: selectedImage}}
                                            style={{width: 60, height: 60,marginBottom: 5}}
                                        />
                                        <Text style={styles.pictureText}>Update <Text
                                            style={[styles.pictureText, styles.thumbText]}>Thumbnail</Text></Text>
                                    </>
                                ) : (
                                    <>
                                        <Image
                                            source={{uri: `${SITE_URL}${forum.thumbnail}`}}
                                            resizeMode="cover"
                                            style={{width: 60, height: 60,marginBottom: 5}}/>
                                        <Text style={styles.pictureText}>Update <Text
                                            style={[styles.pictureText, styles.thumbText]}>Thumbnail</Text></Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                        {errors.image && <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.image}</Text>}
                    </View>

                    <View style={appStyle.formGroup}>
                        <Text style={appStyle.label}>Forum Title <Text style={{color: "#ff0000"}}>*</Text></Text>
                        <TextInput
                            style={[appStyle.input]}
                            placeholder="Add Forum Title"
                            placeholderTextColor="#898989"
                            autoCapitalize="none"
                            keyboardType="default"
                            value={title}
                            onChangeText={setTitle}
                        />
                        {errors.title && <Text style={[appStyle.errorText, {marginTop: 5}]}>{errors.title}</Text>}
                    </View>

                    <View style={appStyle.formGroup}>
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
                </ScrollView>

                <View style={[styles.createEvent, appStyle.px20, appStyle.ps20]}>
                    <TouchableOpacity
                        onPress={handleCreate}
                        style={appStyle.btnPrimary}
                    >
                        <Text style={appStyle.btnTextWhite}>Update Forum</Text>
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
        paddingBottom: 20,
        paddingTop: 10,
        backgroundColor: '#ffffff',
    },
    image: {},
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
    createEvent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    }


});
export default EditPostForum;