import {create} from 'zustand';

const useStore = create((set) => ({
    allPosts: [],
    allForums: [],
    allEvents: [],
    setAllPosts: (newPosts) => set({allPosts: newPosts}),
    setAllForums: (newForums) => set({allForums: newForums}),
    setAllEvents: (newEvents) => set({allEvents: newEvents}),
}));

export {useStore};


// const alleelVideoStore = create((set) => ({
//     reelVideoRef: false,
//
//     setReelVideoRef: (newRef) => set({ reelVideoRef: newRef }),
// }));
//
//
// export { useReelVideoStore
// };
