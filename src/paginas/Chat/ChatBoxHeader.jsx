import React from 'react';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import CallIcon from '@mui/icons-material/Call';
import { Button } from '@mui/material';

const ChatBoxHeader = () => {
    return (
        <Card 
            sx={{ bgcolor: 'primary.main', borderRadius: 0, color: "primary.contrastText" }}
            elevation={0}
        >
            <CardHeader
                avatar={
                    <>
                        <Button sx={{ minWidth: "auto", mr: 1 }}>
                            <ArrowBackIcon />
                            <Avatar>R</Avatar>
                        </Button>
                    </>
                }
                action={
                    <>
                        <IconButton>
                            <VideoCallIcon />
                        </IconButton>
                        <IconButton>
                            <VideoCallIcon />
                        </IconButton>
                        <IconButton>
                            <CallIcon />
                        </IconButton>
                    </>
                }
                title="Shrimp and Chorizo Paella"
                subheader="September 14, 2016"
            />
        </Card>
    )
}

export default ChatBoxHeader