import {BASE_URL} from "../../../config";

export const fetchForums = async (userInfo, setForums, openErrorModal, searchTerm, filterBy, page = 1) => {
    try {
        const response = await fetch(`${BASE_URL}/forum/getAll?search=${searchTerm}&filter=${filterBy}&page=${page}&per_page=10`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data && Array.isArray(result.data.data)) {
                const forumsArray = result.data.data; // Access the actual forums data
                setForums((prevForums) => page === 1 ? forumsArray : [...prevForums, ...forumsArray]);
                // setAllForums((prevAllForums) => [...prevAllForums, ...forumsArray]);
                return result;
            } else {
                console.log('No valid data returned from fetchForums');
                return null;
            }
        } else {
            console.log('Error fetching forums: ', response.statusText);
            return null;
        }
    } catch (error) {
        console.log('Network error:', error);
        return null;
    }
};

export const fetchForumsByUser = async (userInfo, openErrorModal, userId, page = 1) => {
    try {
        const response = await fetch(`${BASE_URL}/forum/getSelfForums/${userId}?page=${page}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            // Instead of directly calling setForums here, return the result
            return result;
        } else {
            // Handle non-200 responses if necessary
            // openErrorModal('Failed to fetch forums');
            return null;
        }
    } catch (error) {
        openErrorModal('Something went wrong fetching forums, please try again!');
        return null;
    }
};

// Service to fetch data based on content type (posts, forums, events)
export const getAllTypePostByUser = async (userInfo, openErrorModal, userId, page = 1, type = 'posts') => {
    try {
        const response = await fetch(`${BASE_URL}/getAllTypePostByUser/${userId}?${type}_page=${page}&type=${type}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            console.log(result);  // Debugging line
            return result;
        } else {
            console.log("Failed to fetch data")
            // openErrorModal('Failed to fetch data');
            return null;
        }
    } catch (error) {
        console.log('Something went wrong fetching data, please try again!');
        return null;
    }
};


export const fetchThreadForums = async (userInfo, setThreadsForums, openErrorModal) => {
    try {
        const response = await fetch(BASE_URL + `/forum/getHomeScreenForums`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data) {
                // usePostStore.getState().setPosts(result.data);
                setThreadsForums(result.data);
            }
        }
    } catch (error) {
        openErrorModal('Something went wrong to fetching Forums please try again.!');
    }
};

export const getPostsAndForumsForHome = async (
    userInfo,
    setPosts,
    setThreadsForums,
    openErrorModal,
    searchTerm,
    filterBy,
    page = 1,
    limit = 7,
    currentPosts = [],
    currentThreadsForums = []
) => {
    try {
        const response = await fetch(`${BASE_URL}/getPostsAndForumsForHome?search=${searchTerm}&filter=${filterBy}&page=${page}&limit=${limit}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data) {
                setPosts([...currentPosts, ...result.data.posts]);
                setThreadsForums([...currentThreadsForums, ...result.data.threadsForums]);
            }
        }
    } catch (error) {
        console.log('Something went wrong while fetching posts. Please try again.');
    }
};




