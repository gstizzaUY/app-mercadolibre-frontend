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
import { Typography, Container } from '@mui/material';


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

    useEffect(() => {
        setChecked(usuario.config.chatGPTEnabled);
        setTextoPrecio(usuario.config.prompts.precio);
        setTextoMediosPago(usuario.config.prompts.mediosPago);
        setTextoGarantia(usuario.config.prompts.garantia);
        setTextoEnvio(usuario.config.prompts.envios);
        setTextoCondicionProducto(usuario.config.prompts.condicionProducto);
        setTextoOtros(usuario.config.prompts.otros);
    }, [usuario]);

    useEffect(() => {
        const socket = io(import.meta.env.VITE_BACKEND_URL, { auth: { userId: usuario._id } });
        socket.on('connect_error', (err) => { console.log(`connect_error due to ${err.message}`); });
        socket.on('connect', () => { console.log('conectado'); });
        socket.on('disconnect', () => { console.log('desconectado'); });
        socket.on('preguntas', (preguntas) => {
            const seller_id = preguntas[0].seller_id;
            if (seller_id == usuario.mercadolibre.user.user_id) { setNumNot(preguntas.length); setPreguntasPorResponder(preguntas); }
        });
        socket.on('respuestas', (answers) => {
            const seller_id = answers[0].seller_id;
            if (seller_id == usuario.mercadolibre.user.user_idd) { setPreguntasRespondidas(answers); }
        });
        return () => { socket.disconnect(); };
    }, []);

    const handleChatGPTEnabled = async (event) => {
        const newChatGPTEnabled = !checked;
        setChecked(newChatGPTEnabled);
        // Actualizar la base de datos
        try { await actualizarConfiguracion(usuario._id, { chatGPTEnabled: newChatGPTEnabled }); }
        catch (error) { console.log(error); }
    };
    const actualizarConfiguracion = async (id, configuracion) => {
        try {
            const { data } = await clienteAxios.put(`/configuracion/chatgpt-enabled/${id}`, configuracion);
            // Actualizar el estado del usuario
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    chatGPTEnabled: data.config.chatGPTEnabled,
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    const handleUserTheme = async (event) => {
        setUserTheme(event.target.checked ? 'dark' : 'light');
        try {
            await actualizarTheme(usuario._id, { theme: userTheme === 'dark' ? 'light' : 'dark' });
        } catch (error) {
            console.log(error);
        }
    };
    const actualizarTheme = async (id, configuracion) => {
        try {
            const { data } = await clienteAxios.put(`/configuracion/theme/${id}`, configuracion);
            console.log(data);
            // Actualizar el estado de theme en el usuario
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    theme: data.config.theme,
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    const handleEditarPromptPrecio = () => {
        setEditarPromptPrecio(true);
    };
    const handleActualizarPromptPrecio = async () => {
        setEditarPromptPrecio(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/precio/${usuario._id}`, {
                config: {
                    prompts: {
                        precio: textoPrecio,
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
                        precio: data.config.prompts.precio,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };
    const handleChangePromptPrecio = (event) => {
        setTextoPrecio(event.target.value);
    };

    const handleEditarPromptMediosPago = () => {
        setEditarPromptMediosPago(true);
    };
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
    const handleChangePromptMediosPago = (event) => {
        setTextoMediosPago(event.target.value);
    };

    const handleEditarPromptGarantia = () => {
        setEditarPromptGarantia(true);
    };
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
    const handleChangePromptGarantia = (event) => {
        setTextoGarantia(event.target.value);
    };

    const handleEditarPromptEnvio = () => {
        setEditarPromptEnvio(true);
    };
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
                }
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
                <Container maxWidth="lg" style={{ marginTop: "30px" }}>
                    {/* <Typography variant="h6" color={'primary'} gutterBottom sx={{ marginLeft: '25px', marginTop: '20px' }}>
                        Configuración
                    </Typography> */}
                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <FormGroup sx={{ p: 2, m: 2, display: 'flex', flexDirection: 'column' }}>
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

                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <FormGroup sx={{ p: 2, m: 2, display: 'flex', flexDirection: 'column' }}>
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

                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                            Prompt Precio
                        </Typography>
                        <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                            El prompt precio es el texto que se le muestra al modelo para que responda preguntas sobre el precio de un producto.
                        </Typography>
                        <TextField
                            id="outlined-multiline-flexible-precio"
                            //label="De instrucciones al modelo para que responda preguntas sobre el precio"
                            multiline
                            maxRows={4}
                            minRows={4}
                            value={textoPrecio}
                            disabled={!editarPromptPrecio}
                            onChange={handleChangePromptPrecio}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            {!editarPromptPrecio ? (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptPrecio}>
                                    Editar
                                </Button>
                            ) : (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptPrecio}>
                                    Actualizar
                                </Button>
                            )}
                        </Box>
                    </Paper>

                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                            Prompt Medios de Pago
                        </Typography>
                        <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                            El prompt medios de pago es el texto que se le muestra al modelo para que responda preguntas sobre los medios de pago.
                        </Typography>
                        <TextField
                            id="outlined-multiline-flexible-medios-pago"
                            //label="De instrucciones al modelo para que responda preguntas sobre medios de pago"
                            multiline
                            maxRows={4}
                            minRows={4}
                            value={textoMediosPago}
                            disabled={!editarPromptMediosPago}
                            onChange={handleChangePromptMediosPago}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            {!editarPromptMediosPago ? (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptMediosPago}>
                                    Editar
                                </Button>
                            ) : (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptMediosPago}>
                                    Actualizar
                                </Button>
                            )}
                        </Box>
                    </Paper>

                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                            Prompt Garantía
                        </Typography>
                        <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                            El prompt garantía es el texto que se le muestra al modelo para que responda preguntas sobre la garantía de un producto.
                        </Typography>
                        <TextField
                            id="outlined-multiline-flexible-garantia"
                            // label="De instrucciones al modelo para que responda preguntas sobre garantía"
                            multiline
                            maxRows={4}
                            minRows={4}
                            value={textoGarantia}
                            disabled={!editarPromptGarantia}
                            onChange={handleChangePromptGarantia}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            {!editarPromptGarantia ? (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptGarantia}>
                                    Editar
                                </Button>
                            ) : (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptGarantia}>
                                    Actualizar
                                </Button>
                            )}
                        </Box>
                    </Paper>

                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                            Prompt Envíos
                        </Typography>
                        <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                            El prompt envíos es el texto que se le muestra al modelo para que responda preguntas sobre los envíos de un producto.
                        </Typography>
                        <TextField
                            id="outlined-multiline-flexible-envio"
                            // label="De instrucciones al modelo para que responda preguntas sobre envío"
                            multiline
                            maxRows={4}
                            minRows={4}
                            value={textoEnvio}
                            disabled={!editarPromptEnvio}
                            onChange={handleChangePromptEnvio}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            {!editarPromptEnvio ? (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptEnvio}>
                                    Editar
                                </Button>
                            ) : (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptEnvio}>
                                    Actualizar
                                </Button>
                            )}
                        </Box>
                    </Paper>

                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                            Prompt Condición del Producto
                        </Typography>
                        <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                            El prompt condición del producto es el texto que se le muestra al modelo para que responda preguntas sobre la condición del producto.
                        </Typography>
                        <TextField
                            id="outlined-multiline-flexible-condicion-producto"
                            // label="De instrucciones al modelo para que responda preguntas sobre la condición del producto"
                            multiline
                            maxRows={4}
                            minRows={4}
                            value={textoCondicionProducto}
                            disabled={!editarPromptCondicionProducto}
                            onChange={handleChangePromptCondicionProducto}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            {!editarPromptCondicionProducto ? (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptCondicionProducto}>
                                    Editar
                                </Button>
                            ) : (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptCondicionProducto}>
                                    Actualizar
                                </Button>
                            )}
                        </Box>
                    </Paper>

                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                            Prompt Otros
                        </Typography>
                        <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                            El prompt otros es el texto que se le muestra al modelo para que responda preguntas sobre otros temas.
                        </Typography>
                        <TextField
                            id="outlined-multiline-flexible-otros"
                            //label="De instrucciones al modelo para que responda preguntas sobre otros temas"
                            multiline
                            maxRows={4}
                            minRows={4}
                            value={textoOtros}
                            disabled={!editarPromptOtros}
                            onChange={handleChangePromptOtros}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            {!editarPromptOtros ? (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptOtros}>
                                    Editar
                                </Button>
                            ) : (
                                <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptOtros}>
                                    Actualizar
                                </Button>
                            )}
                        </Box>
                    </Paper>

                    <Paper elevation={0} sx={{ p: 2, m: 3, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" color={'primary'} gutterBottom sx={{ marginLeft: '15px', marginTop: '10px', marginBottom: '5px' }}>
                            Prueba tus prompts
                        </Typography>
                        <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px' }}>
                            Prueba tus prompts con el modelo de ChatGPT. Escribe una pregunta y el modelo te responderá.
                        </Typography>
                        <TextField
                            id="outlined-multiline-flexible-url"
                            label="URL de un producto de mercadolibre"
                            minRows={2}
                            value={urlPrueba}
                            onChange={handleUrlPrueba}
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
                        />
                        <br />
                        <TextField
                            id="outlined-multiline-flexible-respuesta"
                            label="Respuesta de ChatGPT"
                            multiline
                            maxRows={4}
                            minRows={4}
                            disabled
                            value={respuestaPrueba}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleSubmitPrueba}>
                                Probar
                            </Button>
                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleLimpiarPrueba}>
                                Limpiar
                            </Button>
                        </Box>
                    </Paper>
                </Container>
            </ThemeProvider>
        </>
    );
};

export default MostrarConfiguracion;