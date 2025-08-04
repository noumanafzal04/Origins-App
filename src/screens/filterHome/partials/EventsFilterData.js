import React, {useContext, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";
import {BASE_URL, SITE_URL} from "../../../config";
import NavigationService from "../../../navigation/NavigationService";
import {AuthContext} from "../../../context/AuthContext";
import {useFocusEffect} from "@react-navigation/native";
import {savePost} from "../../services/SaveAnyPost";
import {shareItem} from "../../../components/share/ShareUtil";

const EventsFilterData = ({navigation, events}) => {

    const [member] = useState('Hana Rentz');

    const {userInfo} = useContext(AuthContext);

    const [savedEvents, setSavedEvents] = useState([]);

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

    return (
        <View style={[appStyle.suggestedForumCard, appStyle.px20]}>
            <ScrollView>
                <View style={styles.forumInnerContainer}>
                    {events.map((event, index) => (
                        <View key={index} style={[styles.forumItem, {marginRight: 3}]}>
                            <View>
                                <TouchableOpacity
                                    onPress={() => NavigationService.navigate('EventDetail', {eventId: event.id})}
                                >
                                    <Image
                                        style={styles.suggestedForumImage}
                                        source={{uri: `${SITE_URL}${event.thumbnail}`}}
                                        resizeMode="cover"
                                    />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.suggestedForumContent}>
                                {/*<Text style={[styles.eventDate]}>Loriberg</Text>*/}
                                <Text style={appStyle.suggestedContentHeading1}>{event.title}</Text>
                                {/*<Text style={[appStyle.suggestedContentHeading2, {marginBottom: 5}]}>Apopka</Text>*/}

                                <View style={[appStyle.dFlexJB, {paddingBottom: 10}]}>
                                    <View style={styles.left}>
                                        <TouchableOpacity>
                                            <Image
                                                style={{width: 25, height: 25, borderRadius: 50}}
                                                source={{uri: `${SITE_URL}${event.user[0].profile_picture}`}}
                                                resizeMode="cover"
                                            />
                                        </TouchableOpacity>
                                        <Text style={[styles.suggestedContentHeading1, {marginTop: 1, marginLeft: 3}]}>
                                            {event.user[0].name.split(' ')[0] ?? ''}
                                        </Text>
                                    </View>
                                    <View style={styles.right}>
                                        <View style={styles.centerView}>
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


                        </View>
                    ))}
                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({

    forumInnerContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    forumItem: {
        width: '48%',
        marginBottom: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#aba3a3',
    },
    suggestedForumImage: {
        width: '100%',
        height: 100,
        borderTopRightRadius: 10,
        borderTopLeftRadius: 10,
    },
    left: {
        flex: 7,
        flexDirection: 'row',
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
    suggestedForumContent: {
        paddingVertical: 10,
        paddingHorizontal: 10,
        // height:210,
    },
    suggestedMemberHeading: {
        lineHeight: 24,
        marginTop: -1,
        marginLeft: 5,
        color: '#aba3a3',
        fontSize: 14,
        fontWeight: '600',
    },
    suggestedContentHeading1: {
        color: '#000000',
        fontSize: 14,
        fontWeight: '600',
    },
    eventDate: {
        color: '#6EB1FF',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 5
    },
});

export default EventsFilterData;
