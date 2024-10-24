import React from 'react';
import { Paper } from '@mui/material';
import Sidebar from '../Chat/Sidebar';
import ChatBox from '../Chat/ChatBox';
import Profile from '../Chat/Profile';

const Chat = () => {
    return (
        <Paper square elevation={0} sx={{ width: "99.7%", height: "90.5%", display: "flex", overflow: "hidden" }}>
            <Sidebar />
            <ChatBox />
            <Profile />
        </Paper>
    );
};

export default Chat