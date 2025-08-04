// ShareUtil.js

import {Share} from 'react-native';

export const shareItem = async (item) => {
    try {
        // const message = `Check out this post: ${item.id}\n\n${item.content}`;
        const message = item.share_url ? item.share_url : '';

        console.log(message);

        const result = await Share.share({
            message: message,
        });

        if (result.action === Share.sharedAction) {
            if (result.activityType) {
                // Shared successfully
                console.log('Shared successfully');
            } else {
                // Shared but no specific activity
                console.log('Shared successfully without a specific activity type');
            }
        } else if (result.action === Share.dismissedAction) {
            // Share dismissed
            console.log('Share dismissed');
        }
    } catch (error) {
        console.error('Error sharing:', error.message);
    }
};
