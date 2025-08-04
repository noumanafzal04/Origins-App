import React, {useState} from 'react';
import {Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyle from "../../../styles/StyleSheet";

const SuggestedFoodLocation = ({navigation}) => {


    return (
        <>
            <View style={appStyle.suggestedFeeds}>
                <View style={[appStyle.dFlexJB, {marginBottom: 10}]}>
                    <View style={styles.left}>
                        <TouchableOpacity>
                            <Image
                                style={{width: 45, height: 45}}
                                source={require('../../../assets/images/origin-user.png')}
                                resizeMode="cover"
                            />
                        </TouchableOpacity>
                        <View style={{display: 'flex', marginLeft: 10}}>
                            <Text style={appStyle.homeHeading1}>Dario Meloni</Text>
                            <Text style={{color: '#6EB1FF', fontSize: 16}}>Pinned <Text
                                style={{color: '#aba3a3', fontSize: 16}}>.5 hr</Text></Text>
                        </View>
                    </View>
                    <View style={styles.right}>
                        <View style={styles.centerView}>
                            <TouchableOpacity>
                                <Image
                                    style={{width: 10, height: 40}}
                                    source={require('../../../assets/images/three-dots.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View>
                    <Text style={styles.feedPara}>
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry.Lorem Ipsum is simply
                        dummy text of the printing and typesetting industry.
                    </Text>
                    <Text style={styles.feedTags}>#office #officeculture</Text>
                </View>

                <View>
                    <Image
                        style={appStyle.suggestedFeedImage}
                        source={require('../../../assets/images/suggested-food.png')}
                        resizeMode="cover"
                    />
                </View>

                <View style={styles.foodLocation}>
                    <View style={[appStyle.dFlexJB, {marginBottom: 10}]}>
                        <View style={{justifyContent: 'flex-start'}}>
                            <View style={{display: 'flex'}}>
                                <Text style={appStyle.homeHeading1}>Tommy Bahama</Text>
                                <View style={{flexDirection:'row',marginTop:10}}>
                                    <TouchableOpacity>
                                        <Image
                                            style={{width: 22, height: 27}}
                                            source={require('../../../assets/images/Group.png')}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                    <Text style={{color: '#aba3a3', fontSize: 16,fontWeight:'600',marginTop:2,marginLeft:10}}>
                                        15205 North Kierland Blvd.
                                    </Text>
                                </View>
                            </View>
                        </View>
                        <View style={styles.right}>
                            <View style={styles.centerView}>
                                <TouchableOpacity>
                                    <Image
                                        style={{width: 15, height: 25}}
                                        source={require('../../../assets/images/arrow-right.png')}
                                        resizeMode="cover"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={[appStyle.dFlexJB, {marginTop: 25}]}>
                    <View style={styles.left}>
                        <View style={styles.iconsView}>
                            <TouchableOpacity>
                                <Image
                                    style={{width: 27, height: 22}}
                                    source={require('../../../assets/images/heart.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                            <Text style={styles.iconsText}>29</Text>
                        </View>
                        <View style={styles.iconsView}>
                            <TouchableOpacity>
                                <Image
                                    style={{width: 27, height: 22}}
                                    source={require('../../../assets/images/messages.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                            <Text style={styles.iconsText}>29</Text>
                        </View>
                        <View style={styles.iconsView}>
                            <TouchableOpacity>
                                <Image
                                    style={{width: 24, height: 23}}
                                    source={require('../../../assets/images/share.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={styles.right}>
                        <View style={styles.centerView}>
                            <TouchableOpacity>
                                <Image
                                    style={{width: 25, height: 30}}
                                    source={require('../../../assets/images/save.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

            </View>
        </>
    )
}

const styles = StyleSheet.create({

    left: {
        flexDirection:'row',
        justifyContent: 'flex-start',
    },
    right: {
        justifyContent: 'flex-end',
    },
    feedPara:{
        color: '#aba3a3',
        fontSize: 15,
        fontWeight: '600',
    },
    feedTags:{
        marginTop:10,
        color: '#6EB1FF',
        fontSize: 16,
        fontWeight: '800',
    },
    iconsView:{
        marginRight:15,
        flexDirection:'row'
    },
    iconsText:{
        marginLeft:5,
        fontSize:18,
        fontWeight:'600',
        color:'#aba3a3'
    },
    foodLocation:{
        marginTop:20,
        borderRadius:20,
        padding:20,
        backgroundColor:'#EFEEEE',
    },
});

export default SuggestedFoodLocation;
