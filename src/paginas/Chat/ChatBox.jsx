import React from 'react';
import { Box } from '@mui/material';
import ChatBoxHeader from '../Chat/ChatBoxHeader';
import ChatArea from './ChatArea';
import ChatFooter from './ChatFooter';

const ChatBox = () => {
    return (
        <Box sx={{ width: "50vw", display: "flex", height: "100%", flexDirection: "column"  }} >
            <ChatBoxHeader />
            <ChatArea />
            <ChatFooter />
        </Box>
    )
}

export default ChatBox