import {BASE_URL} from "../../../config";

export const GetSingleTopic = async (topicId,userInfo,setTopicDetail, openErrorModal) => {
    try {
        const response = await fetch(BASE_URL + `/topic/get/${topicId}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            const result = await response.json();
            if (result && result.data) {
                console.log("Single Topic detail")
                // console.log(result.data)
                // usePostStore.getState().setPosts(result.data);
                setTopicDetail(result.data);
            }
        }
    } catch (error) {
        openErrorModal('Something went wrong to fetching Forums please try again.!');
    }
};
