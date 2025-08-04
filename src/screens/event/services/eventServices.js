import {BASE_URL} from "../../../config";
import {Alert} from "react-native";

export const fetchEvents = async (userInfo, setEvents, openErrorModal, searchTerm, filterBy, page = 1) => {
    try {

        const response = await fetch(BASE_URL + `/event/getAll?search=${searchTerm}&filter=${filterBy}&page=${page}&per_page=10`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data && Array.isArray(result.data.data)) {
                const eventsArray = result.data.data;
                setEvents((prevEvents) => page === 1 ? eventsArray : [...prevEvents, ...eventsArray]);
                return result;
            } else {
                console.log('No valid data returned from fetchForums');
                return null;
            }

        }
    } catch (error) {
        openErrorModal('Something went wrong to fetching Events please try again.!');
    }
};

export const fetchEventsByUser = async (userInfo, setEvents, userId, openErrorModal) => {
    try {

        const response = await fetch(BASE_URL + `/event/getSelfEvents/${userId}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data) {
                // console.log(result.data)
                // usePostStore.getState().setPosts(result.data);
                setEvents(result.data);
            }

        }
    } catch (error) {
        openErrorModal('Something went wrong to fetching Events please try again.!');
    }
};
