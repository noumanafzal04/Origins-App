import React, {useContext, useEffect, useRef, useState} from "react";
import {Image, Platform, StyleSheet, Text, TextInput, Touchable, TouchableOpacity, View} from 'react-native';
import appStyle from '../../styles/StyleSheet';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {CheckBox} from 'react-native-elements';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';

const PostLocation = ({navigation}) => {
    return (
        <View style={[styles.container]}>
            <View style={[appStyle.dFlexJB, appStyle.px20, appStyle.marginTopIosForBackBtn]}>
                <View style={[appStyle.dFlexJS]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.navigate('PostDescription')}
                    >
                        <Image
                            source={require('../../assets/images/back.png')}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Create Post</Text>
                </View>
                <View style={[appStyle.dFlexJE]}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => navigation.navigate('PostDescription')}
                    >
                        <Text style={appStyle.pageHeading2}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/*Search section*/}
            <View style={[appStyle.dFlexJS, appStyle.px20, {marginVertical: 25}]}>
                <View style={styles.search}>
                    <View style={[appStyle.dFlexJB]}>

                        <GooglePlacesAutocomplete
                            placeholder="Search Location here..."
                            onPress={(data, details = null) => {
                                console.log("Location data:", data);
                                console.log("Location details:", details);
                                navigation.navigate('PostDescription', {locationData: {data, details}});
                            }}
                            onFail={(error) => console.error("Autocomplete failed:", error)}
                            query={{
                                key: 'AIzaSyAnmLf5dFgpVOHgU_EVJpphktbX7zYEOVk',
                                language: 'en',
                            }}
                            fetchDetails={true}

                            styles={{
                                textInput: {
                                    color: '#000000',
                                    // height: 50,
                                },
                                placeholder: {
                                    color: '#00000080',
                                },
                                predefinedPlacesDescription: {
                                    color: '#000000',
                                },
                            }}
                            textInputProps={{
                                placeholderTextColor: '#00000080',
                            }}

                        />


                    </View>
                </View>
            </View>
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
        flexDirection: 'row',
    },
    search: {
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        paddingHorizontal: 5,
        width: '100%',
        paddingTop: 7,
        paddingBottom: 3,
    },
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },

});
export default PostLocation;