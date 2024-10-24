import React from 'react';
import { Box, TextField } from '@mui/material';
import Button from '@mui/material/Button';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import InsertEmoticonIcon from '@mui/icons-material/InsertEmoticon';

const ChatFooter = () => {
    return (
        <Box sx={{ p: 1, display: "flex" }} >
            <Box sx={{ display: "flex", alignItems: "center" }} >
                <Button sx={{ minWidth: "auto", mr: 1 }} >
                    <MoreVertIcon />
                </Button>
                <Button sx={{ minWidth: "auto", mr: 1 }} >
                    <InsertEmoticonIcon />
                </Button>
            </Box>

            <Box sx={{ display: "flex", flex: 1 }}>
                <TextField
                    placeholder='Escribe un mensaje'
                    size="small"
                    sx={{
                        "& .MuiInputBase-Input": {
                            borderRadius: 0, borderRight: 0
                        },
                    }}
                    fullWidth
                />
                <Button variant='outlined' sx={{ borderRadius: 0, minWidth: "auto", height: "100%", ml: 1 }}>
                    Enviar
                </Button>
            </Box>
        </Box>

    )
}

export default ChatFooter