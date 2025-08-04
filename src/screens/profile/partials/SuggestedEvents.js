import React, {useContext, useEffect, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import {BASE_URL, SITE_URL} from "../../../config";
import NavigationService from "../../../navigation/NavigationService";
import {AuthContext} from "../../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import {savePost} from "../../services/SaveAnyPost";
import {shareItem} from "../../../components/share/ShareUtil";
import EditDeleteModal from "../../../components/EditDeleteModal";

const SuggestedEvents = ({navigation, events, userInfo, userId, setIsDeleted,shouldRestrictView}) => {
    const userEvents = events.filter(event => event.created_by === userId);
    const [selectedPostId, setSelectedPostId] = useState(null);
    const [selectedModalPosition, setSelectedModalPosition] = useState({x: 0, y: 0});
    const [isModalEditOrDeleteVisible, setIsModalEditOrDeleteVisible] = useState(false);

    const [localData, setLocalData] = useState([]);


    const openEditOrDeleteModal = (postId, event1) => {
        console.log(postId)
        const {nativeEvent: {pageY}} = event1;
        setSelectedModalPosition({x: 0, y: pageY - 10});
        setSelectedPostId(postId);
        setIsModalEditOrDeleteVisible(true);
    }


    const closeEditOrDeleteModal = () => {
        setIsModalEditOrDeleteVisible(false);
        setSelectedPostId(null);
    }


    useEffect(() => {
        setLocalData(userEvents);
    }, [events]);

    const handleSavedEvent = async (eventId) => {
        try {
            const updatedData = localData.map(event => {
                if (event.id === eventId) {
                    const newSavedStatus = !event.saved_event; // Toggle the saved_forum
                    return {...event, saved_event: newSavedStatus}; // Return updated forum object
                }
                return event;
            });

            setLocalData(updatedData);
            const type = "event";
            await savePost(type, eventId, userInfo);
        } catch (error) {
            console.log("error" + error)
        }
    };

    const formatDate = (dateString) => {
        // Create a new Date object from the provided date string
        const date = new Date(dateString);

        // Define months array
        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        // Get month, day, year, hours, and minutes from the date object
        const month = months[date.getMonth()];
        const day = date.getDate();
        const year = date.getFullYear();
        let hours = date.getHours();
        let minutes = date.getMinutes();

        // Convert hours to AM/PM format and adjust if necessary
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // If hours is 0, set it to 12

        // Add leading zero to minutes if less than 10
        minutes = minutes < 10 ? '0' + minutes : minutes;

        // Construct the formatted date string
        const formattedDate = `${month}, ${day} ${year} | ${hours}:${minutes} ${ampm}`;

        return formattedDate;
    };

    return (
        <View style={appStyle.suggestedForumCard}>
            {localData?.length > 0 ? localData.map((event, index) => (
                <View key={index} style={[appStyle.suggestedForumItem2, appStyle.mb15]}>
                    <TouchableOpacity
                        // onPress={handleEventDetail}
                        onPress={() => NavigationService.navigate('EventDetail', {eventId: event.id})}
                        disabled={shouldRestrictView}

                    >
                        <Image
                            style={appStyle.suggestedEventImage}
                            source={{uri: `${SITE_URL}${event.thumbnail}`}}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                    <View style={appStyle.suggestedForumContent}>
                        <Text style={[appStyle.eventDate]}>
                            {formatDate(event.start_time)}
                        </Text>

                        <View style={[appStyle.dFlexJB, appStyle.pt10]}>
                            <View style={appStyle.dFlexJS}>
                                <Text style={appStyle.suggestedContentHeading1}>{event.title}</Text>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                {(userInfo.user.id === userId) && (
                                    <TouchableOpacity
                                        onPress={(event1) => openEditOrDeleteModal(event.id, event1)}
                                    >
                                        <Image
                                            style={{width: 24, height: 32}}
                                            source={require('../../../assets/images/three-dots.png')}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        <Text style={appStyle.suggestedContentHeading2}>
                            {event.description}
                        </Text>

                        <View style={{flexDirection: 'row', marginTop: 3, paddingBottom: 20}}>
                            <TouchableOpacity>
                                <Image
                                    style={{width: 22, height: 27}}
                                    source={require('../../../assets/images/Group.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                            <Text style={{
                                color: '#aba3a3',
                                fontSize: 16,
                                fontWeight: '600',
                                marginTop: 2,
                                marginLeft: 10
                            }}>
                                {event.address}
                            </Text>
                        </View>

                        <View style={[appStyle.dFlexJB, {marginBottom: 5}]}>
                            <View style={appStyle.dFlexJS}>
                                <TouchableOpacity>
                                    <Image
                                        style={{width: 30, height: 30, borderRadius: 50}}
                                        source={{uri: `${SITE_URL}${event.user[0].profile_picture}`}}
                                        resizeMode="cover"
                                    />
                                </TouchableOpacity>
                                <Text
                                    style={[appStyle.suggestedContentHeading1, {marginTop: 3, marginLeft: 8}]}>
                                    {event.user[0].user_name}
                                </Text>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <TouchableOpacity
                                    onPress={() => shareItem(event)}
                                    disabled={shouldRestrictView}
                                >
                                    <Image
                                        style={{width: 24, height: 23}}
                                        source={require('../../../assets/images/share.png')}
                                        resizeMode="cover"
                                    />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => handleSavedEvent(event.id)}
                                    disabled={shouldRestrictView}
                                >
                                    <Image
                                        style={{width: 25, height: 30, marginLeft: 10}}
                                        source={event.saved_event
                                            ? require('../../../assets/images/save-active.png')
                                            : require('../../../assets/images/save.png')}
                                        resizeMode="cover"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </View>
            )) : (
                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                    <Image
                        style={{width: 100, height: 100, marginBottom: 20}}
                        source={require('../../../assets/images/no-data.png')}
                        resizeMode="cover"
                    />
                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000070'}}>No Event Uploaded Yet!</Text>
                </View>
            )}


            {isModalEditOrDeleteVisible && (
                <EditDeleteModal
                    isVisible={isModalEditOrDeleteVisible}
                    closeModal={closeEditOrDeleteModal}
                    selectedModalPosition={selectedModalPosition}
                    postType="event"
                    postId={selectedPostId}
                    userInfo={userInfo}
                    setIsDeleted={setIsDeleted}
                />
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    left: {
        flexDirection: 'row',
        flex: 7,
    },
    right: {
        marginLeft: 5,
        flex: 3,
    },
    centerView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    suggestedEventImageView: {
        width: '100%',
        height: 130,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    suggestedEventImage: {
        width: '100%',
        height: '100%',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    }


});

export default SuggestedEvents;
