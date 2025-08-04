import React, {useContext, useEffect, useRef, useState} from "react";
import {Image, Platform, StyleSheet, Text, TextInput, Touchable, TouchableOpacity, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { CheckBox } from 'react-native-elements';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import EditPost from "./EditPost";

const EditPostLocation = ({navigation,route}) => {

    const {postId} = route.params;

    // const ref = useRef();
    //
    // useEffect(() => {
    //     ref.current?.setAddressText('Some Text');
    // }, []);

    return (
        <View style={[styles.container]}>
            <View style={[appStyle.dFlexJB,appStyle.px20,appStyle.marginTopIosForBackBtn]}>
                <View style={[appStyle.dFlexJS]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Edit Post</Text>
                </View>
                <View style={[appStyle.dFlexJE]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.navigate('HomeIndex')}
                    >
                        <Text style={appStyle.pageHeading2}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/*Search section*/}
            <View style={[appStyle.dFlexJS,appStyle.px20,{marginVertical:20}]}>
                <View style={styles.search}>
                    <View style={[appStyle.dFlexJB]}>

                        <GooglePlacesAutocomplete
                            placeholder="Search Location here..."
                            onPress={(data, details = null) => {
                                console.log("Location data:", data);
                                console.log("Location details:", details);
                                navigation.navigate('EditPost', { locationData: { data, details ,postId1: postId} });
                            }}
                            onFail={(error) => console.error("Autocomplete failed:", error)}
                            query={{
                                key: 'AIzaSyAnmLf5dFgpVOHgU_EVJpphktbX7zYEOVk',
                                language: 'en',
                            }}
                            fetchDetails={true}
                        />


                        {/*<GooglePlacesAutocomplete*/}
                        {/*    placeholder="Search Location here..."*/}
                        {/*    onPress={(data, details = null) => {*/}
                        {/*        console.log("----")*/}
                        {/*        navigation.navigate('PostDescription', { locationData: { data, details } });*/}
                        {/*    }}*/}
                        {/*    query={{*/}
                        {/*        key: 'AIzaSyAB0X8dlwmOrrBZsF8gWGzLGJPdMmVJ0-w',*/}
                        {/*        language: 'en',*/}
                        {/*    }}*/}
                        {/*    fetchDetails={true}*/}
                        {/*    onFail={error => console.log(error)}*/}
                        {/*    onNotFound={() => console.log('no results')}*/}
                        {/*    onError={(errorMessage) => console.error("Error:", errorMessage)}*/}
                        {/*    // listEmptyComponent={() => (*/}
                        {/*    //     <View style={{flex: 1}}>*/}
                        {/*    //         <Text>No results were found</Text>*/}
                        {/*    //     </View>*/}
                        {/*    // )}*/}
                        {/*    // currentLocation={true}*/}

                        {/*/>*/}


                    </View>
                </View>
            </View>

            {/*<View style={{backgroundColor:'#D5D5D5', paddingVertical:4}}></View>*/}



        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 30,
        backgroundColor: '#ffffff',
    },
    image: {},
    left: {
        flexDirection:'row',
    },
    search: {
        flex: 1, // Takes 80% of the space
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        paddingVertical:4,
        paddingHorizontal:12
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },

});
export default EditPostLocation;