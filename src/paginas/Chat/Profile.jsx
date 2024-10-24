import React from 'react';
import { Box, Typography } from '@mui/material';
import {Avatar, Card, CardHeader, IconButton} from '@mui/material';

const Profile = () => {
  return (
    <Box sx={{ width: "25vw", bgcolor: "#eee", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }} >
      <Avatar src="https://material-ui.com/static/images/avatar/1.jpg" sx={{ width: "156px", height: "156px"}} />
      <Typography variant="h4" sx={{ textTransform: "uppercase", mt: 3 }}>Guillermo Stizza</Typography>
      <Typography variant="subtitle">Guillermo Stizza</Typography>
      <Typography variant="body2">Guillermo Stizza</Typography>
    </Box>
  )
}

export default Profile