import React, { useState, useEffect } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid, Link, TextField, Typography, useTheme, useMediaQuery } from '@mui/material';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import useSound from 'use-sound';
import notificacion from '../assets/notification-begin.mp3';
import Container from '@mui/material/Container';
import EditNotificationsIcon from '@mui/icons-material/EditNotifications';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
// import { io } from 'socket.io-client';

const TablaPreguntasPorResponder = () => {
    const { usuario, setUsuario, preguntasPorResponder, setPreguntasPorResponder, preguntasRespondidas, setPreguntasRespondidas, numNot, setNumNot, soundEnabled, setSoundEnabled } = useUsuario();
    const [editarRespuesta, setEditarRespuesta] = useState('');
    const [open, setOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [playSound] = useSound(notificacion);
    // const socketRef = React.useRef(null);
    // const [soundEnabled, setSoundEnabled] = useState(false);

    console.log('Sonido habilitado:', soundEnabled);
    // console.log('Socket:', socketRef.current);
    
    // 🔧 CARGAR DATOS INICIALES AL MONTAR EL COMPONENTE
    useEffect(() => {
        const cargarDatosIniciales = async () => {
            if (usuario && usuario._id && preguntasPorResponder.length === 0) {
                console.log('📊 Cargando preguntas por responder iniciales...');
                try {
                    const { data } = await clienteAxios.get(`/obtener-preguntas/por-responder/${usuario._id}`);
                    setPreguntasPorResponder(data);
                    setNumNot(data.length);
                    console.log(`✅ Preguntas por responder cargadas: ${data.length}`);
                } catch (error) {
                    console.error('❌ Error cargando preguntas por responder:', error);
                }
            }
        };

        cargarDatosIniciales();
    }, [usuario._id]); // Solo cargar al montar o cuando cambia el usuario

    // useEffect(() => {
    //     // Configurar socket
    //     if (!socketRef.current) {
    //         socketRef.current = io(import.meta.env.VITE_BACKEND_URL, {
    //             transports: ["websocket"],
    //             auth: { userId: usuario._id },
    //         });

    //         socketRef.current.on('preguntas', (preguntas) => {
    //             const seller = usuario.mercadolibre.user.user_id;
    //             const preguntasFiltradas = preguntas.filter(pregunta =>
    //                 pregunta.seller_id === seller
    //             );

    //             if (preguntasFiltradas.length > 0) {
    //                 setPreguntasPorResponder(preguntasFiltradas);
    //                 setNumNot(preguntasFiltradas.length);
    //                 if (soundEnabled) {
    //                     console.log('Suena la notificación');
    //                     playSound();
    //                 }
    //             }
    //         });
    //     }

    //     return () => {
    //         if (socketRef.current) {
    //             socketRef.current.disconnect();
    //             socketRef.current = null;
    //         }
    //     };
    // }, [usuario._id, setPreguntasPorResponder, setNumNot, soundEnabled, playSound]);

    const handleSaveRowEdits = async ({ }) => {
        handleClose();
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
            const { data } = await clienteAxios.get(`/obtener-preguntas/por-responder/${usuario._id}`);
            setPreguntasPorResponder(data);
            setNumNot(data.length);
            const respuestas = await clienteAxios.get(`/obtener-preguntas/respondidas/${usuario._id}`);
            setPreguntasRespondidas(respuestas.data);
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
            Cell: ({ cell }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {cell.getValue() ? cell.getValue() : 'No disponible'}
                </Typography>
            ),
        },
        {
            accessorKey: 'updatedAt',
            header: 'Fecha',
            size: 90,
            Cell: ({ renderedCellValue }) => {
                const date = new Date(renderedCellValue);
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
            Cell: ({ renderedCellValue }) =>
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
        },
        {
            accessorKey: 'answer.text',
            header: 'Respuesta Sugerida IA',
            size: 120,
            Cell: ({ renderedCellValue }) =>
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {/* {renderedCellValue ? renderedCellValue : 'No disponible'} */}
                    {renderedCellValue}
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
        <Container data-tour="preguntas-titulo" maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <EditNotificationsIcon color="primary" sx={{ fontSize: 32 }} />
                <Box>
                    <Typography variant="h5" fontWeight={600}>
                        Preguntas pendientes
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Preguntas de compradores que esperan respuesta. Podés responder manualmente o
                        activar el bot para que la IA responda automáticamente.
                    </Typography>
                </Box>
            </Box>
                    <MaterialReactTable
                        columns={columns}
                        data={preguntasPorResponder}
                        localization={{
                            ...MRT_Localization_ES,
                            noRecordsToDisplay: 'Cargando datos, por favor espere',
                        }}
                        globalFilterFn="contains"
                        editingMode="modal" //default
                        enableColumnOrdering={true}

                        enableEditing
                        positionActionsColumn="last"
                        onEditingRowSave={handleSaveRowEdits}
                        onEditingRowCancel={handleCancelRowEdits}

                        enableStickyHeader
                        enableStickyFooter
                        muiTableContainerProps={{ sx: { maxHeight: 'calc(100vh - 300px)' } }}
                        muiTablePaperProps={{
                            elevation: 0,
                            sx: {
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: 'divider',
                                overflow: 'hidden',
                            },
                        }}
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
                        <DialogTitle>Editar Respuesta Sugerida IA</DialogTitle>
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
                                        label="Respuesta Sugerida IA"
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
                            <Button variant="contained" color="primary" onClick={handleSaveRowEdits}>Enviar a Mercadolibre</Button>
                        </DialogActions>
                    </Dialog>
                </Container>
    );
};

export default TablaPreguntasPorResponder;