import React, {useCallback, useContext, useEffect, useState} from 'react';
import {ScrollView, StyleSheet, Image, TextInput, TouchableOpacity, Text, View, ActivityIndicator} from 'react-native';
import appStyle from '../../../styles/StyleSheet';
import EventsFilterData from "../../filterHome/partials/EventsFilterData";
import SmallLoader from "../../../components/loader/SmallLoader";
import {useFocusEffect} from "@react-navigation/native";
import {fetchEvents} from "../../event/services/eventServices";
import {AuthContext} from "../../../context/AuthContext";

const ViewAllEvents = ({navigation, route}) => {
    const [events, setEvents] = useState([]);
    const [filteredEvents, setFilteredEvents] = useState([]);
    const {userInfo} = useContext(AuthContext);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadMoreLoading, setIsLoadMoreLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [filterBy, setFilterBy] = useState("both");

    useFocusEffect(
        useCallback(() => {
            fetchData(1);
        }, [userInfo])
    );

    const fetchData = async (page = 1) => {
        setIsLoading(true);
        try {
            const result = await fetchEvents(userInfo, setEvents, '', '', filterBy, page); // Fetch events without search query
            if (result && result.data) {
                setHasMore(result.data.data.length > 0); // Check if there are more events to load
                const newEvents = result.data.data;
                if (page === 1) {
                    setEvents(newEvents); // Set the events for the first page
                } else {
                    setEvents(prevEvents => [...prevEvents, ...newEvents]); // Append events for subsequent pages
                }
            }
        } catch (error) {
            console.log('Error fetching events:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Handle frontend search (filtering)
    const handleSearch = (query) => {
        setSearchQuery(query); // Update the search query
        if (query.trim() === '') {
            setFilteredEvents(events); // If search is empty, show all events
        } else {
            const filtered = events.filter(event =>
                event.title.toLowerCase().includes(query.toLowerCase()) ||
                event.description.toLowerCase().includes(query.toLowerCase())
            );
            setFilteredEvents(filtered); // Show filtered events based on the search query
        }
    };

    // Load more events (pagination)
    const loadMoreEvents = async () => {
        if (!hasMore || isLoadMoreLoading) return; // If no more events or already loading, return

        const nextPage = currentPage + 1;
        setIsLoadMoreLoading(true);
        await fetchData(nextPage); // Fetch the next page of events
        setCurrentPage(nextPage);
        setIsLoadMoreLoading(false);
    };

    // Check if user has scrolled to the bottom (for infinite scrolling)
    const isCloseToBottom = ({layoutMeasurement, contentOffset, contentSize}) => {
        const paddingToBottom = 20;
        return layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
    };


    const NoData = () => (
        <View style={[appStyle.centerView, appStyle.alignItemCenter, {
            flex: 1,
            justifyContent: 'center',
            marginTop: 20
        }]}>
            <Image
                style={{width: 40, height: 45, marginBottom: 10}}
                source={require('../../../assets/images/search-icon2.png')}
                resizeMode="cover"
            />
            <Text style={{fontSize: 16, fontWeight: '600', color: '#00000070', textAlign: 'center'}}>
                No Events Found
            </Text>
        </View>
    );


    useEffect(() => {
        // Filter the events based on the search query whenever the search query changes
        if (searchQuery.trim() === '') {
            setFilteredEvents(events); // If search query is empty, reset to all events
        } else {
            const filtered = events.filter(event =>
                event.title.toLowerCase().includes(searchQuery.toLowerCase()));
            setFilteredEvents(filtered); // Set the filtered events
        }
    }, [searchQuery, events]); // Re-run the effect when search query or events change


    return (
        <View style={[styles.container]}>
            {isLoading && <SmallLoader/>}
            <View style={[appStyle.dFlexJS, appStyle.ps20, appStyle.marginTopIosForBackBtn, {paddingLeft: 20}]}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('HomeIndex')}
                >
                    <Image
                        source={require('../../../assets/images/back.png')}
                        resizeMode="cover"
                        style={styles.back}
                    />
                </TouchableOpacity>
                <Text style={styles.searchText}>Events</Text>
            </View>

            {/* Search section */}
            <View style={[appStyle.px20, appStyle.ps20, appStyle.dFlexJS]}>
                <View style={styles.left}>
                    <View style={[appStyle.dFlexJB]}>
                        <View style={[appStyle.dFlexJS]}>
                            <View>
                                <Image
                                    style={{width: 25, height: 25}}
                                    source={require('../../../assets/images/search-icon.png')}
                                    resizeMode="cover"
                                />
                            </View>
                            <View style={{marginLeft: 10, height: 45}}>
                                <TextInput
                                    style={[appStyle.inputSearch]}
                                    placeholder="Search here"
                                    placeholderTextColor="#888"
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    value={searchQuery}
                                    onChangeText={handleSearch}
                                />
                            </View>
                        </View>
                        {/*<View style={[appStyle.dFlexJE]}>*/}
                        {/*    <Image*/}
                        {/*        style={{width: 30, height: 30}}*/}
                        {/*        source={require('../../../assets/images/Filter.png')}*/}
                        {/*        resizeMode="cover"*/}
                        {/*    />*/}
                        {/*</View>*/}
                    </View>
                </View>
            </View>

            <ScrollView style={[{flex: 1}]}
                        onScroll={({nativeEvent}) => {
                            if (isCloseToBottom(nativeEvent)) {
                                loadMoreEvents(); // Load more events when scrolled to the bottom
                            }
                        }}
                        scrollEventThrottle={400}
            >
                {
                    filteredEvents.length === 0 ? (
                        <NoData/>
                    ) : (
                        <EventsFilterData events={filteredEvents}/>
                    )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        flex: 1,
        paddingBottom: 30,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loaderText: {
        marginTop: 10,
        fontSize: 16,
        color: '#000',
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 12,
    },
    searchText: {
        color: '#000000',
        fontSize: 17,
        fontWeight: '800',
    },
    left: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        paddingVertical: 4,
        paddingHorizontal: 12,
    },
});

export default ViewAllEvents;
