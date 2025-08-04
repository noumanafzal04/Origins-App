import {BASE_URL} from "../../../config";


export const getUserSuggestedConnectionsForHome = async (userInfo,setSuggestedConnections,filterBy,page=1) => {

    try {
        const response = await fetch(BASE_URL + `/user/getSuggestedConnectionsForHome?filter=${filterBy}&page=${page}`, {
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

                setSuggestedConnections((prevForums) => page === 1 ? forumsArray : [...prevForums, ...forumsArray]);

                return result;
            } else {
                console.log('No valid data returned from fetchForums');
                return null;
            }

        }
    } catch (error) {
        console.log('Something went wrong please try again.!');
    }
};

export const getUserSuggestedConnections = async (userInfo, setSuggestedConnections, filterBy, page = 1) => {

    try {
        const response = await fetch(BASE_URL + `/user/getSuggestedConnections?filter=${filterBy}&page=${page}&per_page=10`, { // Removed extra closing brace
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data) {
                console.log(result.data);
                setSuggestedConnections(result.data);
            }
        }
    } catch (error) {
        console.log('Something went wrong, please try again!');
    }
};
