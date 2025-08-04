import React, {useContext, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import {BASE_URL, SITE_URL} from "../../../config";
import NavigationService from "../../../navigation/NavigationService";
import {AuthContext} from "../../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import {savePost} from "../../services/SaveAnyPost";
import {shareItem} from "../../../components/share/ShareUtil";

const SuggestedEvents = ({navigation, events, userInfo}) => {
    const [savedEvents, setSavedEvents] = useState([]);

    // const userEvents = events.filter(event => event.created_by === userId);

    useFocusEffect(
        React.useCallback(() => {
            getSavedEvents();
        }, [userInfo])
    );

    const getSavedEvents = async () => {
        try {
            const response = await fetch(BASE_URL + `/savedItems/getSavedEvents`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data && Array.isArray(result.data.events)) {
                    const savedEventIds = result.data.events.map(event => event.id);
                    setSavedEvents(savedEventIds);
                } else {
                    setSavedEvents([]);
                }
            } else {
                setSavedEvents([]);
            }
        } catch (error) {
            setSavedEvents([]); // Handle fetch error
            console.log('Something went wrong, please try again.');
        }
    };

    const handleSavedEvent = async (eventId) => {
        try {
            const type = "event";
            const isAlreadySaved = savedEvents.includes(eventId);
            const result = await savePost(type, eventId, userInfo);
            if (isAlreadySaved) {
                setSavedEvents(prevState => prevState.filter(id => id !== eventId));
            } else {
                setSavedEvents(prevState => [...prevState, eventId]);
            }
        } catch (error) {
            console.log(error.message);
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
        <View style={[appStyle.suggestedForumCard, {paddingRight: 20}]}>
            {events && events.length > 0 ? (
                events.map((event, index) => (
                    <View key={index} style={[appStyle.suggestedForumItem2, appStyle.mb15]}>
                        <TouchableOpacity
                            // onPress={handleEventDetail}
                            onPress={() => NavigationService.navigate('EventDetail', {eventId: event.id})}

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
                            <Text style={appStyle.suggestedContentHeading1}>{event.title}</Text>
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
                                        {event.user[0].name}
                                    </Text>
                                </View>
                                <View style={appStyle.dFlexJE}>
                                    <TouchableOpacity
                                        onPress={() => shareItem(event)}
                                    >
                                        <Image
                                            style={{width: 24, height: 23}}
                                            source={require('../../../assets/images/share.png')}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => handleSavedEvent(event.id)}
                                    >
                                        <Image
                                            style={{width: 25, height: 30, marginLeft: 10}}
                                            source={savedEvents.includes(event.id)
                                                ? require('../../../assets/images/save-active.png')
                                                : require('../../../assets/images/save.png')}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                ))
            ) : (
                <View style={[appStyle.centerView, {paddingVertical: 40}]}>
                    <Image
                        style={{width: 100, height: 100, marginBottom: 20}}
                        source={require('../../../assets/images/no-data.png')}
                        resizeMode="cover"
                    />
                    <Text style={{fontSize: 22, fontWeight: 600, color: '#00000040'}}>No Event Uploaded Yet!</Text>
                </View>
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
