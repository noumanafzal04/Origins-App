import 'react-native-url-polyfill/auto';
import React from 'react';
import Navigation from "./src/navigation/Navigation";
import { AuthProvider} from './src/context/AuthContext';
import {Text} from "react-native";
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';


const queryClient = new QueryClient()

function App(): React.JSX.Element {


    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <Navigation/>
            </AuthProvider>
        </QueryClientProvider>
    );
}



export default App;
