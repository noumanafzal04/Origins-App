import React, {useState} from "react";
import {Alert, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import ImagePicker from "react-native-image-crop-picker";
import axios from "axios";
import {BASE_URL, SITE_URL} from "../../config";
import NavigationService from "../../navigation/NavigationService";
import ErrorModal from "../../components/modals/ErrorModal";
import SmallLoader from "../../components/loader/SmallLoader";
import styleSheet from "../../styles/StyleSheet";

const CreateTopic = ({navigation, route}) => {
    const {userData, forumId, userInfo} = route.params;

    const lineHeight = 18;
    const nameLines = 2;
    const descriptionLines = 7;
    const nameHeight = lineHeight * nameLines;
    const descriptionHeight = lineHeight * descriptionLines;
    const [isLoading, setIsLoading] = useState(false);

    const [errors, setErrors] = useState({});

    const [name, setName] = useState('');
    const [topicForumId, setTopicForumId] = useState('');
    const [description, setDescription] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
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

    // const handleSelectImage = () => {
    //     const options = {
    //         mediaType: "photo",
    //         multiple: false,
    //     };
    //
    //     ImagePicker.openPicker(options)
    //         .then((image) => {
    //             setSelectedImage({
    //                 uri: image.path,
    //                 type: image.mime,
    //                 extension: image.mime.split("/")[1],
    //             });
    //         })
    //         .catch((error) => {
    //             console.log("ImagePicker Error: ", error);
    //         });
    // };


    const handleSelectImage = () => {
        const options = {
            mediaType: 'photo',
            cropping: true,  // Enable cropping
            compressImageMaxWidth: 800,
            compressImageMaxHeight: 800,
            compressImageQuality: 0.8,
        };

        ImagePicker.openPicker(options)
            .then((image) => {
                const fileExtension = image.path.split('.').pop();
                const fileSizeInMB = image.size / (1024 * 1024); // Convert bytes to MB

                if (fileSizeInMB > 5) {
                    console.log('Image size exceeds 5 MB');
                    openErrorModal('Selected image exceeds the maximum size of 5 MB. Please choose a smaller image.');
                } else {
                    setSelectedImage({
                        uri: image.path,
                        type: image.mime,
                        extension: fileExtension,
                    });
                }
            })
            .catch((error) => {
                if (error.message.includes('User cancelled')) {
                    console.log('User cancelled image picker');
                } else {
                    console.log('ImagePicker Error: ', error);
                }
            });
    };


    const openCameraAndCaptureImage = () => {
        if (selectedImage) {
            Alert.alert(
                'Replace Image',
                'Do you want to replace the existing image with a captured image?',
                [
                    {
                        text: 'Cancel',
                        onPress: () => console.log('Cancel Pressed'),
                        style: 'cancel',
                    },
                    {
                        text: 'Capture Image',
                        onPress: () => {
                            captureImage();
                        },
                    },
                ],
                {cancelable: false}
            );
        } else {
            captureImage();
        }
    };

    const captureImage = () => {
        ImagePicker.openCamera({
            width: 300,
            height: 400,
            cropping: true,
        }).then(image => {
            setSelectedImage({
                uri: image.path,
                type: 'image',
                extension: image.mime.split('/')[1],
            });
        }).catch(error => {
            console.log('ImagePicker Error: ', error);
        });
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
    };

    const handleCreate = () => {

        let newErrors = {};

        if (!name.trim()) {
            newErrors.name = 'Topic name is required';
        }

        // if (!description.trim()) {
        //     newErrors.description = 'Description is required';
        // }

        // if (selectedImage === null) {
        //     newErrors.media = 'Please select Media file or Capture';
        // }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            setIsLoading(true);
            const formData = new FormData();

            if (selectedImage !== null) {
                formData.append('media', {
                    uri: selectedImage.uri,
                    type: selectedImage.type,
                    name: `photo.${selectedImage.extension}`,
                });
            }

            formData.append('forum_id', forumId);
            formData.append('name', name);
            formData.append('description', description);

            axios
                .post(
                    `${BASE_URL}/topic/store`,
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

                        setTopicForumId(forumId);

                        setName('');
                        setDescription('');
                        setSelectedImage(null);

                        // setTimeout(() => {
                        //     Alert.alert("Topic Created Successfully");
                        //     NavigationService.navigate('ForumDetail', {forumId});
                        // }, 800);


                        setTimeout(
                            function () {
                                setIsLoading(false);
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
                            console.log(errorMessages);
                            setIsLoading(false);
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
                        onPress={() =>
                            NavigationService.navigate('ForumDetail', {forumId})
                        }
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Add Topic</Text>
                </View>
                <View style={[appStyle.dFlexJE]}>
                    <TouchableOpacity
                        onPress={() =>
                            NavigationService.navigate('ForumDetail', {forumId})
                        }
                    >
                        <Text style={appStyle.pageHeading2}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView style={appStyle.flex}>
                <View style={appStyle.px20}>

                    <View style={[appStyle.mt20, styles.addTopic, {paddingHorizontal: 15}]}>

                        <View style={[styles.left, {marginTop: 10}]}>
                            <View style={appStyle.postUserView}>
                                <Image
                                    style={appStyle.postUser}
                                    source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                    resizeMode="cover"
                                />
                            </View>
                            <View style={{marginLeft: 10}}>
                                <Text style={appStyle.userName}>{userData?.user_name ?? ''}</Text>
                            </View>
                        </View>


                        <View style={[styles.descriptionTextView]}>
                            <TextInput
                                style={[appStyle.descriptionText, {fontSize: 14,paddingTop: 18,paddingBottom: 18}]}
                                placeholder="Enter your Topic Title"
                                placeholderTextColor="#898989"
                                autoCapitalize="none"
                                keyboardType="default"
                                // textAlignVertical='top'
                                multiline
                                value={name}
                                onChangeText={setName}
                            />
                        </View>

                    </View>

                    {errors.name &&
                        <Text style={[appStyle.errorText, {marginTop: 5, marginLeft: 5}]}>{errors.name}</Text>}


                    {/*<View style={styles.button}>*/}

                    {/*    <TouchableOpacity*/}
                    {/*        onPress={handleCreate}*/}
                    {/*        style={appStyle.btnPrimaryMd}*/}
                    {/*    >*/}
                    {/*        <Text style={appStyle.btnTextWhite}>Create Topic</Text>*/}
                    {/*    </TouchableOpacity>*/}

                    {/*</View>*/}

                    <View style={[styles.postDescription, appStyle.mt20]}>
                        <View style={styles.descriptionTextView}>
                            <TextInput
                                style={[appStyle.descriptionText, {height: descriptionHeight}]}
                                placeholder="Enter your Topic Description"
                                placeholderTextColor="#898989"
                                autoCapitalize="none"
                                textAlignVertical='top'
                                keyboardType="default"
                                multiline
                                value={description}
                                onChangeText={setDescription}
                            />

                            {errors.description && <Text style={appStyle.errorText}>{errors.description}</Text>}
                            {errors.media && <Text style={appStyle.errorText}>{errors.media}</Text>}

                        </View>

                        {selectedImage && (
                            <View style={styles.mediaContainer}>
                                <Image
                                    source={{uri: selectedImage.uri}}
                                    style={styles.media}
                                />
                                <TouchableOpacity
                                    style={styles.removeIcon}
                                    onPress={handleRemoveImage}
                                >
                                    <Text style={styles.removeText}>❌</Text>
                                </TouchableOpacity>
                            </View>
                        )}


                        <View style={[appStyle.dFlexJB, {paddingTop: 25}]}>
                            <View style={styles.left}>
                                <View style={styles.iconsView}>
                                    <TouchableOpacity onPress={handleSelectImage}>
                                        <Image
                                            style={styles.iconSize}
                                            source={require('../../assets/images/attach.png')}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.iconsView}>
                                    <TouchableOpacity onPress={openCameraAndCaptureImage}>
                                        <Image
                                            style={styles.iconSize}
                                            source={require('../../assets/images/camera.png')}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <View style={styles.right}>
                                <View style={styles.button}>

                                    <TouchableOpacity
                                        onPress={handleCreate}
                                        style={appStyle.btnPrimaryMd}
                                    >
                                        <Text style={appStyle.btnTextWhite}>Add</Text>
                                    </TouchableOpacity>

                                </View>
                            </View>
                        </View>


                    </View>


                </View>
            </ScrollView>


            <Modal
                transparent={true}
                visible={isModalVisible}
                animationType="slide"
                style={styles.modal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.title}>Topic Created</Text>
                        <Text style={styles.message}>Topic Created Successfully.</Text>
                        <TouchableOpacity

                            onPress={() => {
                                handleCloseModal();
                                NavigationService.navigate('ForumDetail', {forumId: topicForumId})
                            }}

                            // onPress={handleCloseModal}
                            style={styles.closeButton}>
                            <Text style={styles.closeButtonText}>OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 10,
        paddingBottom: 30,
        backgroundColor: '#ffffff',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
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
        marginTop: 20
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    iconSize: {
        width: 28,
        height: 24
    },
    mediaContainer: {
        position: 'relative',
        marginRight: 8,
        marginBottom: 2,
        paddingVertical: 10,
        marginTop: 10
    },
    media: {
        width: '100%',
        height: 155
    },
    removeIcon: {
        position: 'absolute',
        top: 2,
        right: -5
    },
    addTopic: {
        backgroundColor: '#F7F7F7',
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 10,
    },
    removeText: {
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
    },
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
    postDescription: {
        backgroundColor: '#F7F7F7',
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 10,
        // height:470,
        padding: 20,
    },
});

export default CreateTopic;
