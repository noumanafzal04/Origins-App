import React, {useContext, useEffect, useState} from 'react';
import {ScrollView, StyleSheet, Image, TextInput, TouchableOpacity,Text ,View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import SuggestedForums from "../home/partials/SuggestedForums";
import SuggestedFeeds from "../home/partials/SuggestedFeeds";
import SuggestedThreads from "../home/partials/SuggestedThreads";
import SuggestedFoodLocation from "../home/partials/SuggestedFoodLocation";
import SuggestedPhotos from "../home/partials/SuggestedPhotos";
import SuggestedEvents from "../home/partials/SuggestedEvents";
import ForumFilterData from "./partials/ForumFilterData";
import FeedFilterData from "./partials/FeedFilterData";
import EventsFilterData from "./partials/EventsFilterData";
const FilterIndex = ({navigation}) => {

    const [searchInput, setSearchInput] = useState('ForYou');
    const [filterActiveTab, setFilterActiveTab] = useState('all');

    const handleTabPress = async (tab) => {
        setFilterActiveTab(tab);
    };

    const tabStyles = (tab) => {
        return {
            backgroundColor: filterActiveTab === tab ? '#6EB1FF' : '#F7F7F7',
            borderColor: filterActiveTab === tab ? '#6EB1FF' : '#898989',
            marginRight:10,
            paddingHorizontal:35,
            paddingVertical:8,
            borderWidth: 1,
            borderRadius: 30,
        };
    };

    const textStyles = (tab) => {
        return {
            color: filterActiveTab === tab ? '#fff' : '#898989',
            fontSize: 14,
            fontWeight: '600',
        };
    };


    return (
        <View style={[styles.container]}>
            <View style={[appStyle.dFlexJS,appStyle.ps20, {paddingLeft: 20}]}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('HomeIndex')}
                >
                    <Image
                        source={require('../../assets/images/back.png')}
                        resizeMode="cover"
                        style={styles.back}
                    />
                </TouchableOpacity>
                <Text style={styles.searchText}>Search</Text>
            </View>

            {/*Search section*/}
            <View style={[appStyle.px20,appStyle.dFlexJS]}>
                <View style={styles.left}>
                    <View style={[appStyle.dFlexJB]}>
                        <View style={[appStyle.dFlexJS]}>
                            <View>
                                <Image
                                    style={{width: 25, height: 25}}
                                    source={require('../../assets/images/search-icon.png')}
                                    resizeMode="cover"
                                />
                            </View>
                            <View style={{marginLeft: 10,height: 45}}>
                                <TextInput
                                    style={[appStyle.inputSearch]}
                                    placeholder="Search here"
                                    placeholderTextColor="#888"
                                    keyboardType="default"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>
                        <View style={[appStyle.dFlexJE]}>
                            <Image
                                style={{width: 30, height: 30}}
                                source={require('../../assets/images/Filter.png')}
                                resizeMode="cover"
                            />
                        </View>
                    </View>
                </View>
            </View>

            {/*tab section*/}
            <View style={[appStyle.ps10,{paddingLeft:20}]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{flexDirection: 'row'}}>
                        <TouchableOpacity
                            onPress={() => handleTabPress('all')}
                            style={tabStyles('all')}
                        >
                            <View>

                                <Text style={textStyles('all')}>All</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => handleTabPress('forums')}
                            style={tabStyles('forums')}
                        >
                            <View>
                                <Text style={textStyles('forums')}>Forums</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => handleTabPress('feed')}
                            style={tabStyles('feed')}
                        >
                            <View>

                                <Text style={textStyles('feed')}>Feed</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => handleTabPress('events')}
                            style={tabStyles('events')}
                        >
                            <View>

                                <Text style={textStyles('events')}>Events</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>

            <ScrollView style={[{flex: 1}]}>

                {filterActiveTab ==='all' && (
                    <>
                        {/*Suggested Forums*/}
                        <View style={[appStyle.px20,appStyle.dFlexJB,{marginTop:15}]}>
                            <View style={appStyle.dFlexJS}>
                                <Text style={[appStyle.homeHeading1]}>Suggested Forums</Text>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <Text style={appStyle.viewAll}>View All</Text>
                            </View>
                        </View>

                        {/*Suggested Forums Card*/}
                        <View style={{paddingLeft: 20}}>
                            <SuggestedForums/>
                        </View>

                        {/*Feeds*/}
                        <View style={[appStyle.px20,appStyle.dFlexJB,{marginTop:15}]}>
                            <View style={appStyle.dFlexJS}>
                                <Text style={appStyle.homeHeading1}>Feed</Text>
                            </View>
                        </View>

                        {/*Suggested Forums Card*/}
                        <View style={appStyle.px20}>
                            <SuggestedFeeds/>
                        </View>

                        {/*Suggested Threads*/}
                        <View style={appStyle.px20}>
                            <SuggestedThreads/>
                        </View>

                        {/*Suggested Food Location*/}
                        <View style={appStyle.px20}>
                            <SuggestedFoodLocation/>
                        </View>

                        {/*Suggested Photos*/}
                        <View style={appStyle.px20}>
                            <SuggestedPhotos/>
                        </View>

                        {/*Suggested Events*/}
                        <View style={[appStyle.px20,appStyle.dFlexJB,{marginTop:15}]}>
                            <View style={appStyle.dFlexJS}>
                                <Text style={appStyle.homeHeading1}>Explore Events</Text>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <Text style={appStyle.viewAll}>View All</Text>
                            </View>
                        </View>

                        <View style={{paddingLeft: 20}}>
                            <SuggestedEvents/>
                        </View>
                    </>
                )}

                {filterActiveTab ==='forums' &&(
                    <ForumFilterData />
                )}

                {filterActiveTab ==='feed' &&(
                    <FeedFilterData />
                )}

                {filterActiveTab ==='events' &&(
                    <EventsFilterData />
                )}


            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor:'#fff',
        flex: 1,
        // paddingTop: 30,
        paddingBottom: 30,
    },
    header: {},
    body: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profile: {
        width: 35,
        height: 35

    },
    icon: {
        width: 20,
        height: 20

    },
    left: {
        flex: 1, // Takes 80% of the space
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        paddingVertical:4,
        paddingHorizontal:12
    },
    right: {
        flex: 2,
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 12,
    },
    searchText:{
        color: '#000000',
        fontSize: 17,
        fontWeight: '800',
    },

});

export default FilterIndex;