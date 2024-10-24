import { useEffect, useState } from 'react';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import Paper from '@mui/material/Paper';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import { io } from 'socket.io-client';
import { mdTheme, darkTheme } from '../layout/dashboard/Dashboard';
import { ThemeProvider } from '@mui/material/styles';
import { Typography, Container, Snackbar, useTheme, useMediaQuery, Grid } from '@mui/material';

const MostrarConfiguracion = () => {
    const { usuario, setUsuario, loading } = useUsuario();
    const { numNot, setNumNot } = useUsuario();
    const { preguntasPorResponder, setPreguntasPorResponder } = useUsuario();
    const { preguntasRespondidas, setPreguntasRespondidas } = useUsuario();
    const [checked, setChecked] = useState(usuario.config.chatGPTEnabled);
    const [textoPrecio, setTextoPrecio] = useState(usuario.config.prompts.precio);
    const [textoMediosPago, setTextoMediosPago] = useState(usuario.config.prompts.mediosPago);
    const [textoGarantia, setTextoGarantia] = useState(usuario.config.prompts.garantia);
    const [textoEnvio, setTextoEnvio] = useState(usuario.config.prompts.envios);
    const [textoCondicionProducto, setTextoCondicionProducto] = useState(usuario.config.prompts.condicionProducto);
    const [textoOtros, setTextoOtros] = useState(usuario.config.prompts.otros);
    const [editarPromptPrecio, setEditarPromptPrecio] = useState(false);
    const [editarPromptMediosPago, setEditarPromptMediosPago] = useState(false);
    const [editarPromptGarantia, setEditarPromptGarantia] = useState(false);
    const [editarPromptEnvio, setEditarPromptEnvio] = useState(false);
    const [editarPromptCondicionProducto, setEditarPromptCondicionProducto] = useState(false);
    const [editarPromptOtros, setEditarPromptOtros] = useState(false);
    const [urlPrueba, setUrlPrueba] = useState('');
    const [preguntaPrueba, setPreguntaPrueba] = useState('');
    const [respuestaPrueba, setRespuestaPrueba] = useState('');
    const [userTheme, setUserTheme] = useState(usuario.config.theme);
    const [pruebasDiarias, setPruebasDiarias] = useState(100);
    const jwt64 = localStorage.getItem('jwt64');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        setChecked(usuario.config.chatGPTEnabled);
        setTextoPrecio(usuario.config.prompts.precio);
        setTextoMediosPago(usuario.config.prompts.mediosPago);
        setTextoGarantia(usuario.config.prompts.garantia);
        setTextoEnvio(usuario.config.prompts.envios);
        setTextoCondicionProducto(usuario.config.prompts.condicionProducto);
        setTextoOtros(usuario.config.prompts.otros);
    }, [usuario]);

    // useEffect(() => {
    //     const socket = io(import.meta.env.VITE_BACKEND_URL, { auth: { userId: usuario._id } });
    //     socket.on('connect_error', (err) => { console.log(`connect_error due to ${err.message}`); });
    //     socket.on('connect', () => { console.log('conectado'); });
    //     socket.on('disconnect', () => { console.log('desconectado'); });
    //     socket.on('preguntas', (preguntas) => {
    //         const seller_id = preguntas[0].seller_id;
    //         if (seller_id == usuario.mercadolibre.user.user_id) { setNumNot(preguntas.length); setPreguntasPorResponder(preguntas); }
    //     });
    //     socket.on('respuestas', (answers) => {
    //         const seller_id = answers[0].seller_id;
    //         if (seller_id == usuario.mercadolibre.user.user_id) { setPreguntasRespondidas(answers); }
    //     });
    //     return () => { socket.disconnect(); };
    // }, []);

    const handleChatGPTEnabled = async (event) => {
        const newChatGPTEnabled = !checked;
        setChecked(newChatGPTEnabled);
        try { await actualizarConfiguracion(usuario._id, { chatGPTEnabled: newChatGPTEnabled }); }
        catch (error) { console.log(error); }
    };
    const actualizarConfiguracion = async (id, configuracion) => {
        try {
            const { data } = await clienteAxios.put(`/configuracion/chatgpt-enabled/${id}`, configuracion);
            setUsuario((prevState) => ({
                ...prevState,
                config: { ...prevState.config, chatGPTEnabled: data.config.chatGPTEnabled, },
            }));
        } catch (error) { console.log(error); }
    };
    const handleUserTheme = async (event) => {
        setUserTheme(event.target.checked ? 'dark' : 'light');
        try {
            await actualizarTheme(usuario._id, { theme: userTheme === 'dark' ? 'light' : 'dark' });
        } catch (error) { console.log(error); }
    };
    const actualizarTheme = async (id, configuracion) => {
        try {
            const { data } = await clienteAxios.put(`/configuracion/theme/${id}`, configuracion);
            setUsuario((prevState) => ({ ...prevState, config: { ...prevState.config, theme: data.config.theme, }, }));
        } catch (error) { console.log(error); }
    };
    const handleEditarPromptPrecio = () => { setEditarPromptPrecio(true); };
    const handleActualizarPromptPrecio = async () => {
        setEditarPromptPrecio(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/precio/${usuario._id}`, {
                config: { prompts: { precio: textoPrecio, } }
            });
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        precio: data.config.prompts.precio,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };
    const handleChangePromptPrecio = (event) => { setTextoPrecio(event.target.value); };
    const handleEditarPromptMediosPago = () => { setEditarPromptMediosPago(true); };
    const handleActualizarPromptMediosPago = async () => {
        setEditarPromptMediosPago(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/medios-pago/${usuario._id}`, {
                config: {
                    prompts: {
                        mediosPago: textoMediosPago,
                    }
                }
            });
            // Actualizar el estado del usuario
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        mediosPago: data.config.prompts.mediosPago,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };
    const handleChangePromptMediosPago = (event) => { setTextoMediosPago(event.target.value); };
    const handleEditarPromptGarantia = () => { setEditarPromptGarantia(true); };
    const handleActualizarPromptGarantia = async () => {
        setEditarPromptGarantia(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/garantia/${usuario._id}`, {
                config: {
                    prompts: {
                        garantia: textoGarantia,
                    }
                }
            });
            // Actualizar el estado del usuario
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        garantia: data.config.prompts.garantia,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };
    const handleChangePromptGarantia = (event) => { setTextoGarantia(event.target.value); };
    const handleEditarPromptEnvio = () => { setEditarPromptEnvio(true); };
    const handleActualizarPromptEnvio = async () => {
        setEditarPromptEnvio(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/envio/${usuario._id}`, {
                config: {
                    prompts: {
                        envios: textoEnvio,
                    }
                }
            });
            // Actualizar el estado del usuario
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        envios: data.config.prompts.envios,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };
    const handleChangePromptEnvio = (event) => {
        setTextoEnvio(event.target.value);
    };

    const handleEditarPromptCondicionProducto = () => {
        setEditarPromptCondicionProducto(true);
    };
    const handleActualizarPromptCondicionProducto = async () => {
        setEditarPromptCondicionProducto(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/condicion-producto/${usuario._id}`, {
                config: {
                    prompts: {
                        condicionProducto: textoCondicionProducto,
                    }
                }
            });
            // Actualizar el estado del usuario
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        condicionProducto: data.config.prompts.condicionProducto,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };
    const handleChangePromptCondicionProducto = (event) => {
        setTextoCondicionProducto(event.target.value);
    };

    const handleEditarPromptOtros = () => {
        setEditarPromptOtros(true);
    };
    const handleActualizarPromptOtros = async () => {
        setEditarPromptOtros(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/otros/${usuario._id}`, {
                config: {
                    prompts: {
                        otros: textoOtros,
                    }
                }
            });
            // Actualizar el estado del usuario
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        otros: data.config.prompts.otros,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };
    const handleChangePromptOtros = (event) => {
        setTextoOtros(event.target.value);
    };

    const handleUrlPrueba = (event) => {
        setUrlPrueba(event.target.value);
    };
    const handleChangePreguntaPrueba = (event) => {
        setPreguntaPrueba(event.target.value);
    };

    const handleSubmitPrueba = async () => {
        setPruebasDiarias(pruebasDiarias - 1);
        let refreshToken = usuario.mercadolibre.authorization.refresh_token;
        
        if (pruebasDiarias === 0) {
            alert('Has alcanzado el límite de pruebas diarias. Por favor, vuelve mañana.');
            return;
        }

        try {
            const { data } = await clienteAxios.post(`/configuracion/prueba/${usuario._id}`, {

                urlPrueba: urlPrueba,
                preguntaPrueba: preguntaPrueba,
                prompts: {
                    precio: textoPrecio,
                    mediosPago: textoMediosPago,
                    garantia: textoGarantia,
                    envios: textoEnvio,
                    condicionProducto: textoCondicionProducto,
                    otros: textoOtros,

                    
                },
                refreshToken,
            });
            setRespuestaPrueba(data);
        } catch (error) {
            console.log(error);
        }
    };

    const handleLimpiarPrueba = () => {
        setUrlPrueba('');
        setPreguntaPrueba('');
        setRespuestaPrueba('');
    };

    return (
        <>
            <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
                <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                    <Typography
                        variant={isMobile ? 'h5' : 'h5'}
                        fontWeight={700}
                        color="primary"
                        gutterBottom>
                        Configuración
                    </Typography>


                    <Grid container spacing={2} alignItems="stretch">
                        <Grid item xs={12} md={6}>
                            <Paper elevation={1} sx={{ mb: 2, display: 'flex', flexDirection: 'column', height: '100%' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px', padding: '15px' }}>
                                    Respuestas Automáticas
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '10px', padding: '15px' }}>
                                    Selecciona si quieres responder automáticamente las preguntas de tus publicaciones o si quieres que te sugiera respuestas para que tú las revises y edites antes de que se publiquen.
                                </Typography>
                                <FormGroup sx={{ p: 2, m: 1, display: 'flex', flexDirection: 'column' }}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={checked}
                                                onChange={handleChatGPTEnabled}
                                                inputProps={{ 'aria-label': 'controlled' }}
                                            />
                                        }
                                        label="Responder preguntas automáticas con ChatGPT"
                                    />
                                </FormGroup>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Paper elevation={1} sx={{ mb: 2, display: 'flex', flexDirection: 'column', height: '100%' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px', padding: '15px' }}>
                                    Tema de la Interfaz
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '10px', padding: '15px' }}>
                                    Selecciona el tema de la interfaz.
                                </Typography>
                                <FormGroup sx={{ p: 2, m: 1, display: 'flex', flexDirection: 'column' }}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={userTheme === 'dark'}
                                                onChange={handleUserTheme}
                                                inputProps={{ 'aria-label': 'controlled' }}
                                            />
                                        }
                                        label="Tema Oscuro"
                                    />
                                </FormGroup>
                            </Paper>
                        </Grid>
                    </Grid>
                    {usuario.appUsers.length == 0 || usuario.appUsers[0].rol == 'Admin' ? (
                        <>
                            <Paper elevation={1} sx={{ mt: 2, mb: 2, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                                    Instrucciones para preguntas relacionadas con el precio (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                                    Da instrucciones al modelo para que responda preguntas sobre el precio de un producto. Por ejemplo:
                                    El precio es el indicado en la publicación. Puedes ver el precio en la publicación. No se hacen descuentos por cantidad. No se aceptan permutas. <span style={{ fontWeight: 'bold' }}>Importante: </span>Por ahora el modelo no es bueno al leer el precio por lo que no confie que el modelo responda con el precio preciso.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-precio"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoPrecio}
                                    disabled={!editarPromptPrecio}
                                    onChange={handleChangePromptPrecio}
                                    error={textoPrecio.length > 1000}
                                    helperText={textoPrecio.length > 1000 ? `Caracteres: ${textoPrecio.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ padding: '10px' }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptPrecio ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptPrecio}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoPrecio.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptPrecio}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            < Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={1} sx={{ mb: 2, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                                    Instrucciones para preguntas relacionadas con los medios de pago. (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                                    Da instrucciones al modelo para que responda preguntas sobre los medios de pago de un producto. Por ejemplo: Da instrucciones al modelo sobre cómo responder preguntas sobre los medios de pago de un producto. Por ejemplo: Con VISA se puede pagar hasta en 12 pagos sin interés. O puedes pagar en las siguientes redes de cobranza: .....
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-medios-pago"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoMediosPago}
                                    disabled={!editarPromptMediosPago}
                                    onChange={handleChangePromptMediosPago}
                                    error={textoMediosPago.length > 1000}
                                    helperText={textoMediosPago.length > 1000 ? `Caracteres: ${textoMediosPago.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ padding: '10px' }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptMediosPago ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptMediosPago}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoMediosPago.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptMediosPago}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            < Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={1} sx={{ mb: 2, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                                    Instrucciones para preguntas relacionadas con la garantía. (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                                    Da instrucciones al modelo para que responda preguntas sobre la garantía de un producto. Por ejemplo: El producto tiene garantía de 6 meses. La garantía cubre defectos de fabricación. La garantía no cubre daños por mal uso.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-garantia"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoGarantia}
                                    disabled={!editarPromptGarantia}
                                    onChange={handleChangePromptGarantia}
                                    error={textoGarantia.length > 1000}
                                    helperText={textoGarantia.length > 1000 ? `Caracteres: ${textoGarantia.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ padding: '10px' }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptGarantia ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptGarantia}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoGarantia.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptGarantia}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            < Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={1} sx={{ mb: 2, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                                    Instrucciones para preguntas relacionadas con los envíos. (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                                    Da instrucciones al modelo para que responda preguntas sobre los envíos de un producto. Por ejemplo: El envío es gratis a todo el país. El envío se realiza por MercadoEnvíos.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-envio"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoEnvio}
                                    disabled={!editarPromptEnvio}
                                    onChange={handleChangePromptEnvio}
                                    error={textoEnvio.length > 1000}
                                    helperText={textoEnvio.length > 1000 ? `Caracteres: ${textoEnvio.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ padding: '10px' }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptEnvio ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptEnvio}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoEnvio.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptEnvio}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            < Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={1} sx={{ mb: 2, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                                    Instrucciones para preguntas relacionadas con la condición del producto. (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                                    Da instrucciones al modelo para que responda preguntas sobre la condición del producto. Por ejemplo: El producto es nuevo. El producto es usado. El producto es reacondicionado.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-condicion-producto"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoCondicionProducto}
                                    disabled={!editarPromptCondicionProducto}
                                    onChange={handleChangePromptCondicionProducto}
                                    error={textoCondicionProducto.length > 1000}
                                    helperText={textoCondicionProducto.length > 1000 ? `Caracteres: ${textoCondicionProducto.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ padding: '10px' }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptCondicionProducto ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptCondicionProducto}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoCondicionProducto.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptCondicionProducto}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            < Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={1} sx={{ mb: 2, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                                    Otras instrucciones importantes. (10000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                                    Da instrucciones al modelo para otros temas que consideres importantes. Por ejemplo sobre la disponibilidad del producto, sobre la reputación del vendedor, sobre la ubicación del vendedor, devoluciones, etc.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-otros"
                                    multiline
                                    maxRows={20}
                                    minRows={10}
                                    value={textoOtros}
                                    disabled={!editarPromptOtros}
                                    onChange={handleChangePromptOtros}
                                    error={textoOtros.length > 10000}
                                    helperText={textoOtros.length > 10000 ? `Caracteres: ${textoOtros.length}. Ingrese como máximo 10000 caracteres` : ''}
                                    sx={{ padding: '10px' }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptOtros ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptOtros}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoOtros.length < 10000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptOtros}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            < Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={1} sx={{ mb: 2, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                                    Prueba tu configuración
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                                    De acuerdo a las instrucciones que le diste al modelo, escribe una pregunta y YoBot te responderá.<br />
                                    Usa el ID de producto de Mercadolibre.<br />
                                    Afina tus instrucciones hasta que el modelo responda de la forma que quieres.<br />
                                    Tienes 100 pruebas diarias para probar tu configuración.<br />
                                    Te quedan {pruebasDiarias} pruebas diarias.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-url"
                                    label="Url del producto de Mercadolibre"
                                    minRows={2}
                                    value={urlPrueba}
                                    onChange={handleUrlPrueba}
                                    error={urlPrueba.length > 400}
                                    helperText={urlPrueba.length > 400 ? `Caracteres: ${urlPrueba.length}. Ingrese como máximo 400 caracteres` : ''}
                                    sx={{ padding: '5px' }}
                                />
                                <br />
                                <TextField
                                    id="outlined-multiline-flexible-prueba"
                                    label="Escribe una pregunta para probar tu configuración"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={preguntaPrueba}
                                    onChange={handleChangePreguntaPrueba}
                                    error={preguntaPrueba.length > 500}
                                    helperText={preguntaPrueba.length > 500 ? `Caracteres: ${preguntaPrueba.length}. Ingrese como máximo 500 caracteres` : ''}
                                    sx={{ padding: '5px' }}
                                />
                                <br />
                                <TextField
                                    id="outlined-multiline-flexible-respuesta"
                                    label="Respuesta de YoBot"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    disabled
                                    value={respuestaPrueba}
                                    sx={{ padding: '5px' }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {urlPrueba.length < 400 && preguntaPrueba.length < 500 ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleSubmitPrueba}>
                                            Probar
                                        </Button>
                                    ) : (
                                        <Button variant="contained" size="medium" disabled>
                                            Probar
                                        </Button>
                                    )}
                                    <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleLimpiarPrueba}>
                                        Limpiar
                                    </Button>
                                </Box>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px', marginTop: '15px', textAlign: 'center' }}>
                                    Te quedan {pruebasDiarias} pruebas diarias.
                                </Typography>
                            </Paper>
                        </>) : null}
                </Container>
            </ThemeProvider>
        </>
    );
};
export default MostrarConfiguracion;