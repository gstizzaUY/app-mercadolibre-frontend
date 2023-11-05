// import React from 'react';
// import { useParams } from 'react-router-dom';
// import { Buffer } from 'buffer';
// import Avatar from '@mui/material/Avatar';
// import Button from '@mui/material/Button';
// import CssBaseline from '@mui/material/CssBaseline';
// import TextField from '@mui/material/TextField';
// import FormControlLabel from '@mui/material/FormControlLabel';
// import Checkbox from '@mui/material/Checkbox';
// import Link from '@mui/material/Link';
// import Grid from '@mui/material/Grid';
// import Box from '@mui/material/Box';
// import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
// import Typography from '@mui/material/Typography';
// import Container from '@mui/material/Container';
// import { createTheme, ThemeProvider } from '@mui/material/styles';
// import { Select } from '@mui/material';
// import MenuItem from '@mui/material/MenuItem';
// import clienteAxios from '../config/axios';

// const defaultTheme = createTheme();

// const Autenticar = () => {
//     const { token } = useParams();
//     localStorage.setItem('jwt64', token);
//     const [rol, setRol] = React.useState('administrador');

//     const decodedToken = Buffer.from(token.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
//     // Guardar jwt en localStorage
//     localStorage.setItem('token', decodedToken);


//     const handleChange = (event) => {
//         setRol(event.target.value);
//     };

//     const handleSubmit = async (event) => {
//         event.preventDefault();
//         const data = new FormData(event.currentTarget);

//         try {
//             const respuesta = await clienteAxios.post('/users', {
//                 firstName: data.get('firstName'),
//                 lastName: data.get('lastName'),
//                 email: data.get('email'),
//                 password: data.get('password'),
//                 rol: data.get('rol')
//             });

//             console.log(respuesta);
//             // window.location.href = '/app';
//         } catch (error) {
//             console.log(error);
//         }
//     }


//     return (
//         <ThemeProvider theme={defaultTheme}>
//             <Container component="main" maxWidth="xs">
//                 <CssBaseline />
//                 <Box
//                     sx={{
//                         marginTop: 8,
//                         display: 'flex',
//                         flexDirection: 'column',
//                         alignItems: 'center',
//                     }}
//                 >
//                     <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
//                         <LockOutlinedIcon />
//                     </Avatar>
//                     <Typography component="h1" variant="h5">
//                         Crea tu cuenta de YoBot
//                     </Typography>
//                     <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
//                         <Grid container spacing={2}>
//                             <Grid item xs={12} sm={6}>
//                                 <TextField
//                                     autoComplete="given-name"
//                                     name="firstName"
//                                     required
//                                     fullWidth
//                                     id="firstName"
//                                     label="Nombre"
//                                     autoFocus
//                                 />
//                             </Grid>
//                             <Grid item xs={12} sm={6}>
//                                 <TextField
//                                     required
//                                     fullWidth
//                                     id="lastName"
//                                     label="Apellido"
//                                     name="lastName"
//                                     autoComplete="family-name"
//                                 />
//                             </Grid>
//                             <Grid item xs={12}>
//                                 <TextField
//                                     required
//                                     fullWidth
//                                     id="email"
//                                     label="Email Address"
//                                     name="email"
//                                     autoComplete="email"
//                                 />
//                             </Grid>
//                             <Grid item xs={12}>
//                                 <TextField
//                                     required
//                                     fullWidth
//                                     name="password"
//                                     label="Password"
//                                     type="password"
//                                     id="password"
//                                     autoComplete="new-password"
//                                 />
//                             </Grid>
//                             <Grid item xs={12}>
//                                 {/*Implementar select de rol */}
//                                 <Select
//                                     labelId="demo-simple-select-label"
//                                     fullWidth
//                                     id="demo-simple-select"
//                                     name= "rol"
//                                     value={rol}
//                                     onChange={handleChange}

//                                 >
//                                     <MenuItem value={'administrador'}>administrador</MenuItem>
//                                     <MenuItem value={'usuario'}>usuario</MenuItem>
//                                 </Select>
//                             </Grid>
//                         </Grid>
//                         <Button
//                             type="submit"
//                             fullWidth
//                             variant="contained"
//                             sx={{ mt: 3, mb: 2 }}
//                         >
//                             Crear Cuenta
//                         </Button>
//                         <Grid container justifyContent="flex-end">
//                             <Grid item>
//                                 <Link href="#" variant="body2">
//                                     Ya te registraste? Ingresa Aquí
//                                 </Link>
//                             </Grid>
//                         </Grid>
//                     </Box>
//                 </Box>
//             </Container>
//         </ThemeProvider>
//     );
// }

// export default Autenticar





import React from 'react';
import { useParams } from 'react-router-dom';
import { Buffer } from 'buffer';


const Autenticar = () => {
    const { token } = useParams();
    localStorage.setItem('jwt64', token)

    const decodedToken = Buffer.from(token.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
    // Guardar jwt en localStorage
    localStorage.setItem('token', decodedToken);
    // Redireccionar al usuario a la página principal
    setTimeout(() => {
        window.location.href = '/app';
    }, 3000);




    return (
        <div>Autenticando ...</div>
    )
}

export default Autenticar