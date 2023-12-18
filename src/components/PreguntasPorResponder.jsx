import React, { useEffect, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid, Link, TextField, ThemeProvider, Typography, useTheme, useMediaQuery } from '@mui/material';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import { io } from 'socket.io-client';
import useSound from 'use-sound';
import notificacion from '../assets/notification-begin.mp3';
import { darkTheme, mdTheme } from '../layout/dashboard/Dashboard';
import Container from '@mui/material/Container';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';

const TablaPreguntasPorResponder = () => {
    const { usuario, setUsuario, preguntasPorResponder, setPreguntasPorResponder, preguntasRespondidas, setPreguntasRespondidas, numNot, setNumNot } = useUsuario();
    const [editarRespuesta, setEditarRespuesta] = useState('');
    const [open, setOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null); // Nuevo estado para mantener la fila seleccionada
    const [playSound] = useSound(notificacion);
    const [userTheme, setUserTheme] = React.useState(usuario.config.theme);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    // useEffect(() => {
    //     const socket = io(import.meta.env.VITE_BACKEND_URL, { auth: { userId: usuario._id } });
    //     socket.on('connect_error', (err) => { console.log(`connect_error due to ${err.message}`); });
    //     socket.on('connect', () => { console.log('conectado'); });
    //     socket.on('disconnect', () => { console.log('desconectado'); });
    //     socket.on('preguntas', (preguntas) => {
    //         console.log(preguntas);
    //         const seller = usuario.mercadolibre.user.user_id;
    //         // filtrar las preguntas del array de objetos donde el seller_id sea igual al del usuario
    //         const preguntasFiltradas = preguntas.filter(pregunta => pregunta.seller_id == seller);
    //         setNumNot(preguntasFiltradas.length);
    //         setPreguntasPorResponder(preguntasFiltradas);
    //     });
    //     return () => { socket.disconnect(); };
    // }, []);

    const handleSaveRowEdits = async ({ }) => {
        handleClose();
        console.log(usuario);
        try {
            const { data } = await clienteAxios.post('/enviar-respuesta-manual-ml/envio', {
                _id: selectedRow._id,
                id: selectedRow.id,
                seller_id: selectedRow.seller_id,
                respuestaEditada: editarRespuesta,
                appUser: usuario.appUsers.length == 0 ? usuario.mercadolibre.user.nickname : usuario.appUsers[0].nombre + ' ' + usuario.appUsers[0].apellido,
            });
        }
        catch (error) {
            console.log(error);
        }
        // Actualizar la tabla
        try {
            setTimeout(async () => {
                const { data } = await clienteAxios.get(`/obtener-preguntas/por-responder/${usuario._id}`);
                setPreguntasPorResponder(data);
                setNumNot(data.length);
                const respuestas = await clienteAxios.get(`/obtener-preguntas/respondidas/${usuario._id}`);
                setPreguntasRespondidas(respuestas.data);
            }, 1500);
        } catch (error) {
            console.log(error);
        }
    };

    const handleCancelRowEdits = () => { setValidationErrors({}); };

    const columns = [
        {
            accessorKey: 'item.title',
            header: 'Producto',
            size: 50,
            Cell: ({ cell }) =>
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {cell.getValue()}
                </Typography>
        },
        {
            accessorKey: 'updatedAt',
            header: 'Fecha',
            size: 90,
            Cell: ({ cell }) => {
                const date = new Date(cell.getValue());
                const day = date.getDate().toString().padStart(2, '0');
                const month = (date.getMonth() + 1).toString().padStart(2, '0');
                const year = date.getFullYear().toString();
                const hours = date.getHours().toString().padStart(2, '0');
                const minutes = date.getMinutes().toString().padStart(2, '0');
                const formattedDate = `${day}/${month}/${year} ${hours}:${minutes}`;
                return <Typography variant={isMobile ? 'caption' : 'body1'}>{formattedDate}</Typography>
            },
        },
        {
            accessorKey: 'text',
            header: 'Pregunta',
            size: 120,
            Cell: ({ cell }) =>
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {cell.getValue()}
                </Typography>
        },
        {
            accessorKey: 'answer.text',
            header: 'Sugerencia de YoBot',
            size: 120,
            Cell: ({ cell }) =>
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {cell.getValue()}
                </Typography>
        },
    ];

    const handleClickOpen = (row) => {
        setOpen(true);
        setSelectedRow(row.original); // Actualizar la fila seleccionada
        setEditarRespuesta(row.original.answer.text);
    };

    const handleClose = () => {
        setOpen(false);
        setEditarRespuesta(''); // Reset the response in the dialog when closing
    };

    return (
        <>
            <ThemeProvider theme={userTheme == 'light' ? mdTheme : darkTheme}>
                <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                    <Typography
                        variant={isMobile ? 'h5' : 'h5'}
                        fontWeight={700}
                        color="primary"
                        gutterBottom>
                        Preguntas Por Responder
                    </Typography>
                    <MaterialReactTable
                        columns={columns}
                        data={preguntasPorResponder}
                        localization={MRT_Localization_ES}
                        editingMode="modal" //default
                        enableEditing
                        enableColumnOrdering={true}
                        positionActionsColumn="last"
                        onEditingRowSave={handleSaveRowEdits}
                        onEditingRowCancel={handleCancelRowEdits}
                        enableStickyHeader
                        enableStickyFooter
                        muiTableContainerProps={{ sx: { maxHeight: 'calc(100vh - 300px)' } }}
                        muiTableHeadCellProps={{
                            sx: (theme) => ({
                                backgroundColor: theme.palette.background.paper,
                            }),
                        }}
                        initialState={{ sorting: [{ id: 'updatedAt', desc: true }], }}
                        renderRowActions={({ row }) => (
                            <Box sx={{ display: 'flex', gap: '1rem' }}>
                                <Button variant="contained" size="small" color="primary" sx={{ borderRadius: '2px' }} onClick={() => handleClickOpen(row)}>Editar</Button>
                            </Box>
                        )}
                        renderDetailPanel={({ row }) => (
                            <Box
                                sx={{
                                    display: 'grid',
                                    margin: 'auto',
                                    width: '100%',
                                }}
                            >

                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={2}> {/* Ajustamos el ancho de la primera columna */}
                                        <img
                                            src={row.original.item.secure_thumbnail}
                                            alt={row.original.item.title}
                                            style={{
                                                maxWidth: '100%',
                                                height: 'auto',
                                                display: 'block',
                                                marginLeft: 'auto',
                                                marginRight: 'auto',
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={8}> {/* Ajustamos el ancho de la segunda columna */}
                                        <Link
                                            href={row.original.item.permalink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            sx={{ textDecoration: 'none' }}
                                        >
                                            <Typography variant="subtitle2">
                                                {row.original.item.title}
                                            </Typography>
                                        </Link>
                                        <Typography variant="caption">
                                            Condición: {row.original.item.condition}
                                        </Typography>
                                        <br />
                                        <Typography variant="caption">
                                            Precio: {row.original.item.currency_id}{' '}
                                        </Typography>
                                        <Typography variant="caption">
                                            {row.original.item.price}
                                        </Typography>
                                        <br />
                                        <Typography variant="caption">
                                            Ventas: {row.original.item.sold_quantity}
                                        </Typography>
                                        <br />
                                        <Typography variant="caption">
                                            Stock: {row.original.item.available_quantity}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <Link href={row.original.from.permalink} target="_blank" rel="noopener noreferrer">
                                            <Typography variant="caption">
                                                Cliente: {row.original.from.nickname}
                                            </Typography>
                                        </Link>
                                        <br />
                                        <Typography variant="caption">
                                            Ciudad: {row.original.from.address.city}
                                        </Typography>
                                        <br />
                                        <Typography variant="caption">
                                            {row.original.from.address.state}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    />
                    <Dialog
                        fullWidth={true}
                        maxWidth="md"
                        open={open}
                        onClose={handleClose}
                    >
                        <DialogTitle>Editar Respuesta de chatGPT</DialogTitle>
                        <DialogContent>
                            <Box
                                noValidate
                                component="form"
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    m: 'auto',
                                    width: 'full'
                                }}
                            >
                                <FormControl sx={{ mt: 2, minWidth: 120 }}>
                                    <TextField
                                        id="outlined-multiline-flexible"
                                        label="Sugerencia de YoBot"
                                        multiline
                                        fullWidth
                                        maxRows={6}
                                        value={editarRespuesta}
                                        onChange={(e) => setEditarRespuesta(e.target.value)}
                                    />
                                </FormControl>
                            </Box>
                        </DialogContent>
                        <DialogActions>
                            <Button variant="outlined" onClick={handleClose}>Cerrar</Button>
                            <Button variant="contained" color="secondary" onClick={handleSaveRowEdits}>Enviar a Mercadolibre</Button>
                        </DialogActions>
                    </Dialog>
                </Container>
            </ThemeProvider>
            {/* </div> */}
        </>
    );
};

export default TablaPreguntasPorResponder;