import React, {useEffect, useState} from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
    Image,
    Text,
    TouchableWithoutFeedback,
} from 'react-native';
import appStyle from "../styles/StyleSheet";

const CreatePostForumEventModal = ({ navigation,isVisible, closeModal }) => {

    useEffect(() => {
      // console.log("isVisible");
      // console.log(isVisible);
    }, [])
    return (
        <>
            <Modal
                transparent={true}
                visible={isVisible}
                onBackdropPress={closeModal}
                style={[styles.modalOpen2]}
            >
                <View style={styles.centeredView}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={styles.overlay}/>
                    </TouchableWithoutFeedback>
                    <View style={[styles.modalView]}>
                        <View style={{alignItems:'center'}}>
                            <View style={styles.borderView}></View>
                        </View>
                        <Text style={[appStyle.pageHeading1, appStyle.textCenter]}>Select</Text>

                        <TouchableOpacity style={[appStyle.dFlexJB, appStyle.ps15]}
                                          activeOpacity={1}
                                          onPress={() => {
                                              navigation.navigate('PostDescription');
                                              closeModal();
                                          }}                        >
                            <View style={[appStyle.dFlexJS]}>
                                <Image
                                    style={{width: 40, height: 40}}
                                    source={require('../assets/images/create-post.png')}
                                    resizeMode="cover"
                                />
                                <Text style={styles.optionsHeading}>Create Post</Text>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <Image
                                    style={{width: 30, height: 33}}
                                    source={require('../assets/images/chevron-left.png')}
                                    resizeMode="cover"
                                />
                            </View>
                        </TouchableOpacity>
                        <View style={appStyle.bottomBorder}></View>

                        <TouchableOpacity activeOpacity={1} style={[appStyle.dFlexJB, appStyle.ps15]}

                                          onPress={() => {
                                              navigation.navigate('PostForum');
                                              closeModal();
                                          }}
                        >
                            <View style={[appStyle.dFlexJS]}>
                                <Image
                                    style={{width: 40, height: 40}}
                                    source={require('../assets/images/create-forum.png')}
                                    resizeMode="cover"
                                />
                                <Text style={styles.optionsHeading}>Create Forum</Text>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <Image
                                    style={{width: 30, height: 33}}
                                    source={require('../assets/images/chevron-left.png')}
                                    resizeMode="cover"
                                />
                            </View>
                        </TouchableOpacity>
                        <View style={appStyle.bottomBorder}></View>

                        <TouchableOpacity activeOpacity={1} style={[appStyle.dFlexJB, appStyle.ps15]}
                                          onPress={() => {
                                              navigation.navigate('CreateEvent');
                                              closeModal();
                                          }}
                        >
                            <View style={[appStyle.dFlexJS]}>
                                <Image
                                    style={{width: 40, height: 40}}
                                    source={require('../assets/images/create-event.png')}
                                    resizeMode="cover"
                                />
                                <Text style={styles.optionsHeading}>Create Event</Text>
                            </View>
                            <View style={appStyle.dFlexJE}>
                                <Image
                                    style={{width: 30, height: 33}}
                                    source={require('../assets/images/chevron-left.png')}
                                    resizeMode="cover"
                                />
                            </View>
                        </TouchableOpacity>
                        <View style={appStyle.bottomBorder}></View>


                        <View style={styles.cancelButtonView}>
                            <TouchableOpacity activeOpacity={1} style={styles.cancelButton} onPress={closeModal}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    modalOpen2:{

    },
    centeredView: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)', // semi-transparent overlay
    },
    modalView: {
        position:'absolute',
        bottom:0,
        width:'100%',
        // alignItems:'center',
        backgroundColor: '#fff',
        paddingHorizontal:20,
        paddingVertical: 5,
        borderTopRightRadius:20,
        borderTopLeftRadius:20,
    },
    borderView:{
        marginVertical:15,
        backgroundColor:'#D5D5D5',
        borderRadius:5,
        paddingHorizontal:30,
        paddingVertical:4,
    },
    cancelButtonView:{
        width:'100%',
        paddingVertical:20,
    },
    optionsHeading:{
        color: '#000000',
        fontSize: 17,
        fontWeight: '600',
        marginLeft:20
    },
    cancelButton:{
        backgroundColor: '#E9F4FF',
        paddingVertical:20,
        borderRadius:10,
        borderWidth:1,
        borderColor:'#6EB1FF',
    },
    cancelButtonText:{
        color:'#1B4080',
        fontSize:17,
        fontWeight:'600',
        textAlign:'center'
    }
});

export default CreatePostForumEventModal;
