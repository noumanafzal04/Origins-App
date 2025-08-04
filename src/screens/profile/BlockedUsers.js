import React, { useCallback, useContext, useState } from "react";
import {
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import appStyle from "../../styles/StyleSheet";
import { BASE_URL, SITE_URL } from "../../config";
import navigationService from "../../navigation/NavigationService";
import { useFocusEffect } from "@react-navigation/native";
import { AuthContext } from "../../context/AuthContext";

const BlockedUsers = ({ navigation }) => {
    const { userInfo } = useContext(AuthContext);
    const [blockedUsers, setBlockedUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isVisible, setIsVisible] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);

    // Fetch Blocked Users
    const getBlockedUsers = async () => {
        try {
            const response = await fetch(BASE_URL + `/blockUser/blockedUsers`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    "Content-Type": "application/json",
                },
            });

            if (response.status === 200) {
                const result = await response.json();
                if (result && result.data) {
                    setBlockedUsers(result.data);
                }
            }
        } catch (error) {
            console.log("Something went wrong. Please try again later.", error);
        }
    };

    // Unblock a user
    const handleUnblockUser = async (blockedUserId) => {
        try {
            const response = await fetch(BASE_URL + `/blockUser/unblock`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ blocked_user_id: blockedUserId }),
            });

            if (response.status === 200) {
                const result = await response.json();
                console.log("User unblocked successfully:", result.message);
                setBlockedUsers((prevUsers) =>
                    prevUsers.filter((user) => user.blocked_user_id !== blockedUserId)
                );
            } else {
                const error = await response.json();
                console.log("Failed to unblock user:", error.message);
            }
        } catch (error) {
            console.log("Something went wrong. Please try again later.", error);
        }
    };

    // Open confirmation modal
    const openModal = (userId) => {
        setSelectedUserId(userId);
        setIsVisible(true);
    };

    // Close modal
    const closeModal = () => {
        setIsVisible(false);
        setSelectedUserId(null);
    };

    // Confirm Unblock
    const handleConfirm = () => {
        handleUnblockUser(selectedUserId);
        closeModal();
    };

    useFocusEffect(
        useCallback(() => {
            getBlockedUsers();
        }, [userInfo])
    );

    const filteredUsers = blockedUsers.filter((user) =>
        user.blocked_user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[appStyle.dFlexJB, appStyle.px20]}>
                <View style={[appStyle.dFlexJS, appStyle.marginTopIosForBackBtn]}>
                    <TouchableOpacity activeOpacity={1} onPress={() => navigation.goBack()}>
                        <Image
                            source={require("../../assets/images/back.png")}
                            resizeMode="cover"
                            style={styles.back}
                        />
                    </TouchableOpacity>
                    <Text style={appStyle.pageHeading1}>Blocked Users</Text>
                </View>
            </View>

            {/* Search */}

            <View style={[appStyle.dFlexJS, appStyle.px20, {marginVertical: 20}]}>
                <View style={appStyle.search}>
                    <View style={[appStyle.dFlexJB]}>
                        <View style={[appStyle.dFlexJS]}>
                            <View>
                                <Image
                                    style={{width: 25, height: 25}}
                                    source={require('../../assets/images/search-icon.png')}
                                    resizeMode="cover"
                                />
                            </View>
                            <View style={{marginLeft: 10, height: 45}}>
                                <TextInput
                                    style={[appStyle.inputSearch2]}
                                    placeholder="Search block user here"
                                    placeholderTextColor="#888"
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    value={searchQuery}
                                    onChangeText={(text) => setSearchQuery(text)}
                                />
                            </View>
                        </View>
                    </View>
                </View>
            </View>


            {/* Blocked Users List */}
            <ScrollView style={{ marginBottom: 20 }} showsVerticalScrollIndicator={false}>
                {filteredUsers && filteredUsers.length > 0 ? (
                    filteredUsers.map((blockedItem, index) => (
                        <View key={index} style={[appStyle.px20, appStyle.ps10, appStyle.bottomBorder]}>
                            <View style={[appStyle.dFlexJB, { width: "100%", marginVertical: 5 }]}>
                                {/* User Info */}
                                <View style={appStyle.dFlexJS}>
                                    <Image
                                        style={appStyle.userHW}
                                        source={{ uri: `${SITE_URL}${blockedItem.blocked_user.profile_picture}` }}
                                        resizeMode="cover"
                                    />
                                    <Text style={[appStyle.h3, appStyle.ml10]}>
                                        {blockedItem.blocked_user.name || "No Name"}
                                    </Text>
                                </View>

                                {/* Unblock Button */}
                                <TouchableOpacity
                                    style={styles.connectionBtn2}
                                    onPress={() => openModal(blockedItem.blocked_user_id)}
                                >
                                    <Text style={{ color: "#ffffff", fontSize: 13 }}>Unblock</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                ) : (
                    <Text style={{ textAlign: "center", marginVertical: 20, fontSize: 16, color: "#666" }}>
                        No blocked users found.
                    </Text>
                )}
            </ScrollView>

            {/* Confirmation Modal */}
            <Modal
                transparent={true}
                visible={isVisible}
                onRequestClose={closeModal}
                style={{ margin: 0 }}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={appStyle.centerView}>
                            <Text style={styles.heading3}>Confirm Action</Text>
                            <Text style={[appStyle.ps20, styles.deleteContent]}>
                                Are you sure you want to unblock this user?
                            </Text>
                            <View style={[appStyle.px10, appStyle.btnGroup]}>
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={closeModal}
                                    style={[appStyle.btnPrimaryOutline, appStyle.w50, appStyle.mr5]}
                                >
                                    <Text style={[appStyle.btnTextPrimary, { color: "#6EB1FF" }]}>
                                        Cancel
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[appStyle.btnPrimary, appStyle.w50, appStyle.mx0]}
                                    onPress={handleConfirm}
                                >
                                    <Text style={appStyle.btnTextWhite}>Yes</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 30,
        backgroundColor: '#ffffff',
    },
    image: {},
    back: {
        height: 25,
        width: 25,
        marginRight: 10,
    },


    connectionBtn: {
        backgroundColor: '#1B4080',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 50,
    },
    connectionBtn2: {
        backgroundColor: '#6EB1FF',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 50,
    },

    modalContainer: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        paddingHorizontal: 10,
        // height: 300,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 25,
    },
    heading3: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '800',
    },
    deleteContent: {
        color: '#898989',
        fontSize: 18,
        fontWeight: '400',
        textAlign: 'center',
        lineHeight: 25,
    },

    modal: {
        margin: 0
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.70)',
    },
    modalContent2: {
        backgroundColor: 'white',
        paddingVertical: 20,
        paddingHorizontal: 10,
        borderRadius: 15,
        alignItems: 'center',
        width: '90%',
    },
    closeButton: {
        marginTop: 10,
        backgroundColor: '#6EB1FF',
        borderRadius: 5,
        paddingVertical: 12,
        paddingHorizontal: 20,
        width: '90%',
    },
    title: {
        fontSize: 20,
        color: '#000000',
        marginBottom: 10,
        textAlign: 'center',
        lineHeight: 22,
        fontWeight: '700',
    },
    message: {
        fontSize: 16,
        color: '#00000090',
        marginBottom: 10,
        textAlign: 'center',
        lineHeight: 22,
    },
    closeButtonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
    },

});
export default BlockedUsers;
