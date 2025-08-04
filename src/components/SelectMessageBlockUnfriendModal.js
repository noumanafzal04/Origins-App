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
import ConfirmBlockProfileModal from "./ConfirmBlockProfileModal";
import ConfirmUnfriendUserModal from "./ConfirmUnfriendUserModal";
import navigationService from "../navigation/NavigationService";

const SelectMessageBlockUnfriendModal = ({navigation, isVisible, closeModal, selectedUser, userInfo,setUnFriend}) => {
    const [isOpenBlockProfileModal, setIsOpenBlockProfileModal] = useState(false);
    const [isOpenUnfriendUserModal, setIsOpenUnfriendUserModal] = useState(false);
    const [userId, setUserId] = useState(null);
    const handleMessageView = () => {
        navigation.navigate('ChatView');
    }

    useEffect(() => {
        setUserId(selectedUser);
    }, [selectedUser]);

    const handleOpenBlockProfileModal = () => {
        setIsOpenBlockProfileModal(true);
    }
    const closeBlockProfileModal = () => {
        setIsOpenBlockProfileModal(false);
    }
    const handleOpenUnfriendUserModal = () => {
        closeModal();
        setTimeout(() => {
            setIsOpenUnfriendUserModal(true);
        }, 300);

    }
    const closeUnfriendUserModal = () => {
        setIsOpenUnfriendUserModal(false);
    }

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
                        <View style={{alignItems: 'center'}}>
                            <View style={styles.borderView}></View>
                        </View>
                        <Text style={[appStyle.pageHeading1, appStyle.textCenter]}>Select</Text>

                        <TouchableOpacity
                            style={[appStyle.dFlexJS, appStyle.ps15]}

                            onPress={() => {
                                navigationService.navigate('ChatView', {userId, userInfo});
                                closeModal();
                            }}

                            // onPress={() => navigationService.navigate('ChatView', {userId, userInfo})}
                        >
                            <Image
                                style={{width: 40, height: 40}}
                                source={require('../assets/images/group-message.png')}
                                resizeMode="cover"
                            />
                            <Text style={styles.optionsHeading}>Message</Text>
                        </TouchableOpacity>
                        <View style={appStyle.bottomBorder}></View>

                        {/*<TouchableOpacity*/}
                        {/*    style={[appStyle.dFlexJS, appStyle.ps15]}*/}
                        {/*    onPress={handleOpenBlockProfileModal}*/}
                        {/*>*/}
                        {/*    <Image*/}
                        {/*        style={{width: 40, height: 40}}*/}
                        {/*        source={require('../assets/images/block.png')}*/}
                        {/*        resizeMode="cover"*/}
                        {/*    />*/}
                        {/*    <Text style={styles.optionsHeading}>Block profile</Text>*/}
                        {/*</TouchableOpacity>*/}
                        {/*<View style={appStyle.bottomBorder}></View>*/}

                        <TouchableOpacity
                            style={[appStyle.dFlexJS, appStyle.ps15]}
                            onPress={handleOpenUnfriendUserModal}
                        >
                            <Image
                                style={{width: 40, height: 40}}
                                source={require('../assets/images/unfriend.png')}
                                resizeMode="contain"
                            />
                            <Text style={styles.optionsHeading}>Unfriend</Text>
                        </TouchableOpacity>


                        <View style={styles.cancelButtonView}>
                            <TouchableOpacity style={styles.cancelButton} onPress={closeModal}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

            </Modal>

            <ConfirmBlockProfileModal
                isVisible={isOpenBlockProfileModal}
                closeModal={closeBlockProfileModal}
            />

            <ConfirmUnfriendUserModal
                isVisible={isOpenUnfriendUserModal}
                closeModal={closeUnfriendUserModal}
                userId={userId}
                userInfo={userInfo}
                setUnFriend={setUnFriend}
            />
        </>
    );
};

const styles = StyleSheet.create({
    modalOpen2: {},
    centeredView: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)', // semi-transparent overlay
    },
    modalView: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        // alignItems:'center',
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderTopRightRadius: 20,
        borderTopLeftRadius: 20,
    },
    borderView: {
        marginVertical: 15,
        backgroundColor: '#D5D5D5',
        borderRadius: 5,
        paddingHorizontal: 30,
        paddingVertical: 4,
    },
    cancelButtonView: {
        width: '100%',
        paddingVertical: 20,
    },
    optionsHeading: {
        color: '#000000',
        fontSize: 17,
        fontWeight: '600',
        marginLeft: 20
    },
    cancelButton: {
        backgroundColor: '#E9F4FF',
        paddingVertical: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#6EB1FF',
    },
    cancelButtonText: {
        color: '#1B4080',
        fontSize: 17,
        fontWeight: '600',
        textAlign: 'center'
    }
});

export default SelectMessageBlockUnfriendModal;
