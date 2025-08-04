import React, { useCallback, useContext, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Image, TextInput, TouchableOpacity, Text, View } from 'react-native';
import appStyle from '../../../styles/StyleSheet';
import ForumFilterData from "../../filterHome/partials/ForumFilterData";
import SmallLoader from "../../../components/loader/SmallLoader";
import { fetchForums } from "../../forum/services/forumServices";
import { useFocusEffect } from "@react-navigation/native";
import { AuthContext } from "../../../context/AuthContext";
import ErrorModal from "../../../components/modals/ErrorModal";
import { useStore } from "../../../store/posts/postsStore";
import FilterByLocationModal from "../../../components/FilterByLocationModal";

const ViewAllForums = ({ navigation }) => {
    const { userInfo } = useContext(AuthContext);
    const { setAllForums } = useStore();

    const [searchQuery, setSearchQuery] = useState('');
    const [filterBy, setFilterBy] = useState("both");
    const [forums, setForums] = useState([]); // Store all forums data
    const [originalForums, setOriginalForums] = useState([]); // Store original forums data
    const [filteredForums, setFilteredForums] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [isFilterModal, setIsFilterModal] = useState(false);
    const [errorModalVisible, setErrorModalVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useFocusEffect(
        useCallback(() => {
            fetchData(1); // Fetch first page on focus
        }, [userInfo, filterBy])
    );

    const fetchData = async (page = 1) => {
        setIsLoading(true);
        try {
            const result = await fetchForums(userInfo, setForums, openErrorModal, searchQuery, filterBy, page);

            if (result && result.data && Array.isArray(result.data.data)) {
                const fetchedForums = result.data.data;

                setForums(prevForums => page === 1 ? fetchedForums : [...(prevForums || []), ...fetchedForums]);
                setOriginalForums(prevForums => page === 1 ? fetchedForums : [...(prevForums || []), ...fetchedForums]);
                setFilteredForums(prevFiltered => page === 1 ? fetchedForums : [...(prevFiltered || []), ...fetchedForums]);

                setHasMore(fetchedForums.length > 0);
            } else {
                console.warn('No valid data returned from fetchForums');
            }
        } catch (error) {
            openErrorModal('Error fetching forums');
        } finally {
            setIsLoading(false);
        }
    };

    const debounce = (func, delay) => {
        let timeoutId;
        return (...args) => {
            if (timeoutId) clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                func(...args);
            }, delay);
        };
    };

    // Handle search with debounce
    const handleSearch = useCallback(debounce((query) => {
        setSearchQuery(query);
    }, 300), []); // Adjust delay as necessary

    useEffect(() => {
        if (searchQuery.trim() === '') {
            setFilteredForums(originalForums); // Reset to original forums if search is empty
        } else {
            const searchWords = searchQuery.toLowerCase().split(/\s+/);
            const filtered = originalForums.filter(forum => {
                const title = forum.title.toLowerCase();
                return searchWords.some(word => title.includes(word));
            });
            setFilteredForums(filtered); // Update the filtered forums
        }
    }, [searchQuery, originalForums]);

    const openErrorModal = (message) => {
        setErrorMessage(message);
        setErrorModalVisible(true);
    };

    const handleModalClose = () => {
        setErrorModalVisible(false);
    };

    const openFilterModal = () => {
        setIsFilterModal(true);
    };

    const closeFilterModal = () => {
        setIsFilterModal(false);
    };


    const isCloseToBottom = ({layoutMeasurement, contentOffset, contentSize}) => {
        const paddingToBottom = 20; // You can adjust this value based on your needs
        return layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
    };


    const loadMoreForums = async () => {
        if (!hasMore || isLoading) return;

        const nextPage = currentPage + 1; // Increment page
        setCurrentPage(nextPage); // Update current page state
        await fetchData(nextPage); // Fetch next page
    };

    const NoData = () => (
        <View style={[appStyle.centerView, appStyle.alignItemCenter, { flex: 1, justifyContent: 'center', marginTop: 20 }]}>
            <Image
                style={{ width: 40, height: 45, marginBottom: 10 }}
                source={require('../../../assets/images/search-icon2.png')}
                resizeMode="cover"
            />
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#00000070', textAlign: 'center' }}>
                No Forum Found
            </Text>
        </View>
    );

    return (
        <View style={[styles.container]}>
            {isLoading && <SmallLoader />}

            {errorModalVisible && (
                <ErrorModal
                    isVisible={errorModalVisible}
                    message={errorMessage}
                    onClose={handleModalClose}
                />
            )}

            <View style={[appStyle.dFlexJS, appStyle.ps20, appStyle.marginTopIosForBackBtn, { paddingLeft: 20 }]}>
                <TouchableOpacity onPress={() => navigation.navigate('HomeIndex')}>
                    <Image
                        source={require('../../../assets/images/back.png')}
                        resizeMode="cover"
                        style={styles.back}
                    />
                </TouchableOpacity>
                <Text style={styles.searchText}>Forums</Text>
            </View>

            <View style={[appStyle.px20, appStyle.ps20, appStyle.dFlexJS]}>
                <View style={styles.left}>
                    <View style={[appStyle.dFlexJB]}>
                        <View style={[appStyle.dFlexJS]}>
                            <View>
                                <Image
                                    style={{ width: 25, height: 25 }}
                                    source={require('../../../assets/images/search-icon.png')}
                                    resizeMode="cover"
                                />
                            </View>
                            <View style={{ marginLeft: 10, height: 45 }}>
                                <TextInput
                                    style={[appStyle.inputSearch]}
                                    placeholder="Search here"
                                    placeholderTextColor="#888"
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    onChangeText={handleSearch} // Use debounced search handler
                                />
                            </View>
                        </View>
                        <View style={[appStyle.dFlexJE]}>
                            <TouchableOpacity activeOpacity={1} onPress={openFilterModal}>
                                <Image
                                    style={{ width: 30, height: 30 }}
                                    source={require('../../../assets/images/Filter.png')}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                onScroll={({ nativeEvent }) => {
                    if (isCloseToBottom(nativeEvent)) {
                        loadMoreForums();
                    }
                }}
                scrollEventThrottle={300}
            >
                {filteredForums.length === 0 ? <NoData /> : <ForumFilterData forums={filteredForums} />}

                {/*{hasMore && (*/}
                {/*    <TouchableOpacity style={styles.loadMoreButton} onPress={loadMoreForums}>*/}
                {/*        <Text style={styles.loadMoreText}>Load More</Text>*/}
                {/*    </TouchableOpacity>*/}
                {/*)}*/}
            </ScrollView>

            <FilterByLocationModal
                isVisible={isFilterModal}
                closeModal={closeFilterModal}
                setFilterBy={setFilterBy}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        flex: 1,
        paddingBottom: 30,
    },
    loadMoreButton: {
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#007BFF', // Example color
        marginVertical: 20,
        borderRadius: 5,
    },
    loadMoreText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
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

export default ViewAllForums;
