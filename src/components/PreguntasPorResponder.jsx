import React, { useEffect, useState } from 'react';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import { io } from 'socket.io-client';
import useSound from 'use-sound';
import notificacion from '../assets/notification-begin.mp3';
import { darkTheme, mdTheme } from '../layout/dashboard/Dashboard';
import Container from '@mui/material/Container';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid, Link, TextField, ThemeProvider, Typography } from '@mui/material';


const TablaPreguntasPorResponder = () => {
    const { usuario, setUsuario, preguntasPorResponder, setPreguntasPorResponder, preguntasRespondidas, setPreguntasRespondidas, numNot, setNumNot } = useUsuario();
    const [editarRespuesta, setEditarRespuesta] = useState('');
    const [open, setOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null); // Nuevo estado para mantener la fila seleccionada
    const [playSound] = useSound(notificacion);
    const [userTheme, setUserTheme] = React.useState(usuario.config.theme);


    useEffect(() => {
        const socket = io(import.meta.env.VITE_BACKEND_URL, {
            auth: { userId: usuario._id }
        });
        socket.on('connect_error', (err) => {
            console.log(`connect_error due to ${err.message}`);
        });
        socket.on('connect', () => {
            console.log('conectado');
        });
        socket.on('disconnect', () => {
            console.log('desconectado');
        });
        socket.on('preguntas', (preguntas) => {
            const seller_id = preguntas[0].seller_id;
            if (seller_id == usuario.mercadolibre.user.user_id) {
                setNumNot(preguntas.length);
                setPreguntasPorResponder(preguntas);
            }
        });
        return () => {
            socket.disconnect();
        };
    }, []);

    const handleSaveRowEdits = async ({ }) => {
        handleClose();
        try {
            const { data } = await clienteAxios.post('/enviar-respuesta-nmanual-ml/envio', {
                _id: selectedRow._id,
                id: selectedRow.id,
                seller_id: selectedRow.seller_id,
                respuestaEditada: editarRespuesta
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

    const handleCancelRowEdits = () => {
        // Reset validation errors when canceling row edits
        setValidationErrors({});
    };

    const columns = [
        {
            accessorKey: 'item_id',
            header: 'Item ID',
            size: 50,
            Cell: ({ cell }) =>
                <Typography variant="body1">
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
                return <Typography variant="body1">{formattedDate}</Typography>
            },
        },
        {
            accessorKey: 'text',
            header: 'Pregunta',
            size: 120,
            Cell: ({ cell }) =>
                <Typography variant="body1">
                    {cell.getValue()}
                </Typography>
        },
        {
            accessorKey: 'answer.text',
            header: 'Respuesta chatGPT',
            size: 120,
            Cell: ({ cell }) =>
                <Typography variant="body1">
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
            <div style={{ margin: '25px' }}>
                <ThemeProvider theme={userTheme == 'light' ? mdTheme : darkTheme}>
                    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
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
                            muiTableContainerProps={{ sx: { maxHeight: '500px' } }}
                            muiTableHeadCellProps={{
                                //no useTheme hook needed, just use the `sx` prop with the theme callback
                                sx: (theme) => ({
                                    backgroundColor: theme.palette.primary.main,
                                }),
                            }}
                            renderTopToolbarCustomActions={({ table }) => (
                                <Box sx={{ display: 'flex', gap: '1rem', p: '4px' }}>
                                    <Typography variant="h4" color="primary" gutterBottom>
                                        Preguntas Por Responder
                                    </Typography>
                                </Box>
                            )}
                            initialState={{
                                sorting: [{ id: 'updatedAt', desc: true }],
                            }}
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
                                                sx={{ textDecoration: 'none' }} // Quitamos el subrayado del enlace
                                            >
                                                <Typography variant="subtitle2"> {/* Agregamos subrayado al título */}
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
                                            label="Respuesta chatGPT"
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
            </div>
        </>
    );
};

export default TablaPreguntasPorResponder;