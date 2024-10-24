import { Height } from '@mui/icons-material';
import React from 'react';
import { Box } from '@mui/material';
import { List } from '@mui/material';
import { ListItem } from '@mui/material';
import { ListItemAvatar } from '@mui/material';
import { Avatar } from '@mui/material';
import { ListItemText } from '@mui/material';
import { Typography } from '@mui/material';
import { Chip } from '@mui/material';
import { Stack } from '@mui/material';
import { Paper } from '@mui/material';
import ReplyIcon from '@mui/icons-material/Reply';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import IconButton from '@mui/material/IconButton';


const ChatArea = () => {
    return (
        <Box sx={{ overflowY: "auto", flex: "1 0 0", background: "#f9f9f9" }}>
            <Stack direction="row" justifyContent="center" sx={{ py: 2, position: "sticky", top: 0, zIndex: 2, background: "#f9f9f9" }}>
                <Chip label="Hoy" />
            </Stack>
            <List sx={{ p: 0, overflowY: "auto", flex: "1 0 0" }}>
                <ListItem sx={{ mb: 2 }} >
                    <Box sx={{ display: "flex", width: "80%" }}>
                        <ListItemAvatar>
                            <Avatar alt="Remy Sharp" src="/static/images/avatar/1.jpg" />
                        </ListItemAvatar>
                        <Paper sx={{ width: "100%", p: 1.5 }}>
                            <ListItemText
                                sx={{ m: 0 }}
                                primary="Brunch this weekend?"
                                secondary={
                                    <React.Fragment>
                                        <Typography
                                            variant="body2"
                                        >
                                            Ali Connors
                                        </Typography>
                                        {" — I'll be in n your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing eryour neighborhood doing errands this…"}
                                    </React.Fragment>
                                }
                            />
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                                <Typography variant="body2">
                                    09:30
                                </Typography>
                                <Box>
                                    <IconButton size='small'>
                                        <ReplyIcon fontSize='small' />
                                    </IconButton>
                                    <IconButton size='small' color='error'>
                                        <DeleteOutlineIcon fontSize='small' />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Paper>
                    </Box>
                </ListItem>

                <ListItem sx={{ flexDirection: "row-reverse", mb: 2 }}>
                    <Box sx={{ display: "flex", width: "80%", flexDirection: "row-reverse" }}>
                        <ListItemAvatar sx={{ display: "flex", flexDirection: "row-reverse" }}>
                            <Avatar alt="Remy Sharp" src="/static/images/avatar/1.jpg" />
                        </ListItemAvatar>
                        <Paper sx={{ width: "100%", p: 1.5, bgcolor: "#4189E633 !important", }}>
                            <ListItemText
                                sx={{ m: 0 }}
                                primary="Brunch this weekend?"
                                secondary={
                                    <React.Fragment>
                                        <Typography
                                            variant="body2"
                                        >
                                            Ali Connors
                                        </Typography>
                                        {" — I'll be in n your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing eryour neighborhood doing errands this…"}
                                    </React.Fragment>
                                }
                            />
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                                <Typography variant="body2">
                                    09:30
                                </Typography>
                                <Box>
                                    <IconButton size='small'>
                                        <ReplyIcon fontSize='small' />
                                    </IconButton>
                                    <IconButton size='small' color='error'>
                                        <DeleteOutlineIcon fontSize='small' />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Paper>
                    </Box>
                </ListItem>

                <ListItem sx={{ mb: 2 }} >
                    <Box sx={{ display: "flex", width: "80%" }}>
                        <ListItemAvatar>
                            <Avatar alt="Remy Sharp" src="/static/images/avatar/1.jpg" />
                        </ListItemAvatar>
                        <Paper sx={{ width: "100%", p: 1.5 }}>
                            <ListItemText
                                sx={{ m: 0 }}
                                primary="Brunch this weekend?"
                                secondary={
                                    <React.Fragment>
                                        <Typography
                                            variant="body2"
                                        >
                                            Ali Connors
                                        </Typography>
                                        {" — I'll be in n your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing eryour neighborhood doing errands this…"}
                                    </React.Fragment>
                                }
                            />
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                                <Typography variant="body2">
                                    09:30
                                </Typography>
                                <Box>
                                    <IconButton size='small'>
                                        <ReplyIcon fontSize='small' />
                                    </IconButton>
                                    <IconButton size='small' color='error'>
                                        <DeleteOutlineIcon fontSize='small' />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Paper>
                    </Box>
                </ListItem>

                <ListItem sx={{ flexDirection: "row-reverse", mb: 2 }}>
                    <Box sx={{ display: "flex", width: "80%", flexDirection: "row-reverse" }}>
                        <ListItemAvatar sx={{ display: "flex", flexDirection: "row-reverse" }}>
                            <Avatar alt="Remy Sharp" src="/static/images/avatar/1.jpg" />
                        </ListItemAvatar>
                        <Paper sx={{ width: "100%", p: 1.5, bgcolor: "#4189E633 !important", }}>
                            <ListItemText
                                sx={{ m: 0 }}
                                primary="Brunch this weekend?"
                                secondary={
                                    <React.Fragment>
                                        <Typography
                                            variant="body2"
                                        >
                                            Ali Connors
                                        </Typography>
                                        {" — I'll be in n your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing ern your neighborhood doing eryour neighborhood doing errands this…"}
                                    </React.Fragment>
                                }
                            />
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                                <Typography variant="body2">
                                    09:30
                                </Typography>
                                <Box>
                                    <IconButton size='small'>
                                        <ReplyIcon fontSize='small' />
                                    </IconButton>
                                    <IconButton size='small' color='error'>
                                        <DeleteOutlineIcon fontSize='small' />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Paper>
                    </Box>
                </ListItem>

            </List>


        </Box>
    )
}

export default ChatArea