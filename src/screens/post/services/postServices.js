import {BASE_URL} from "../../../config";


export const fetchPosts = async (userInfo, setPosts, openErrorModal, searchTerm, filterBy) => {
    try {
        const response = await fetch(BASE_URL + `/post/getAll?search=${searchTerm}&filter=${filterBy}`, {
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
                setPosts(result.data);
            }

        }
    } catch (error) {
        openErrorModal('Something went wrong to fetching Posts please try again.!');
    }
};

export const fetchPostsByUser = async (userInfo, setPosts, userId, openErrorModal) => {
    try {
        const response = await fetch(BASE_URL + `/post/getSelfPosts/${userId}`, {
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
                setPosts(result.data);
                // usePostStore.getState().setPosts(result.data);

                // const shuffleArray = (array) => {
                //     for (let i = array.length - 1; i > 0; i--) {
                //         const j = Math.floor(Math.random() * (i + 1));
                //         [array[i], array[j]] = [array[j], array[i]];
                //     }
                //     return array;
                // };
                //
                // const shuffledPosts = shuffleArray([...result.data]);
                // setPosts(shuffledPosts);
            }

        }
    } catch (error) {
        openErrorModal('Something went wrong to fetching Posts please try again.!');
    }
};
