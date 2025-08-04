import React, {useContext, useEffect, useState} from 'react';
import {Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import NavigationService from "../../../navigation/NavigationService";
import navigationService from "../../../navigation/NavigationService";
import {BASE_URL, SITE_URL} from "../../../config";
import {useFocusEffect} from "@react-navigation/native";
import {savePost} from "../../services/SaveAnyPost";
import {AuthContext} from "../../../context/AuthContext";
import {shareItem} from "../../../components/share/ShareUtil";


const SuggestedEvents = ({navigation, events}) => {
    const {userInfo} = useContext(AuthContext);
    const [localData, setLocalData] = useState([]);

    useEffect(() => {
        setLocalData(events);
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

    const handleOpenLocation = (e, address) => {
        // const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
        Linking.openURL(url)
            .catch(err => console.error('Error opening Google Maps', err))

    }

    return (
        <View style={appStyle.suggestedForumCard}>
            {localData?.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{flexDirection: 'row'}}>
                        {localData.map((event, index) => (
                            <View key={index} style={appStyle.suggestedForumItem}>
                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={() => NavigationService.navigate('EventDetail', {eventId: event.id})}
                                >
                                    <Image
                                        style={appStyle.suggestedEventImage}
                                        source={{uri: `${SITE_URL}${event.thumbnail}`}}
                                        resizeMode="cover"
                                    />
                                </TouchableOpacity>


                                <View style={appStyle.suggestedForumContent}>
                                    <TouchableOpacity
                                        activeOpacity={1}
                                        onPress={() => NavigationService.navigate('EventDetail', {eventId: event.id})}
                                    >
                                        <Text style={[appStyle.eventDate]}>
                                            {formatDate(event.start_time)}
                                        </Text>
                                        <Text style={appStyle.suggestedContentHeading1}>{event.title}</Text>
                                        <Text style={[appStyle.suggestedContentHeading2, {marginVertical: 5}]}>
                                            {event.description.length > 50 ? `${event.description.slice(0, 50)}...` : event.description}
                                        </Text>

                                        <View style={{flexDirection: 'row', marginTop: 3, paddingBottom: 20}}>

                                            <Image
                                                style={{width: 22, height: 27}}
                                                source={require('../../../assets/images/Group.png')}
                                                resizeMode="contain"
                                            />

                                            <View>
                                                <Text numberOfLines={1} ellipsizeMode="tail" style={{
                                                    color: '#aba3a3',
                                                    fontSize: 16,
                                                    fontWeight: '600',
                                                    marginTop: 2,
                                                    marginLeft: 10,
                                                    flex: 1,
                                                    flexWrap: 'wrap',
                                                }}>
                                                    {event.address.length > 30 ? `${event.address.slice(0, 30)}...` : event.address}


                                                    {/*{event.address}*/}
                                                </Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>


                                    <View style={[appStyle.dFlexJB, {marginBottom: 5}]}>
                                        <View style={appStyle.dFlexJS}>
                                            <TouchableOpacity
                                                activeOpacity={1}
                                                onPress={() => {
                                                    if (userInfo.user.id === event.created_by) {
                                                        navigationService.navigate('Profile', {
                                                            userId: userInfo.user.id,
                                                            userInfo
                                                        });
                                                    } else {
                                                        navigationService.navigate('ConnectionProfile', {
                                                            userId: event.created_by,
                                                            userInfo
                                                        });
                                                    }
                                                }}
                                            >
                                                <Image
                                                    style={{width: 30, height: 30, borderRadius: 50}}
                                                    source={{uri: `${SITE_URL}${event.user[0].profile_picture}`}}
                                                    // source={require('../../../assets/images/origin-user.png')}
                                                    resizeMode="cover"
                                                />
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                activeOpacity={1}
                                                onPress={() => {
                                                    if (userInfo.user.id === event.created_by) {
                                                        navigationService.navigate('Profile', {
                                                            userId: userInfo.user.id,
                                                            userInfo
                                                        });
                                                    } else {
                                                        navigationService.navigate('ConnectionProfile', {
                                                            userId: event.created_by,
                                                            userInfo
                                                        });
                                                    }
                                                }}
                                            >
                                                <Text
                                                    style={[appStyle.suggestedContentHeading1, {
                                                        marginTop: 3,
                                                        marginLeft: 8
                                                    }]}>
                                                    {event.user[0].user_name}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                        <View style={appStyle.dFlexJE}>
                                            <TouchableOpacity
                                                onPress={() => shareItem(event)}
                                            >
                                                <Image
                                                    style={{width: 25, height: 24}}
                                                    source={require('../../../assets/images/share.png')}
                                                    resizeMode="contain"
                                                />
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={() => handleSavedEvent(event.id)}
                                            >
                                                <Image
                                                    style={{width: 25, height: 30, marginLeft: 10}}
                                                    source={event.saved_event
                                                        ? require('../../../assets/images/save-c.png')
                                                        : require('../../../assets/images/save.png')}
                                                    resizeMode="cover"
                                                />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                </ScrollView>
            ) : (
                <Text>No events available</Text>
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


});

export default SuggestedEvents;
