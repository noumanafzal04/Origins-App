import React, {useContext, useState} from "react";
import {Alert, Image, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from '../../../styles/StyleSheet';
import {BASE_URL, SITE_URL} from "../../../config";
import axios from "axios";
import NavigationService from "../../../navigation/NavigationService";
import navigationService from "../../../navigation/NavigationService";
import ErrorModal from "../../../components/modals/ErrorModal";
import {useRoute} from "@react-navigation/native";
import {Keyboard} from "react-native";

const AddComment = ({navigation}) => {

    const route = useRoute();
    const {topic, userData, userInfo,forum} = route.params;

    const lineHeight = 20;
    const postLines = 3;
    const postHeight = lineHeight * postLines;
    const [errors, setErrors] = useState({});
    const [comment, setComment] = useState('');

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };


    const handleCreate = () => {

        let newErrors = {};

        if (!comment.trim()) {
            newErrors.comment = 'Description is required';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            setComment('');
            const formData = new FormData();

            formData.append('topic_id', topic.id);
            formData.append('comment', comment);

            axios
                .post(
                    `${BASE_URL}/topicComments/store`,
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
                        console.log(res.data);

                        setTimeout(() => {
                            NavigationService.navigate('TopicDetail', {topic, userData,forum});
                        }, 500);

                        setComment('');
                    }
                })
                .catch(error => {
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
            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20, appStyle.marginTopIosForBackBtn]}>
                <View style={[appStyle.dFlexJS]}>
                    <TouchableOpacity
                        onPress={() => NavigationService.navigate('TopicDetail', {topic, userData,forum})}
                    >
                        <Image
                            source={require('../../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Add Comment</Text>
                </View>
            </View>

            <ScrollView style={appStyle.flex}  keyboardShouldPersistTaps="handled">
                <View style={appStyle.px20}>
                    <View style={[appStyle.postDescription, appStyle.mt20]}>
                        <View style={styles.left}>
                            <View style={appStyle.postUserView}>
                                <Image
                                    style={appStyle.postUser}
                                    source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                    resizeMode="cover"
                                />
                            </View>
                            <View style={{marginLeft: 10}}>
                                <Text style={appStyle.userName}>{userData.user_name}</Text>
                            </View>
                        </View>

                        <View style={styles.descriptionTextView}>
                            <TextInput
                                style={[appStyle.descriptionText, {height: postHeight}]}
                                placeholder="Type here..."
                                placeholderTextColor="#898989"
                                autoCapitalize="none"
                                keyboardType="default"
                                textAlignVertical='top'
                                multiline
                                value={comment}
                                onChangeText={setComment}
                            />
                        </View>


                        <View style={[appStyle.dFlexJB, {paddingTop: 25}]}>
                            <View style={styles.left}>
                            </View>
                            <View style={styles.right}>
                                <TouchableOpacity
                                    onPress={handleCreate}
                                >
                                    <View style={styles.button}>
                                        <Text style={styles.buttonText}>Send</Text>
                                    </View>
                                </TouchableOpacity>

                            </View>
                        </View>

                    </View>
                </View>
            </ScrollView>


        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: '#ffffff',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },
    left: {
        flexDirection: 'row',
    },
    descriptionTextView: {
        marginTop: 10,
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
        height: 24
    },

});
export default AddComment;
