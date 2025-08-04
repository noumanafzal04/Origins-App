import React, {useEffect, useRef, useState} from "react";
import {Image, ScrollView, StyleSheet, Text, TouchableOpacity, Dimensions, View, Switch, TextInput} from 'react-native';
import appStyle from '../../../styles/StyleSheet';
import Modal from 'react-native-modal';
import {useFocusEffect, useRoute} from "@react-navigation/native";
import axios from "axios";
import {BASE_URL, SITE_URL} from "../../../config";
import NavigationService from "../../../navigation/NavigationService";
import ErrorModal from "../../../components/modals/ErrorModal";
import navigationService from "../../../navigation/NavigationService";
import ReportOrBlockProfileModal from "../../../components/ReportOrBlockProfileModal";

const ViewThreads = ({navigation}) => {
    const route = useRoute();
    const {topic, userData, userInfo, comment, forum} = route.params;
    const [errors, setErrors] = useState({});
    const [threads, setThreads] = useState([]);

    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isReportOrBlockProfileModal, setIsReportOrBlockProfileModal] = useState(false);

    const [selectedPostId, setSelectedPostId] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [deletedID, setDeletedId] = useState(null);
    const [deletedPostType, setDeletedPostType] = useState('');
    const [isTypeComment, setIsTypeComment] = useState('');


    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isModal2Visible, setIsModal2Visible] = useState(false);
    const [reportModalVisible, setReportModalVisible] = useState(false);
    const [isEnabled, setIsEnabled] = useState(false);

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');


    const lineHeight = 20;
    const reportLines = 6;
    const reportTextHeight = lineHeight * reportLines;
    const toggleSwitch = () => setIsEnabled(previousState => !previousState);
    const itemRef = useRef(null);

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const openModal = () => {
        setIsModalVisible(true);
    }
    const openReportModal = () => {
        setReportModalVisible(true);
        setIsModal2Visible(false);
    }
    const openModal2 = (event) => {
        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 30});
        setIsModal2Visible(true);
    }
    const closeModal = () => {
        setIsModalVisible(false);
    }
    const closeModal2 = () => {
        setIsModal2Visible(false);
    }
    const closeRepostModal = () => {
        setReportModalVisible(false);
    }


    const openReportOrBlockProfileModal = (event, postId, userId) => {
        const {nativeEvent: {pageY}} = event;
        setSelectedModalPosition({x: 0, y: pageY - 10});
        setSelectedPostId(postId);
        setSelectedUserId(userId);
        setIsReportOrBlockProfileModal(true);
    }
    const closeReportOrBlockProfileModal = () => {
        setIsReportOrBlockProfileModal(false);
    }

    useFocusEffect(
        React.useCallback(() => {
            getCommentThreads();
        }, [userInfo, topic.id, comment.id])
    );


    useEffect(() => {
        if (deletedID || deletedPostType) {

            setTimeout(() => {
                NavigationService.navigate('TopicDetail', {topic, userData, forum});
            }, 500);

            setDeletedId(null);
            setDeletedPostType('');
        }
    }, [deletedID, deletedPostType]);


    const getCommentThreads = async () => {
        // setIsLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/topicComments/getThread/${comment.id}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();

                if (result && result.data) {
                    const sortedThreads = result.data.sort((a, b) => {
                        return new Date(b.created_at) - new Date(a.created_at); // Assuming 'created_at' is a valid date string
                    });
                    setThreads(sortedThreads);
                }

                // if (result && result.data) {
                //     console.log("setThreads");
                //     console.log(result.data);
                //     setThreads(result.data);
                // }
            }
            // setIsLoading(false);
        } catch (error) {
            // setIsLoading(false);

            openErrorModal('Something went wrong please try again.!');
        }
    };

    const calculateTimeAgo = (createdAt) => {
        const currentDate = new Date();
        const seconds = Math.floor((currentDate.getTime() - new Date(createdAt).getTime()) / 1000);

        if (seconds < 60) {
            return 'just now';
        } else if (seconds < 3600) {
            return `${Math.floor(seconds / 60)}m ago`;
        } else if (seconds < 86400) {
            return `${Math.floor(seconds / 3600)}h ago`;
        } else if (seconds < 2592000) {
            return `${Math.floor(seconds / 86400)}d ago`;
        } else if (seconds < 31536000) {
            return `${Math.floor(seconds / 2592000)}mo ago`;
        } else {
            return `${Math.floor(seconds / 31536000)}y ago`;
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
                        // onPress={() => navigation.navigate('HomeIndex')}
                        onPress={() => NavigationService.navigate('TopicDetail', {topic, userData, forum})}

                    >
                        <Image
                            source={require('../../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Thread</Text>
                </View>
            </View>

            <ScrollView style={appStyle.flex}>
                <View style={[appStyle.ps20, {backgroundColor: '#F7F7F7'}]}>
                    <View style={appStyle.px20}>
                        <View style={styles.threadSec1}>
                            <View style={[appStyle.dFlexJB]}>
                                <View style={styles.left}>
                                    <TouchableOpacity>
                                        <Image
                                            style={{width: 45, height: 45, borderRadius: 50}}
                                            source={{uri: `${SITE_URL}${comment.user[0].profile_picture}`}}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                    <View style={{display: 'flex', marginLeft: 10}}>
                                        <Text style={appStyle.homeHeading1}>{comment.user[0].user_name}</Text>
                                        <Text style={{
                                            color: '#aba3a3',
                                            fontSize: 17
                                        }}>{calculateTimeAgo(comment.created_at)}</Text>
                                    </View>
                                </View>
                                <View style={styles.right}>
                                    <View style={styles.centerView}>
                                        {/*<TouchableOpacity>*/}
                                        {/*    <Image*/}
                                        {/*        style={{width: 25, height: 20}}*/}
                                        {/*        source={require('../../../assets/images/heart.png')}*/}
                                        {/*        resizeMode="cover"*/}
                                        {/*    />*/}
                                        {/*</TouchableOpacity>*/}
                                        {/*<Text style={[appStyle.ml5, {color: '#aba3a3', fontSize: 17}]}>29</Text>*/}
                                        {/*<TouchableOpacity>*/}
                                        {/*    <Image*/}
                                        {/*        style={[appStyle.ml5, appStyle.mt5, {width: 30, height: 25}]}*/}
                                        {/*        source={require('../../../assets/images/pinned-push.png')}*/}
                                        {/*        resizeMode="cover"*/}
                                        {/*    />*/}
                                        {/*</TouchableOpacity>*/}


                                        {(userInfo.user.id !== comment.created_by) && (
                                            <TouchableOpacity
                                                onPress={(event) => openReportOrBlockProfileModal(event, comment.id, comment.created_by)}
                                            >
                                                <Image
                                                    style={{width: 23, height: 33}}
                                                    source={require('../../../assets/images/three-dots.png')}
                                                    resizeMode="contain"
                                                />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            </View>

                            <Text style={[appStyle.paraText, appStyle.pt10]}>
                                {comment.comment}
                            </Text>
                        </View>
                        <Modal
                            transparent={true}
                            visible={isModalVisible}
                            onBackdropPress={closeModal}
                            style={[styles.modalOpen]}
                        >
                            <View style={styles.modalContainer}>
                                <View style={[appStyle.dFlexJS, appStyle.ps10]}>
                                    <Image
                                        style={{width: 25, height: 25}}
                                        source={require('../../../assets/images/report.png')}
                                        resizeMode="cover"
                                    />
                                    <Text style={[styles.heading3, appStyle.ml15]}>Report</Text>
                                </View>

                                <View style={appStyle.bottomBorder}></View>

                                <View style={[appStyle.dFlexJS, appStyle.ps10]}>
                                    <View>
                                        <Text style={[styles.heading3]}>Notifications</Text>
                                    </View>
                                    <View style={appStyle.ml10}>
                                        <Switch
                                            trackColor={{false: '#767577', true: '#81b0ff'}}
                                            thumbColor={isEnabled ? '#f5dd4b' : '#f4f3f4'}
                                            ios_backgroundColor="#3e3e3e"
                                            onValueChange={toggleSwitch}
                                            value={isEnabled}
                                        />
                                    </View>
                                </View>

                            </View>
                        </Modal>
                    </View>
                </View>

                {
                    threads?.length > 0 && (
                        threads.map((thread, index) => (
                            <View key={index}
                                  style={[appStyle.px20, appStyle.ps20, styles.bottomBorder, {position: 'relative'}]}>
                                <View style={[appStyle.dFlexJB]}>
                                    <View style={styles.left}>
                                        <TouchableOpacity>
                                            <Image
                                                style={{width: 45, height: 45, borderRadius: 50}}
                                                source={{uri: `${SITE_URL}${thread.user[0].profile_picture}`}}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                        <View style={{display: 'flex', marginLeft: 10}}>
                                            <Text style={appStyle.homeHeading1}>{thread.user[0].user_name}</Text>
                                            <Text style={{
                                                color: '#aba3a3',
                                                fontSize: 17
                                            }}>{calculateTimeAgo(thread.created_at)}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.right}>
                                        <View style={styles.centerView}>

                                            {(userInfo.user.id !== thread.created_by) && (
                                                <TouchableOpacity
                                                    onPress={(event) => openReportOrBlockProfileModal(event, thread.id, thread.created_by)}
                                                >
                                                    <Image
                                                        style={{width: 23, height: 33}}
                                                        source={require('../../../assets/images/three-dots.png')}
                                                        resizeMode="contain"
                                                    />
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </View>
                                </View>
                                <Text style={[appStyle.paraText, appStyle.ps10]}>
                                    {thread.comment}
                                </Text>
                                <View style={[appStyle.dFlex]}>
                                    {/*<Image*/}
                                    {/*    style={{width: 25, height: 20}}*/}
                                    {/*    source={require('../../../assets/images/heart.png')}*/}
                                    {/*    resizeMode="cover"*/}
                                    {/*/>*/}
                                    {/*<Text style={[appStyle.paraText, appStyle.ml10]}>29</Text>*/}
                                </View>
                            </View>

                        ))
                    )
                }

                <Modal
                    transparent={true}
                    visible={isModal2Visible}
                    onBackdropPress={closeModal2}
                    style={[styles.modalOpen2, {top: selectedModalPosition.y}]}
                >
                    <View style={styles.modalContainer}>
                        <TouchableOpacity style={[appStyle.dFlexJS, appStyle.ps10]} onPress={openReportModal}>
                            <Image
                                style={{width: 25, height: 25}}
                                source={require('../../../assets/images/report.png')}
                                resizeMode="cover"
                            />
                            <Text style={[styles.heading3, appStyle.ml15]}>Report</Text>
                        </TouchableOpacity>
                    </View>
                </Modal>

                <Modal
                    transparent={true}
                    visible={reportModalVisible}
                    onRequestClose={closeRepostModal}
                    style={{margin: 0}}
                >
                    <View style={styles.modalContainer1}>
                        <View style={styles.modalContent1}>
                            <View style={appStyle.centerView}>
                                <Image
                                    style={{width: 35, height: 35}}
                                    source={require('../../../assets/images/report.png')}
                                    resizeMode="cover"
                                />
                                <Text style={[styles.heading3]}>Report</Text>
                                <Text style={{color: '#898989', fontSize: 16, fontWeight: '400', marginVertical: 10}}>Are
                                    you sure you want to Report this?</Text>
                                <View style={appStyle.reportTextFieldView}>
                                    <TextInput
                                        style={[appStyle.reportTextField, {height: reportTextHeight}]}
                                        placeholder="Text"
                                        placeholderTextColor="#898989"
                                        autoCapitalize="none"
                                        keyboardType="default"
                                        textAlignVertical='top'
                                        multiline
                                    />
                                </View>
                                <View style={[appStyle.px10, appStyle.btnGroup]}>

                                    <TouchableOpacity
                                        onPress={closeRepostModal}
                                        style={[appStyle.btnPrimaryOutline, appStyle.w50, appStyle.mr5]}
                                    >
                                        <Text style={[appStyle.btnTextPrimary, {color: '#6EB1FF'}]}>
                                            Cancel
                                        </Text>

                                    </TouchableOpacity>

                                    <TouchableOpacity style={[appStyle.btnPrimary, appStyle.w50, appStyle.mx0]}
                                    >
                                        <Text style={[appStyle.btnTextWhite]}>
                                            Submit
                                        </Text>

                                    </TouchableOpacity>
                                </View>

                            </View>
                        </View>
                    </View>
                </Modal>


            </ScrollView>


            <View style={[appStyle.px20, appStyle.ps20]}>
                <View style={[styles.centerView]}>
                    <View style={{flex: 0.2}}>
                        <View style={appStyle.forumUserView1}>
                            <Image
                                style={appStyle.forumUser1}
                                source={{uri: `${SITE_URL}${userData.profile_picture}`}}
                                resizeMode="cover"
                            />
                        </View>
                    </View>
                    <View style={{flex: 0.8}}>
                        <TouchableOpacity
                            onPress={() => navigationService.navigate('AddThread', {
                                topic,
                                userData,
                                userInfo,
                                comment
                            })}
                        >
                            <View style={[appStyle.dFlexJB, appStyle.searchBack]}>
                                <View style={appStyle.dFlexJS}>
                                    <Text style={[appStyle.paraText, {paddingVertical: 12}]}>Reply in thread</Text>
                                </View>
                                <View style={appStyle.dFlexJE}>
                                    {/*<Image*/}
                                    {/*    style={[appStyle.forumUser, {marginRight: -10}]}*/}
                                    {/*    source={require('../../../assets/images/Send.png')}*/}
                                    {/*    resizeMode="cover"*/}
                                    {/*/>*/}
                                </View>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
                {/*<View style={appStyle.dFlex}>*/}
                {/*    <View style={[styles.footerLeft]}>*/}
                {/*        <TouchableOpacity*/}
                {/*            style={appStyle.btnPrimary}*/}
                {/*        >*/}
                {/*            <Text style={appStyle.btnTextWhite}>Join Event</Text>*/}
                {/*        </TouchableOpacity>*/}
                {/*    </View>*/}
                {/*    <View style={[styles.footerRight]}>*/}
                {/*        <View style={[styles.centerView,appStyle.pt10]}>*/}
                {/*            <TouchableOpacity>*/}
                {/*                <Image*/}
                {/*                    style={{width: 24, height: 23}}*/}
                {/*                    source={require('../../../assets/images/share.png')}*/}
                {/*                    resizeMode="cover"*/}
                {/*                />*/}
                {/*            </TouchableOpacity>*/}
                {/*            <TouchableOpacity>*/}
                {/*                <Image*/}
                {/*                    style={{width: 25, height: 30, marginLeft: 20}}*/}
                {/*                    source={require('../../../assets/images/save.png')}*/}
                {/*                    resizeMode="cover"*/}
                {/*                />*/}
                {/*            </TouchableOpacity>*/}
                {/*        </View>*/}
                {/*    </View>*/}
                {/*</View>*/}
            </View>

            <ReportOrBlockProfileModal
                isVisible={isReportOrBlockProfileModal}
                closeModal={closeReportOrBlockProfileModal}
                selectedModalPosition={selectedModalPosition}
                postId={selectedPostId}
                postType="comment"
                blockUserID={selectedUserId}
                setDeletedId={setDeletedId}
                setDeletedPostType={setDeletedPostType}
            />

        </View>
    );
}

const {width, height} = Dimensions.get('window');
const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 10,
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
    footerLeft: {
        flex: 0.7,
        marginRight: 5,
    },
    footerRight: {
        flex: 0.3
    },
    centerView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },

    imgUser: {
        width: 45,
        height: 45,
        borderRadius: 50,
    },
    threadSec1: {
        position: 'relative',
        borderWidth: 1,
        borderColor: '#E2E2E2',
        backgroundColor: '#fff',
        borderRadius: 20,
        paddingHorizontal: 20,
        paddingVertical: 20,
    },
    bottomBorder: {
        borderBottomWidth: 1.5,
        borderColor: '#cbc8c8',
    },
    modalOpen: {
        display: 'flex',
        top: '13%',
        left: '35%',
        position: 'absolute',

    },
    modalOpen2: {
        position: 'absolute',
        justifyContent: 'center',
        left: '35%',
        width: 200,
        // alignItems: 'center',
    },
    modalContainer: {
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 20,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.25,
        shadowRadius: 10.00,
        elevation: 30
    },
    heading3: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '800',
    },
    modalContainer1: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        paddingHorizontal: 10,
        // height: 300,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    modalContent1: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 25,
    },

});
export default ViewThreads;
