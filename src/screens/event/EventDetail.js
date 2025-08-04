import React, {useContext, useEffect, useState} from "react";
import {Dimensions, Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Swiper from 'react-native-swiper'
import appStyle from '../../styles/StyleSheet';
import NavigationService from "../../navigation/NavigationService";
import navigationService from "../../navigation/NavigationService";
import {BASE_URL, SITE_URL} from "../../config";
import ErrorModal from "../../components/modals/ErrorModal";
import {useFocusEffect} from "@react-navigation/native";
import {AuthContext} from "../../context/AuthContext";
import {joinEvent} from "./services/JoinEvent";
import SuggestedEvents from "../home/partials/SuggestedEvents";
import SmallLoader from "../../components/loader/SmallLoader";

const EventDetail = ({navigation, route}) => {
    const {userInfo} = useContext(AuthContext);
    const [eventDetails, setEventDetails] = useState({});
    const {eventId} = route.params;

    const [eventParticipants, setEventParticipants] = useState([]);
    const [isParticipant, setIsParticipant] = useState(false);
    const [sendJoinedRequest, setSendJoinedRequest] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [events, setEvents] = useState([]);

    const [showFullText, setShowFullText] = useState(false);
    const maxLength = 200;

    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');


    const toggleFullText = () => {
        setShowFullText(!showFullText);
    };


    const handleModalClose = () => {
        setErrorModalVisible(false);
    };
    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    useEffect(() => {
        eventDetail();
    }, [eventId]);


    useFocusEffect(
        React.useCallback(() => {
            if (userInfo && eventId) {
                getEventParticipants();
                fetchSimilarEvents();
            }
        }, [userInfo, eventId])
    );

    const getEventParticipants = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(BASE_URL + `/eventParticipants/getEventParticipants/${eventId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                setIsLoading(false);

                const result = await response.json();
                if (result && result.data) {
                    setIsLoading(false);
                    const participants = result.data;
                    const currentUserIndex = participants.findIndex(participant => participant.user_id === userInfo.user.id);

                    if (currentUserIndex !== -1) {
                        const currentUser = participants.splice(currentUserIndex, 1)[0];
                        setEventParticipants([currentUser, ...participants]);
                        setIsParticipant(true);
                    } else {
                        setEventParticipants(participants);
                    }

                    // console.log(forumParticipants)
                }
            }
        } catch (error) {
            setIsLoading(false);

            openErrorModal('Something went wrong please try again.!');
        }
    };


    const fetchSimilarEvents = async () => {
        setIsLoading(true);

        try {

            const response = await fetch(BASE_URL + `/event/getSimilarEvents/${eventId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                setIsLoading(false);
                const result = await response.json();
                if (result && result.data) {
                    console.log(result.data)
                    // usePostStore.getState().setPosts(result.data);
                    setEvents(result.data);
                    setIsLoading(false);
                }

            }
        } catch (error) {
            setIsLoading(false);
            openErrorModal('Something went wrong to fetching Events please try again.!');
        }
    };

    const handleSendJoinedForumRequest = () => {
        joinEvent(eventId, userInfo, setSendJoinedRequest)
            .then(() => {
                setSendJoinedRequest(true);
                setTimeout(() => setSendJoinedRequest(false), 1000); // Delay resetting state to ensure re-render
                getEventParticipants();
            })
            .catch((error) => {
                openErrorModal(error.message);
            });
    };


    const eventDetail = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(BASE_URL + `/event/get/${eventId}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                // console.log(result)
                setIsLoading(false);
                if (result && result.data[0]) {
                    setEventDetails(result.data[0]);
                    setIsLoading(false);
                }
            }
        } catch (error) {
            setIsLoading(false);
            openErrorModal('Something went wrong please try again.!');
        }
    };

    const userName = eventDetails.user && eventDetails.user.length > 0 ? eventDetails.user[0].user_name : '';
    const userProfilePicture = eventDetails.user && eventDetails.user.length > 0 ? eventDetails.user[0].profile_picture : '';


    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const formattedMonth = (date.getMonth() + 1).toString().padStart(2, '0');
        const formattedDay = date.getDate().toString().padStart(2, '0');
        const formattedYear = date.getFullYear().toString();
        return `${formattedMonth}/${formattedDay}/${formattedYear}`;
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        return `${hours}:${minutes} ${ampm}`;
    };

    const startDate = eventDetails.start_time ? formatDate(eventDetails.start_time) : '';
    const startTime = eventDetails.start_time ? formatTime(eventDetails.start_time) : '';
    const endTime = eventDetails.end_time ? formatTime(eventDetails.end_time) : '';
    const images = eventDetails.thumbnail ? [eventDetails.thumbnail, ...(eventDetails.images || [])] : eventDetails.images || [];
    const handleChatView = () => {
        NavigationService.navigate('ChatView');
    }

    if (errorModalVisible) {
        return <ErrorModal
            isVisible={errorModalVisible}
            message={errorMessage}
            onClose={handleModalClose}
        />
    }

    const handleOpenLocation = (e, address) => {
        // const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
        Linking.openURL(url)
            .catch(err => console.error('Error opening Google Maps', err))

    }

    return (
        <View style={[styles.container]}>
            {isLoading && <SmallLoader/>}

            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.ps20]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        // onPress={() => navigation.goBack()}

                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Event Detail</Text>
                </View>
            </View>

            <ScrollView>
                <View style={styles.swiperContainer}>

                    <Swiper
                        style={styles.wrapper}
                        showsPagination={true}
                        dotColor={'#fff'}
                        dotStyle={styles.dots}
                        activeDotColor={'#6EB1FF'}
                        activeDotStyle={styles.activeDot}
                    >

                        {images.length > 0 && images.map((image, index) => (
                            <View style={styles.slide} key={index}>
                                <Image
                                    source={{uri: `${SITE_URL}${image}`}}
                                    style={styles.image}
                                    resizeMode="cover"
                                />
                            </View>
                        ))}

                    </Swiper>

                </View>

                <View style={styles.dateTimeView}>
                    <View style={styles.dateView}>
                        <Image
                            source={require('../../assets/images/calendar-c.png')}
                            resizeMode="contain"
                            style={styles.plusIconSmall}
                        />
                        <Text style={styles.dateTimeText}>
                            {startDate}
                        </Text>
                    </View>

                    <View style={styles.timeView}>
                        <Image
                            source={require('../../assets/images/clock-c.png')}
                            resizeMode="contain"
                            style={styles.plusIconSmall}
                        />
                        <Text style={styles.dateTimeText}>{startTime}-{endTime}</Text>
                    </View>
                </View>

                <View style={appStyle.px20}>
                    <Text style={[appStyle.pageDetailHeading2, appStyle.mb5]}>
                        {eventDetails.title}
                    </Text>

                    <View style={{paddingBottom: 10}}>
                        {eventDetails.description && (
                            <View>
                                <Text style={[appStyle.paraText, {
                                    color: '#00000080',
                                    fontWeight: '400',
                                    marginBottom: 2
                                }]}>
                                    {showFullText ? eventDetails.description : `${eventDetails.description.slice(0, maxLength)}`}
                                    {!showFullText && eventDetails.description.length > maxLength && '.'}
                                    {eventDetails.description.length > maxLength && (
                                        <Text onPress={toggleFullText} style={{color: '#6EB1FF', fontWeight: '600'}}>
                                            {showFullText ? ' Read Less' : ' Read More'}
                                        </Text>
                                    )}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={appStyle.px20}>
                    <View style={styles.membersView}>
                        <View style={[appStyle.dFlexJS, {flex: 1}]}>

                            <View style={{flex: 0.5}}>
                                <Text style={appStyle.label}>Hosted By</Text>
                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={() => {
                                        if (userInfo.user.id === eventDetails.created_by) {
                                            navigationService.navigate('Profile', {
                                                userId: userInfo.user.id,
                                                userInfo
                                            });
                                        } else {
                                            navigationService.navigate('ConnectionProfile', {
                                                userId: eventDetails.created_by,
                                                userInfo
                                            });
                                        }
                                    }}
                                >
                                    <View style={[appStyle.dFlex, {alignItems: "center"}]}>

                                        <Image
                                            style={styles.imgUser}
                                            source={{uri: `${SITE_URL}${userProfilePicture}`}}
                                            resizeMode="cover"
                                        />
                                        <Text style={styles.userName1}>
                                            {userName}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            </View>

                            <View style={{flex: 0.5}}>
                                {(
                                    eventParticipants?.length > 0 && (
                                        <View style={[appStyle.flex]}>
                                            <Text style={[appStyle.label, {marginTop: 4}]}>Interested</Text>
                                            <View style={[appStyle.dFlexJS, appStyle.alignItemCenter]}>
                                                <View
                                                    style={[appStyle.suggestedForumParticipantsMembers, {marginBottom: 10}]}>
                                                    {eventParticipants.slice(0, 3).map((participant, index) => (
                                                        <Image
                                                            key={participant.user_id}
                                                            style={appStyle[`suggestedMoreMembers${index}`]}
                                                            source={{uri: `${SITE_URL}${participant.user[0].profile_picture}`}}
                                                            resizeMode="cover"
                                                        />
                                                    ))}
                                                    <Text style={styles.userName}>
                                                        {eventParticipants?.length > 3 ? `+${eventParticipants.length - 3}` : ''}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    )
                                )}
                            </View>
                        </View>
                    </View>
                </View>

                <View style={[appStyle.px20]}>
                    <View style={[appStyle.dFlexJB, appStyle.borderBottom, appStyle.borderColorDark, appStyle.ps20]}>
                        <View style={[appStyle.px20, {
                            justifyContent: 'space-between',
                            flexDirection: "row",
                            position: "relative"
                        }]}>

                            <View style={[appStyle.dFlex, {flexDirection: "column"}]}>

                                <Text style={[appStyle.label, {marginBottom: 10}]}>Location</Text>

                                <TouchableOpacity onPress={(e) => handleOpenLocation(e, eventDetails.address)}
                                                  style={{flexDirection: "row", alignItems: "center"}}>
                                    <Image
                                        style={{width: 20, height: 25}}
                                        source={require('../../assets/icons/map.png')}
                                        resizeMode="contain"
                                    />
                                    <Text
                                        style={[appStyle.paraText, appStyle.ml10, {
                                            color: '#00000070',
                                            fontWeight: '400'
                                        }]}>
                                        {eventDetails.address ?? ''}
                                    </Text>
                                </TouchableOpacity>
                            </View>


                            {/*</View>*/}
                        </View>
                        <View style={[appStyle.dFlexJE, {marginLeft: "auto"}]}>
                            <Image
                                style={[{width: 12, height: 18}]}
                                source={require('../../assets/images/arrow-right.png')}
                                resizeMode="contain"
                            />
                        </View>
                        <View style={appStyle.dFlexJE}>
                            <View>
                                {/*<TouchableOpacity>*/}
                                {/*    <Image*/}
                                {/*        style={[appStyle.mb10, {width: 13, height: 22}]}*/}
                                {/*        source={require('../../assets/images/arrow-right.png')}*/}
                                {/*        resizeMode="cover"*/}
                                {/*    />*/}
                                {/*</TouchableOpacity>*/}
                            </View>
                        </View>
                    </View>
                </View>

                <View style={[appStyle.px20]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => NavigationService.navigate('EventChatView', {
                            eventId: eventDetails.id,
                            userInfo
                        })}
                    >
                        <View
                            style={[appStyle.dFlexJB, appStyle.alignItemCenter, appStyle.borderBottom, appStyle.borderColorDark, appStyle.ps20]}>
                            <View style={[appStyle.px20, {justifyContent: 'flex-start'}]}>

                                <View style={[appStyle.dFlex, appStyle.alignItemCenter]}>
                                    <Image
                                        style={{width: 27, height: 32}}
                                        source={require('../../assets/images/message-c.png')}
                                        resizeMode="contain"
                                    />
                                    <Text style={[appStyle.label3, appStyle.ml10]}>Event Chat</Text>
                                </View>

                            </View>
                            <View style={appStyle.dFlexJE}>

                                <Image
                                    style={[{width: 12, height: 18}]}
                                    source={require('../../assets/images/arrow-right.png')}
                                    resizeMode="contain"
                                />
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={[appStyle.px20, {marginTop: 25}]}>
                    <Text style={appStyle.label}>Similar Events</Text>
                </View>

                <View style={{paddingLeft: 20, paddingBottom: 20}}>
                    <SuggestedEvents events={events}/>
                </View>

            </ScrollView>


            <View style={[appStyle.px20, appStyle.ps20]}>
                <View style={appStyle.dFlex}>

                    {(userInfo.user.id !== eventDetails.created_by) && (
                        <View style={[styles.footerLeft]}>
                            <TouchableOpacity
                                activeOpacity={1}
                                onPress={() => handleSendJoinedForumRequest()}
                                style={appStyle.btnPrimary}
                                // disabled={sendJoinedRequest}
                            >
                                <Text style={appStyle.btnTextWhite}>
                                    {isParticipant ? 'Joined' : 'Join Event'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}


                    {/*<View style={[styles.footerRight]}>*/}
                    {/*    <View style={styles.centerView}>*/}
                    {/*        <TouchableOpacity*/}
                    {/*            onPress={() => shareItem(eventId)}*/}
                    {/*        >*/}
                    {/*            <Image*/}
                    {/*                style={{width: 24, height: 23}}*/}
                    {/*                source={require('../../assets/images/share.png')}*/}
                    {/*                resizeMode="cover"*/}
                    {/*            />*/}
                    {/*        </TouchableOpacity>*/}
                    {/*        <TouchableOpacity>*/}
                    {/*            <Image*/}
                    {/*                style={{width: 25, height: 30, marginLeft: 20}}*/}
                    {/*                source={require('../../assets/images/save.png')}*/}
                    {/*                resizeMode="cover"*/}
                    {/*            />*/}
                    {/*        </TouchableOpacity>*/}
                    {/*    </View>*/}
                    {/*</View>*/}
                </View>
            </View>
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
        flex: 1,
        marginRight: 5,
    },
    footerRight: {
        flex: 0.3
    },
    centerView: {
        paddingTop: 10,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    swiperContainer: {
        height: height * 0.3, // 30% of screen height
    },
    wrapper: {},
    slide: {
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#9DD6EB',
    },
    image: {
        // borderBottomLeftRadius: 20,
        // borderBottomRightRadius: 20,
        width: width,
        height: '100%',
    },
    dots: {
        height: 12,
        width: 12,
        borderRadius: 50
    },
    activeDot: {
        height: 15,
        width: 15,
        borderRadius: 50
    },
    dateTimeView: {
        marginTop: 10,
        paddingVertical: 10,
        paddingHorizontal: 20,
        flexDirection: 'row',
    },
    dateView: {
        flexDirection: 'row',
        flex: 0.4,
        // justifyContent: 'center',
        alignItems: 'center',
    },
    timeView: {
        flexDirection: 'row',
        flex: 0.6,
        alignItems: 'center',
    },
    plusIconSmall: {
        marginRight: 10,
        width: 22,
        height: 22
    },
    dateTimeText: {
        color: '#898989',
        fontSize: 15,
        fontWeight: '500',
    },
    membersView: {
        // flexDirection: 'row',
        paddingVertical: 20,
        borderTopWidth: 1,
        borderTopColor: '#D2D2D2',
        borderBottomWidth: 1.5,
        borderBottomColor: '#D2D2D2',
    },

    imgUser: {
        width: 40,
        height: 40,
        borderRadius: 50,
    },
    userName: {
        paddingTop: 10,
        paddingLeft: 10,
        color: '#898989',
        fontSize: 18,
        fontWeight: '600',
        left: 75
    },

    userName1: {
        // paddingTop: 10,
        paddingLeft: 0,
        color: '#898989',
        fontSize: 14,
        fontWeight: '600',
        left: 10
    },
});
export default EventDetail;
