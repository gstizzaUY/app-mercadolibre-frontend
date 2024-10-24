import React from 'react';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { red } from '@mui/material/colors';


const SidebarHeader = () => {
    return (
            <Card sx={{ bgcolor: 'primary.main', borderRadius: 0, color: "primary.contrastText" }}>
                <CardHeader
                    avatar={
                        <Avatar>R</Avatar> 
                    }
                    action={ 
                        <IconButton aria-label="settings">
                            <MoreVertIcon />  
                        </IconButton>
                    }
                    title="Shrimp and Chorizo Paella"
                    subheader="September 14, 2016"
                />
            </Card>
    );
};

export default SidebarHeader