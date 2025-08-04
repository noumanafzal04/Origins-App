import {create} from 'zustand';

const useFooterTabStore = create((set) => ({
    activeTab: 'Home',

    setActiveTab: (newTab) => set({ activeTab: newTab }),
}));


export { useFooterTabStore
};