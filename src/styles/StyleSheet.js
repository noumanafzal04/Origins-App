import {Platform, StyleSheet} from 'react-native';
import generatedClasses from '../common/GeneratedClasses';


const appStyle = StyleSheet.create({


    headingColor: {
        color: '#000000',
    },
    paraColor: {
        color: '#898989',
    },
    primaryTextColor: {
        color: '#6EB1FF',
    },
    primaryColor: {
        backgroundColor: '#6EB1FF',
    },
    secondaryColor: {
        backgroundColor: '#F7F7F7',
    },
    navyColor: {
        backgroundColor: '#1B4080',
    },
    navyTextColor: {
        color: '#1B4080',
    },
    skyNavyColor: {
        backgroundColor: '#E9F4FF',
    },
    logo1: {
        height: 70,
        width: 71,
        // marginRight: 12,
        marginBottom: 20
    },

    back: {
        height: 25,
        width: 25,
        marginRight: 12,
        marginBottom: 20
    },

    heading: {
        color: '#000000',
        fontSize: 35,
        fontWeight: '800',
        marginBottom: 15,
    },
    heading3: {
        color: '#000000',
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 15,
    },
    heading1: {
        color: '#000000',
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 15,
    },
    subHeading: {
        color: '#898989',
        fontSize: 17,
        fontWeight: '400',
        marginBottom: 10,
    },
    subHeading2: {
        color: '#898989',
        fontSize: 15,
        fontWeight: '500',
        marginBottom: 10,
    },
    h3: {
        color: '#000000',
        fontSize: 14,
        fontWeight: '800',
    },

    label: {
        marginBottom: 12,
        color: '#000000',
        fontSize: 17,
        fontWeight: '700',
    },

    label3: {
        // marginBottom: 12,
        color: '#000000',
        fontSize: 16,
        fontWeight: '600',
    },
    label2: {
        marginBottom: 5,
        color: '#000000',
        fontSize: 17,
        fontWeight: '700',
    },

    input: {
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        padding: 10,
        fontSize: 14,
        color: '#000',
        paddingVertical: 13,
    },
    rememberMe: {
        marginBottom: 6,
        color: '#D5D5D5',
        fontSize: 16,
        fontWeight: '600',
    },
    forgetPassword: {
        marginBottom: 6,
        color: '#1B4080',
        fontSize: 16,
        fontWeight: '600',
    },
    rememberBox: {
        display: 'flex',
        justifyContent: 'space-between',
        flexDirection: 'row',
    },
    resetPassword: {},
    btnPrimary: {
        backgroundColor: '#6EB1FF', // Button background color
        paddingVertical: 14,
        paddingHorizontal: 10,
        borderRadius: 10,
    },

    btnPrimaryMd: {
        backgroundColor: '#6EB1FF', // Button background color
        paddingVertical: 7,
        paddingHorizontal: 10,
        borderRadius: 10,
    },

    btnprimaryOutlineSmAccept: {
        backgroundColor: '#6EB1FF',
        borderWidth: 1,
        borderColor: '#6EB1FF',
        borderRadius: 20,
        color: '#ffffff',
        fontSize: 13,
        paddingHorizontal: 20,
        paddingVertical: 8,
    },
    btnprimaryOutlineSmReject: {
        backgroundColor: '#E9F4FF',
        borderWidth: 1,
        borderColor: '#6EB1FF',
        borderRadius: 20,
        fontSize: 13,
        paddingHorizontal: 20,
        paddingVertical: 8,
        color: '#6EB1FF'
    },

    btnPrimarySplashScreen: {
        backgroundColor: '#6EB1FF', // Button background color
        width: '90%',
        paddingVertical: 14,
        paddingHorizontal: 10,
        borderRadius: 10,
    },
    dividerContainer: {
        width: '100%',
        position: 'relative'
    },
    dividerLine: {
        height: 2,
        backgroundColor: '#898989',
        marginVertical: 15
    },
    orText: {
        color: '#898989',
        fontSize: 17,
        fontWeight: '400',
        position: 'absolute',
        top: 2,
        left: '30%',
        zIndex: 11,
        backgroundColor: '#ffffff',
        paddingHorizontal: 10
    },
    centerView: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    socialIconsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        marginVertical: 20,
        width: '100%',
    },
    socialIcon: {
        // width: 110,
        // height: 70,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F7F7F7',

        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        // paddingHorizontal: 40,
        // paddingVertical: 15,
        flex:1,
        height: 60
    },
    socialIconImage: {
        width: 30,
        height: 30,
    },
    newUser: {
        marginBottom: 6,
        color: '#000000',
        fontSize: 16,
        fontWeight: '600',
    },
    createUser: {
        marginBottom: 6,
        color: '#6EB1FF',
        fontSize: 16,
        fontWeight: '600',
    },
    eyeSlash: {
        position: 'absolute',
        marginTop: 11.5,
        marginLeft: -25,
        width: 31,
        height: 31,
    },

    //homeScreen
    homeHeader: {
        // paddingVertical: 3,
        backgroundColor: '#ffffff',
        paddingVertical: 20,
    },
    homeFooter: {
        width: '100%',
        // height: 70,
        flex: 1,
        zIndex: 2,
        // paddingVertical: 15,
        // backgroundColor: 'rgba(255, 255, 255, 0.6)',
        backgroundColor: 'transparent',
        // borderWidth: 1,
        // borderColor: '#DDD',
        // borderTopLeftRadius: 20,
        // borderTopRightRadius: 20,
        // borderBottomLeftRadius: 0,
        // borderBottomRightRadius: 0,
        // backdropFilter: blur(15),
    },
    footerInner: {
        width: "100%",
        height: 80,
        paddingVertical: 15,
        // paddingBottom: Platform.OS === 'ios' ? 20 : 0
    },

    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        width: '100%',


    },
    homeHeading1: {
        color: '#000000',
        fontSize: 18,
        fontWeight: '800',
    },
    homeHeading2: {
        color: '#898989',
        fontSize: 17,
        fontWeight: '600',
    },
    homeHeading222: {
        color: '#898989',
        fontSize: 15,
        fontWeight: '600',
    },
    viewAll: {
        color: '#6EB1FF',
        fontSize: 17,
        textDecorationLine: 'underline',
    },
    eventDate: {
        color: '#6EB1FF',
        fontSize: 17,
        marginBottom: 5
    },
    suggestedCard: {
        marginTop: 10,
        // height:200,
        // backgroundColor: '#F7F7F7',

        shadowColor: '#ded4d4',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.25,
        shadowRadius: 10.00,
        elevation: 30
    },
    suggestedItem: {
        marginTop: 5,
        marginRight: 12,
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: '#fff',
        paddingVertical: 10,
        paddingHorizontal: 10
    },
    suggestedItemContent: {
        alignItems: 'center',
    },
    suggestedContentUserView: {
        justifyContent: 'center',
        width: 180,
    },
    suggestedContentUser: {
        width: '100%',
        height: 90,
        borderRadius: 20,
    },
    suggestedItemLocation: {
        position: 'absolute',
        bottom: '-15%',
        flexDirection: 'row',
        backgroundColor: '#1B4080',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    suggestedUserName: {
        textAlign: 'center',
        color: '#000000',
        fontSize: 14,
        fontWeight: '700',
    },
    crossImage1: {
        width: 25,
        height: 25,
    },
    getConnected: {
        marginTop: 10,
        flexDirection: 'row',
        backgroundColor: '#E9F4FF',
        borderColor: '#6EB1FF',
        borderWidth: 1,
        borderRadius: 20,
        // paddingHorizontal: 20,
        width: 130,
        justifyContent: "center",
        paddingVertical: 8,
    },

    getConnected2: {
        marginTop: 10,
        flexDirection: 'row',
        backgroundColor: '#E9F4FF',
        borderColor: '#6EB1FF',
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    getConnected3: {
        marginTop: 0,
        flexDirection: 'row',
        backgroundColor: '#E9F4FF',
        borderColor: '#6EB1FF',
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    suggestedForumCard: {
        marginTop: 15,
    },
    suggestedForumItem: {
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 30,
        marginRight: 12,
        // width:'100%',
        width: 320,
    },
    suggestedForumItem2: {
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 30,
        marginRight: 12,
        width: '100%',
        // width:320,
    },
    suggestedForumImage: {
        width: '100%',
        height: 130,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    suggestedForumContent: {
        paddingVertical: 20,
        paddingHorizontal: 20,
        // height:210,
    },

    suggestedContentHeading1: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 5,
    },
    suggestedContentHeading2: {
        color: '#898989',
        fontSize: 15,
        fontWeight: '600',
    },
    suggestedForumMembers: {
        flexDirection: 'row',
        marginBottom: 15,
        position: 'relative',
    },
    suggestedForumParticipantsMembers: {
        flexDirection: 'row',
        position: 'relative',
    },
    suggestedMoreMembers: {
        width: 40,
        height: 40,
        position: 'absolute',
        left: 30,
        borderColor: '#ffffff'

    },

    suggestedMoreMembers0: {
        width: 40,
        height: 40,
        position: 'absolute',
        borderRadius: 50,
        borderWidth: 2,
        borderColor: '#f8f8f8'

        // left: 30,
    },

    suggestedMoreMembers1: {
        width: 40,
        height: 40,
        position: 'absolute',
        left: 20,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: '#f8f8f8'

    },

    suggestedMoreMembers2: {
        width: 40,
        height: 40,
        position: 'absolute',
        left: 45,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: '#f8f8f8'

    },

    suggestedMoreMembers3: {
        width: 40,
        height: 40,
        position: 'absolute',
        left: 65,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: '#f8f8f8'

    },

    suggestedMoreMembers4: {
        width: 40,
        height: 40,
        position: 'absolute',
        left: 85,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: '#f8f8f8'

    },

    suggestedMoreMembers5: {
        width: 40,
        height: 40,
        position: 'absolute',
        left: 105,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: '#f8f8f8'

    },
    suggestedMemberHeading: {
        lineHeight: 24,
        marginTop: 10,
        marginLeft: 90,
        color: '#aba3a3',
        fontSize: 14,
        fontWeight: '600',
    },
    paraText:{
        color: '#898989',
        fontSize: 16,
        fontWeight: '400',
        lineHeight:21
    },

    paraText2:{
        color: '#898989',
        fontSize: 14,
        fontWeight: '400',
        lineHeight:21
    },


    suggestedMemberHeading2: {
        // lineHeight: 24,
        // marginTop: 10,
        marginLeft: 110,
        color: '#aba3a3',
        fontSize: 14,
        fontWeight: '600',
    },

    suggestedMemberJoin: {
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        paddingVertical: 4,
        paddingHorizontal: 12
    },
    suggestedFeeds: {
        marginTop: 10,
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 30,
        // height:470,
        padding: 20,
    },
    suggestedFeedImage: {
        marginTop: 10,
        width: '100%',
        height: 200,
        // borderRadius: 30,
    },
    forumFeedImage: {
        marginTop: 10,
        width: '100%',
        height: 150,
        borderRadius: 30,
    },

    suggestedThreads: {
        marginTop: 10,
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 30,
        // height:900,
        padding: 20,
    },
    suggestedThreads2: {
        marginTop: 10,
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 30,
        // height:900,
        padding: 0,
    },
    suggestedEventImage: {
        width: '100%',
        height: 150,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    suggestedEventImage1: {
        width: '100%',
        height: 150,
    },
    ps15: {
        paddingVertical: 15,
    },
    ps20: {
        paddingVertical: 20,
    },
    ps30: {
        paddingVertical: 30,
    },
    ps10: {
        paddingVertical: 10,
    },
    ps3: {
        paddingVertical: 3,
    },
    filterTabs: {
        marginRight: 10,
        paddingHorizontal: 35,
        paddingVertical: 8,
        borderWidth: 1,
        borderRadius: 30,
    },
    filterTabActive: {
        backgroundColor: '#6EB1FF',
        borderColor: '#6EB1FF',
    },
    filterTabInactive: {
        borderColor: '#898989',
        backgroundColor: '#F7F7F7',
    },
    filterTabsTextActive: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    filterTabsTextInactive: {
        color: '#898989',
        fontSize: 14,
        fontWeight: '600',
    },
    pageDetailHeading: {
        color: '#000000',
        fontSize: 19,
        fontWeight: '800',
    },
    pageDetailHeading2: {
        color: '#000000',
        fontSize: 20,
        fontWeight: '600',
        lineHeight: 30
    },
    pageHeading1: {
        color: '#000000',
        fontSize: 17,
        fontWeight: '800',
    },

    pageHeading3: {
        color: '#000000',
        fontSize: 17,
        fontWeight: '700',
    },

    marginTopIosForBackBtn: {
        marginTop: Platform.OS === 'ios' ? 25 : 0,
    },
    marginTopIosForBackBtn2: {
        marginTop: Platform.OS === 'ios' ? 40 : 0,
    },
    pageHeading2: {
        color: '#898989',
        fontSize: 17,
        fontWeight: '400',
    },
    paraTextBold: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '600',
        lineHeight: 21
    },
    postDescription: {
        backgroundColor: '#F7F7F7',
        borderColor: '#aba3a3',
        borderWidth: 1,
        borderRadius: 20,
        // height:470,
        padding: 20,
    },
    descriptionText: {
        color: '#898989',
        fontSize: 16,
        fontWeight: '400',
    },
    flex8: {
        flex: 0.8,
    },
    flex7: {
        flex: 0.7,
    },
    flex75: {
        flex: 0.75,
    },
    flex6: {
        flex: 0.6,
    },
    flex5: {
        flex: 0.5,
    },
    flex4: {
        flex: 0.4,
    },
    flex2: {
        flex: 0.2,
    },
    flex25: {
        flex: 0.25,
    },
    flex3: {
        flex: 0.3,
    },
    userName: {
        paddingTop: 20,
        color: '#000000',
        fontSize: 18,
        fontWeight: '600',
    },
    postDescriptionInner: {},
    postUserView: {
        width: 60,
        height: 60,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 50,
    },

    postUser: {
        width: 60,
        height: 60,
        borderRadius: 50,
    },
    forumUserView: {
        width: 60,
        height: 60,
        backgroundColor: '#F7F7F7',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 50,
    },
    forumUser: {
        width: 50,
        height: 50,
        borderRadius: 50,
    },

    forumUserView1: {
        width: 60,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 50,
    },
    forumUser1: {
        width: 55,
        height: 55,
        borderRadius: 50,
    },
    LocationPinView: {
        width: 55,
        height: 55,
        backgroundColor: '#F2F4FB',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 50,
    },
    LocationPinImg: {
        width: 35,
        height: 35,
        borderRadius: 50,
    },
    currentLocationTitle: {
        paddingLeft: 20,
        paddingTop: 18,
        color: '#1B4080',
        fontSize: 18,
        fontWeight: '800',
    },
    mapLocationTitle: {
        paddingTop: 0,
        color: '#000000',
        fontSize: 18,
        fontWeight: '800',
    },
    mapLocationAddress: {
        paddingTop: 13,
        color: '#898989',
        fontSize: 16,
        fontWeight: '600',
    },
    topBorder: {
        borderTopWidth: 1,
        borderColor: '#D5D5D5',
    },
    bottomBorder: {
        borderBottomWidth: 1,
        borderColor: '#D5D5D5',
    },
    flex: {
        display: 'flex',
    },
    ml5: {
        marginLeft: 5,
    },
    ml10: {
        marginLeft: 10,
    },
    ml15: {
        marginLeft: 15,
    },
    mt5: {
        marginTop: 5,
    },
    mt10: {
        marginTop: 10,
    },
    mt15: {
        marginTop: 15,
    },
    mt20: {
        marginTop: 20,
    },
    userHW: {
        width: 40,
        height: 40,
        borderRadius: 50,
    },
    userHW100: {
        width: 85,
        height: 85,
        borderRadius: 50,
    },
    userHW55: {
        width: 55,
        height: 55,
        borderRadius: 50,
    },
    userHW50: {
        width: 50,
        height: 50,
        borderRadius: 50,
    },
    userHW45: {
        width: 45,
        height: 45,
        borderRadius: 50,
    },
    userHW35: {
        width: 35,
        height: 35,
        borderRadius: 50,
    },
    userHW350: {
        width: 30,
        height: 30,
        borderRadius: 50,
    },
    userHW30: {
        width: 30,
        height: 30,
        borderRadius: 50,
    },
    userHW25: {
        width: 25,
        height: 25,
        borderRadius: 50,
    },
    userHW20: {
        width: 20,
        height: 20,
        borderRadius: 50,
    },
    pl5: {
        paddingLeft: 5,
    },
    pl10: {
        PaddingLeft: 10,
    },
    pl15: {
        PaddingLeft: 15,
    },
    pt5: {
        PaddingTop: 5,
    },
    pt10: {
        PaddingTop: 10,
    },
    pt15: {
        PaddingTop: 15,
    },
    pb10: {
        PaddingBottom: 10,
    },
    pb15: {
        PaddingBottom: 15,
    },
    pb20: {
        PaddingBottom: 20,
    },

    search: {
        flex: 1, // Takes 80% of the space
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        paddingVertical: 4,
        paddingHorizontal: 12
    },
    searchBack: {
        // flex: 1, // Takes 80% of the space
        borderWidth: 0.5,
        borderColor: '#898989',
        backgroundColor: '#F7F7F7',
        borderRadius: 10,
        paddingHorizontal: 12,
    },
    commentsSearch: {
        width: 220,
        fontSize: 16,
        color: '#898989',
    },
    messageView: {
        borderWidth: 0.5,
        borderColor: '#898989',
        backgroundColor: '#F2F4FB',
        borderRadius: 10,
        padding: 20
    },
    messageViewBottom: {
        borderWidth: 1,
        borderColor: '#E2E2E2',
        backgroundColor: '#fff',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 15,
    },
    btnPrimaryOutline: {
        paddingVertical: 13,
        paddingHorizontal: 20,
        borderRadius: 10,
        borderWidth: 1,
        backgroundColor: '#E9F4FF',
        borderColor: '#6EB1FF',
    },
    reportTextFieldView: {
        width: '100%',
        paddingHorizontal: 10,
        paddingBottom: 20,
    },
    reportTextField: {
        textAlign: 'left',
        borderRadius: 10,
        borderWidth: 0.5,
        borderColor: '#898989',
        paddingHorizontal: 20,
        paddingVertical: 15,
        color: '#898989',
        fontSize: 16,
        fontWeight: '400',
    },
    borderShadow: {
        shadowColor: '#1e1c1c',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.25,
        shadowRadius: 10.00,
        elevation: 30
    },

    borderShadow1: {
        shadowColor: '#1e1c1c',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.05,
        shadowRadius: 5.00,
        elevation: 20
    },
    heading2: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '600',
    },


    appContainer: {
        paddingTop: 50,
        paddingBottom: 30,
        paddingHorizontal: 20,
        backgroundColor: '#ffffff',
    },
    appContainerCommunity: {
        paddingTop: 20,
        paddingBottom: 30,
        paddingHorizontal: 20,
        backgroundColor: '#ffffff',
    },
    appContainerCreatePost: {
        paddingTop: 20,
        paddingBottom: 30,
        paddingHorizontal: 20,
        backgroundColor: '#ffffff',
    },
    appContainerForLocation: {
        paddingTop: 50,
        paddingBottom: 30,
        backgroundColor: '#ffffff',
    },
    appContainer20: {
        paddingHorizontal: 20,
        backgroundColor: '#ffffff',
    },
    appContainerFluid: {
        paddingTop: 50,
        paddingBottom: 30,
        backgroundColor: '#ffffff',
    },
    appContainerFluidHomeScreen: {
        paddingTop: 50,
        // paddingBottom: 20,
        backgroundColor: '#ffffff',
    },
    px20: {
        paddingHorizontal: 20
    },

    h2: {
        fontSize: 38,
        fontWeight: '700',
        color: '#444444'
    },
    h2title: {
        fontSize: 28,
        fontWeight: '500',
        color: '#444444',
        textAlign: 'center'
    },
    p: {
        color: '#808080',
        marginVertical: 8,
    },

    btnPrimaryAddBtn: {
        backgroundColor: '#26AD59', // Button background color
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 15,
    }, btnprimarySm: {
        backgroundColor: '#26AD59', // Button background color
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#26AD59'
    },
    btnprimaryOutlineSm: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#26AD59'
    },


    btnPrimarypy10: {
        backgroundColor: '#26AD59', // Button background color
        paddingVertical: 10,
        paddingHorizontal: 10,
        borderRadius: 20,
    },
    btnPrimaryJoin: {
        backgroundColor: '#26AD59', // Button background color
        paddingVertical: 10,
        paddingHorizontal: 10,
        borderRadius: 20,
    },

    btnPrimaryOutlineRemove: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#26AD59',
    },
    btnTextWhite: {
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '500',
        color: '#ffffff'
    },
    btnTextPrimary: {
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '500',
        color: '#26AD59'
    },
    btnLocationSkip: {
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '500',
        color: '#888'
    },
    btnTextPrimaryRemoveBtn: {
        textAlign: 'center',
        fontSize: 14,
        fontWeight: '400',
        color: '#26AD59'
    },

    cardBorder: {
        borderWidth: 1,
        borderColor: '#D2D2D2',
        borderRadius: 10,
        padding: 10,
    },
    orText2: {
        color: '#888',
        fontSize: 12,
        position: 'absolute',
        top: 4,
        left: '50%', // Move left edge to center
        zIndex: 11,
        backgroundColor: '#ffffff',
        paddingHorizontal: 10,
        transform: [{translateX: -55}]
    },


    btnBack: {
        marginBottom: 20,
    },
    mb15: {
        marginBottom: 15,
    },
    title: {
        color: '#474747',
        fontSize: 30,
        fontWeight: '600',
        marginBottom: 20,
    },
    fs26: {
        color: '#474747',
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 20,
    },

    titleSm: {
        color: '#474747',
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 20,
    },
    titleSm2: {
        color: '#474747',
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 10,
    },
    titleSm1: {
        color: '#474747',
        fontSize: 20,
        fontWeight: '600',
    },
    backBtnText: {
        color: '#6A6A6A',
        fontSize: 16,
        fontWeight: '500',
    },
    backBtnTextsm: {
        color: '#474747',
        fontSize: 12,
        fontWeight: '500',
    },
    image: {},


    input2: {
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
        padding: 8,
        fontSize: 14,
        color: '#000',
        paddingVertical: 11,
    },
    dropDownInput: {
        borderColor: '#D5D5D5',
    },
    formGroup: {
        marginBottom: 12,
    },
    rightView: {
        justifyContent: 'right',
        alignItems: 'center',
    },

    textCenter: {
        textAlign: 'center',
        // alignItems: 'center'
    },
    nextBtnImg: {
        width: '40%',
    },
    btnGroup: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    w25: {
        width: '25%'
    },
    w33: {
        width: '33.33%'
    },

    w50: {
        width: '50%'
    },

    w75: {
        width: '75%'
    },

    w100: {
        width: '100%'
    },

    mAuto: {
        marginHorizontal: 'auto'
    },
    dFlexJB: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dFlexJBNC: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        // alignItems: 'center',
    },
    dFlexJS: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
    },
    dFlexJE: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    dFlex: {
        flexDirection: 'row',
    },
    dFlexVSB: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },

    JustifyContentBetween: {
        justifyContent: 'space-between',
    },
    JustifyContentEvenly: {
        justifyContent: 'space-evenly',
    },
    JustifyContentAround: {
        justifyContent: 'space-around',
    },
    JustifyContentCenter: {
        justifyContent: 'center',
    },
    JustifyContentStart: {
        justifyContent: 'flex-start',
    },
    postLocationMargin: {
        marginLeft: -3
    },
    alignItemCenter: {
        alignItems: 'center',
    },
    stepText: {
        color: '#6A6A6A',
        fontSize: 12,
        fontWeight: '600',
    },
    fs12: {
        fontSize: 12,
        color: '#474747',
        fontWeight: '500'
    }
    ,
    checkBoxFontSize: {
        fontSize: 12,
        color: '#4e8f3e',
        fontWeight: '500'
    },
    unCheckBoxFontSize: {
        fontSize: 12,
        color: '#888888',
        fontWeight: '500'
    },
    col7: {
        flex: 0.70
    },
    col3: {
        flex: 0.30
    },

    // Home Screen styling


    borderBottom: {
        borderBottomWidth: 1,
    },
    borderBottom2: {
        borderBottomWidth: 2,
    },
    borderColorLight: {
        borderBottomColor: '#E4E4E4',
    },
    borderColorDark: {
        borderBottomColor: '#D2D2D2',
    },
    borderColorPrimaryActive: {
        borderBottomColor: '#26AD59',
    },
    textSecondary: {
        color: '#6A6A6A'
    },
    body: {
        paddingTop: 10,
    },


    textPrimary: {
        color: '#26AD59',
    },

    fw500: {
        fontWeight: '500'
    },

    fw600: {
        fontWeight: '600'
    },

    fw700: {
        fontWeight: '700'
    },
    fs16: {
        fontSize: 16
    }
    ,
    bgLightDark: {
        backgroundColor: '#2656cb',
    },
    bginfo: {
        backgroundColor: '#2656cb'
    },
    inputError: {
        borderColor: 'red',
    },
    errorText: {
        color: 'red',
        marginBottom: 4,
    },
    eyeIconContainer: {
        position: 'absolute',
        right: 15,
        top: 37
    },
    postCard: {
        marginBottom: 25,
    },

    postCardDate: {
        marginTop: 9,
        color: '#808080',
        fontSize: 13
    },
    postCardPostComment: {
        color: '#808080',
        fontSize: 16
    },
    postCardBottomIcon: {
        color: '#808080',
        fontSize: 14,
        marginLeft: 2
    },
    postProfileTitle: {
        color: '#444',
        fontSize: 14,
        fontWeight: '500'
    },
    postProfilelink: {
        color: '#45A7EA',
        fontSize: 11,
        fontWeight: '500'
    },
    roundedOpt: {
        backgroundColor: 'rgba(27, 116, 75, 0.10)',
        borderWidth: 1,
        borderColor: 'rgba(33, 115, 67, 0.60)',
        borderRadius: 50,
        paddingVertical: 5,
        paddingHorizontal: 10,
        marginBottom: 8,
        marginRight: 10,
    },

    optTextTitle: {
        color: '#5E5E5E',
        fontSize: 14,
        fontWeight: '600',
    },
    optText: {
        color: '#4E8F3E',
    },
    positionRelative: {
        position: 'relative'
    },
    bottomBtn: {
        position: 'absolute',
        bottom: 100,
        right: 20,
        zIndex: 99,
    },
    bottomBtn1: {
        position: 'absolute',
        bottom: 100,
        right: 20,
        zIndex: 99,
    },
    imgPlus: {
        width: 65,
        height: 65,
        borderRadius: 50
    }
    ,
    borderRight: {
        borderRightWidth: 1,
        marginLeft: 18,
    },
    userCommentSection: {
        marginBottom: 15,
    },
    rounded10: {
        borderRadius: 10
    },
    borderBottomInput: {
        borderTopWidth: 1,
        borderColor: 'rgba(38, 173, 89, 0.70)'
    },
    inputContainer1: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        borderBottomWidth: 1,
        borderColor: 'rgba(33, 115, 67, 0.30)',
        paddingBottom: 14,
    },
    inputContainer2: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        borderBottomWidth: 1,
        borderColor: 'rgba(33, 115, 67, 0.30)',
        paddingVertical: 14,

    },
    inputContainer3: {
        // flexDirection: 'row',
        // alignItems: 'center',
        width: '100%',
        borderWidth: 1,
        borderRadius: 15,
        paddingLeft: 10,
        borderColor: 'rgba(33, 115, 67, 0.30)',
    },
    input1: {
        flex: 1,
        // height: 50,
        marginRight: 10,
        // paddingLeft: 15,
        color: '#5E5E5E',
        fontWeight: '400'

    },
    labelColor: {
        color: '#5E5E5E',
    },

    inputTextArea: {},
    rightButton: {
        paddingRight: 15
    },
    selectLocationTitle: {
        color: '#474747',
        fontSize: 12,
        fontWeight: '500'
    }
    ,
    selectLocationDec: {
        color: '#5E5E5E',
        fontSize: 11
    },

    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 50,
        borderWidth: 1,
        borderColor: '#D5D5D5',
        paddingHorizontal: 10,
        height: 40,
        // marginTop: 10,
        marginBottom: 20,
    },
    searchContainer2: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 50,
        borderWidth: 1,
        borderColor: '#D5D5D5',
        paddingHorizontal: 10,
        height: 40,
    },
    searchIcon: {
        marginRight: 10,
    },
    inputSearch: {
        width: 200,
        flex: 1,
        fontSize: 14,
        color: '#474747',
    },
    inputSearch2: {
        width: 250,
        flex: 1,
        fontSize: 16,
        color: '#898989',
    },
    inputPy14: {
        width: 250,
        flex: 1,
        fontSize: 16,
        color: '#898989',
        paddingVertical: 14,
    },
    nTitle: {
        color: '#474747',
        fontSize: 20,
        fontWeight: '500'
    },
    nLink: {
        color: '#26AD59',
        fontSize: 12,
        fontWeight: '500'
    },
    ntitleSm: {
        color: '#474747',
        fontSize: 18,
        fontWeight: '500'
    },
    userCart: {
        borderWidth: 1,
        borderColor: '#D5D5D5',
        padding: 8,
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        // background: 'rgba(27, 116, 75, 0.10)',
    },
    userCart2: {
        borderBottomWidth: 1,
        borderColor: '#D5D5D5',
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        // background: 'rgba(27, 116, 75, 0.10)',
    },
    userCart4: {
        borderBottomWidth: 1,
        borderColor: '#D5D5D5',
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderRadius: 8,
        // background: 'rgba(27, 116, 75, 0.10)',
    },
    CardSwitch: {
        borderBottomWidth: 1,
        borderColor: '#D5D5D5',
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderRadius: 8,
        // background: 'rgba(27, 116, 75, 0.10)',
    },
    userCart4Active: {
        borderBottomWidth: 1,
        borderColor: '#1B744B80',
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderRadius: 8,
        // background: 'rgba(27, 116, 75, 0.10)',
    },
    profileCart: {
        marginHorizontal: 10,
        paddingRight: 50,
        position: 'relative'
    },
    profileTitle: {
        color: '#474747',
        fontSize: 12,
        fontWeight: '600'
    },
    profileTitle11: {
        color: '#474747',
        fontSize: 14,
        fontWeight: '600'
    },
    profileSideBarTitle: {
        color: '#474747',
        fontSize: 19,
        fontWeight: '600'
    },
    profileUserName: {
        color: '#5E5E5E',
        fontSize: 14,
        fontWeight: '400'
    },
    profileTitleUserName: {
        color: '#5E5E5E',
        fontSize: 12,
        fontWeight: '400'
    },
    badgePending: {
        backgroundColor: '#e4ad1e20',
        color: '#e4ad1e',
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 10
    },
    badgeApproved: {
        backgroundColor: '#2b691920',
        color: '#2b6919',
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 10
    },
    profileFullName: {
        color: '#474747',
        fontSize: 18,
        fontWeight: '600'
    },
    profileTitle14: {
        color: '#474747',
        fontSize: 15,
        fontWeight: '600'
    },
    profileDec: {
        color: '#5E5E5E',
        fontSize: 10,
        fontWeight: '400',
    },
    profileDec11: {
        color: '#5E5E5E',
        fontSize: 11,
        fontWeight: '400',
    },
    profileSideBarDec: {
        color: '#5E5E5E',
        fontSize: 13,
        fontWeight: '400',
    },
    timeTitle: {
        color: '#808080',
        fontSize: 10,
        fontWeight: '400',
        position: 'absolute',
        top: 0,
        right: 15
    },
    bgChatNavigation: {
        // borderTopWidth: 1,
        // borderColor: '#dddddd',
        background: 'rgba(255, 255, 255, 0.60)',
        paddingVertical: 20
    },
    chatContainer: {
        // paddingVertical: 10,
        // marginBottom: 8,
    },
    userMessage: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: 8,
    },
    guestMessage: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        marginBottom: 8,
        alignItems: 'center'
    },
    leftSide: {
        backgroundColor: '#DDDDDD', // For guest's messages
        paddingVertical: 15,
        paddingHorizontal: 15,
        borderTopRightRadius: 20,
        borderBottomRightRadius: 20,
        borderBottomLeftRadius: 20,
        maxWidth: '80%',
        // flexDirection: 'row'
    },
    rightSide: {
        backgroundColor: '#6EB1FF',
        paddingVertical: 15,
        paddingHorizontal: 15,
        borderTopRightRadius: 20,
        borderTopLeftRadius: 20,
        borderBottomLeftRadius: 20,
        maxWidth: '80%',
    },
    messageText: {
        color: '#FFFFFF',
    },
    messageTime: {
        color: '#898989',
        fontSize: 14,
        textAlign: 'right',
        // marginTop: 0,
    },
    messageTimeLight: {
        color: '#898989',
        fontSize: 14,
        textAlign: 'left',
        // marginTop: 4,
    },

    cTitle: {
        color: '#474747',
        fontSize: 16,
        fontWeight: '500',
    },
    cBtn: {
        color: '#646464',
        fontSize: 14,
        fontWeight: '600',
    },
    mb5: {
        marginBottom: 5,
    },
    mb10: {
        marginBottom: 10,
    },
    px10: {
        paddingHorizontal: 15,
    },
    communityCard: {
        borderWidth: 1,
        borderColor: '#D2D2D2',
        padding: 8,
        borderRadius: 8,
    },
    communityAnnouncementCard: {
        borderWidth: 1,
        borderColor: '#D2D2D2',
        padding: 8,
        borderRadius: 8,
    },
    cCardTitle: {
        color: '#474747',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 5,
    },
    cTitleFollowed: {
        color: '#6A6A6A',
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 5,
    },
    cCardDec: {
        color: '#6A6A6A',
        fontSize: 12,
        fontWeight: '400',
    },
    cIconCard: {
        backgroundColor: '#F3F3F3',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6

    },
    discoverCard: {
        borderWidth: 1,
        borderColor: '#D5D5D5',
        borderRadius: 10,
    },
    dImage: {
        width: '100%',
        height: 200,
        borderTopLeftRadius: 9,
        borderTopRightRadius: 9,
    },
    coverImg: {
        width: '100%',
        height: 80,
        borderBottomLeftRadius: 15,
        borderBottomRightRadius: 15,
    },
    discoverCardContent: {
        padding: 8,
    },
    dateStyle: {
        color: '#808080',
        fontSize: 10,
        fontWeight: '500',
    },
    adminBadge: {
        backgroundColor: 'rgba(27, 116, 75, 0.10)',
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#217343',
        paddingVertical: 4,
        paddingHorizontal: 9,
    },
    adminBadgeText: {
        color: '#5E5E5E',
        fontSize: 10,
        fontWeight: '500',
    },
    adminBadgeTitle: {
        color: '#474747',
        fontSize: 18,
        fontWeight: '600',
    },
    smTitle: {
        color: '#6A6A6A',
        fontSize: 10,
        fontWeight: '500',
    },
    membersTitle: {
        color: '#474747',
        fontSize: 11,
        fontWeight: '600',
    },
    p5: {
        padding: 5,
    },
    btnImg: {
        width: 42,
        height: 42,
        borderRadius: 50,
    },
    addOrDeleteTitle: {
        color: '#474747',
        fontSize: 12,
        fontWeight: '600',
    },

    addOrDeleteBtn: {
        color: '#FF6058',
        fontSize: 11,
        fontWeight: '600',
    },
    settingsTitle: {
        color: '#474747',
        fontSize: 16,
        fontWeight: '600',
    },
    addOrRemoveTitle: {
        color: '#5E5E5E',
        fontSize: 14,
        fontWeight: '600',
    },
    addOrRemoveDec: {
        color: '#5E5E5E',
        fontSize: 12,
        fontWeight: '400',
    },
    sbpTitle: {
        color: '#474747',
        fontSize: 18,
        fontWeight: '500',
    },

    sideBarIconText: {
        color: '#6A6A6A',
        fontSize: 15,
        fontWeight: '500',
    },
    sideBarIconTextLogout: {
        color: '#F01429',
        fontSize: 15,
        fontWeight: '500',
    },
    imgEditSettings: {
        position: 'absolute',
        top: 15,
        left: 118,
        zIndex: 9999,
    },
    imgEditSettings1: {
        position: 'absolute',
        top: 0,
        left: 105,
        zIndex: 9999,
    },
    inputHeight: {
        height: 50
    },
    uploadImg: {
        width: '95%',
        height: '100%'
    },
    modalStyle: {
        backgroundColor: 'white',
        width: '95%',
        paddingTop: 40,
        height: 282,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        // paddingHorizontal: 20,
    },
    btnPrimary1: {
        backgroundColor: '#26AD59', // Button background color
        paddingVertical: 14,
        paddingHorizontal: 10,
        // borderRadius: 20,
        borderBottomRightRadius: 20,
        borderBottomLeftRadius: 20,
    },
    postProfileCommunityName: {
        borderWidth: 1,
        borderRadius: 50,
        borderColor: '#1b744b',
        backgroundColor: '#4e8f3e10',
        paddingHorizontal: 15,
        paddingVertical: 6
    },
    postProfileCommunityName1: {
        borderWidth: 1,
        borderRadius: 50,
        borderColor: '#1b744b',
        backgroundColor: '#4e8f3e10',
        padding: 6,
    },
    postProfileCommunityNameText: {
        fontSize: 10,
        color: '#888888',
        fontWeight: '500',

    },
    planTitleContainer: {
        backgroundColor: '#2D92D7',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 6,
    },
    planTitle: {
        color: '#ffffff',
        fontSize: 12,
    },
    logCard: {
        borderWidth: 1,
        borderColor: '#D2D2D2',
        borderRadius: 10,
        padding: 10,
        marginBottom: 15
    },
    backButton: {
        height: 20,
        width: 9,
        marginRight: 12,
        marginBottom: 2
    },
    shuffleIcon: {
        height: 28,
        width: 42
    },

    row: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    jcb: {
        justifyContent: 'space-between',
    },
    jcs: {
        // justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    card30: {
        width: '33%',
        height: 130,
        borderWidth: 2,
        borderColor: '#ffffff'
    },
    cardImg30: {
        width: '100%',
        height: 130
    },
    communityView: {
        width: '100%',
        minHeight: 200,
    },
    cBackgroundImage: {
        flex: 1,
        resizeMode: 'cover',
        borderTopWidth: 4,
        borderBottomWidth: 2,
        borderColor: '#ffffff',
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    content: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 190,
        padding: 15
    },
    dfCol: {
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    userDpView: {
        width: 60,
        height: 60,
        backgroundColor: '#6EB1FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 50,
    },
    dpName: {
        color: '#ffffff',
        fontSize: 28,
        fontWeight: '600'
    },
    linkText: {
        color: '#1b4080',
        textDecorationLine: 'underline',
        marginTop: 10,
        fontSize: 16,
        textTransform: 'lowercase',
        fontWeight: "600",
        marginBottom: 20

    },
});

const combinedStyles = StyleSheet.create({
    ...appStyle,
    ...generatedClasses,
});


export default combinedStyles;
