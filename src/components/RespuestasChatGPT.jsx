import { useEffect, useState } from 'react';
import useUsuario from '../hooks/useUsuario';
import { io } from 'socket.io-client';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Box, Grid, Typography, Link, Button, useTheme, useMediaQuery } from '@mui/material';
import { ThemeProvider } from '@mui/material';
import { mdTheme, darkTheme } from '../layout/dashboard/Dashboard';
import Container from '@mui/material/Container';
import TablaPreguntasPorResponder from './PreguntasPorResponder';

const RespuestasChatGPT = () => {
    const { usuario, setUsuario } = useUsuario();
    const { preguntasRespondidas, setPreguntasRespondidas } = useUsuario();
    const [userTheme, setUserTheme] = useState(usuario.config.theme);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    console.log('preguntasRespondidas', preguntasRespondidas);

    // useEffect(() => {
    //     const socket = io(import.meta.env.VITE_BACKEND_URL, {
    //         auth: { userId: usuario._id }
    //     });
    //     socket.on('connect_error', (err) => {
    //         console.log(`connect_error due to ${err.message}`);
    //     });
    //     socket.on('connect', () => {
    //         console.log('conectado');
    //     });
    //     socket.on('disconnect', () => {
    //         console.log('desconectado');
    //     });
    //     socket.on('respuestas', (answers) => {
    //         const seller = usuario.mercadolibre.user.user_id;
    //         // filtrar las respuestas del array de objetos donde el seller_id sea igual al del usuario
    //         const respuestas = answers.filter(answer => answer.seller_id === seller);
    //         setPreguntasRespondidas(respuestas);
    //     });
    //     return () => {
    //         socket.disconnect();
    //     };
    // }, [usuario, preguntasRespondidas]);

    const columns = [
        {
            accessorKey: 'item.title',
            header: 'Producto',
            size: 200,
            Cell: ({ cell }) =>
                <Typography variant= {isMobile ? 'caption' : 'body1'}>
                    {cell.getValue()}
                </Typography>
        },
        {
            accessorKey: 'createdAt',
            header: 'Pregunta Creada en',
            size: 60,
            // formatear la fecha
            Cell: ({ cell }) => {
                const date = new Date(cell.getValue());
                const day = date.getDate().toString().padStart(2, '0');
                const month = (date.getMonth() + 1).toString().padStart(2, '0');
                const year = date.getFullYear().toString();
                const hours = date.getHours().toString().padStart(2, '0');
                const minutes = date.getMinutes().toString().padStart(2, '0');
                const formattedDate = `${day}/${month}/${year} ${hours}:${minutes}`;
                return <Typography variant= {isMobile ? 'caption' : 'body1'}>{formattedDate}</Typography>
            },
        },
        {
            accessorKey: 'text',
            header: 'Pregunta',
            size: 200,
            Cell: ({ cell }) =>
            <Typography variant= {isMobile ? 'caption' : 'body1'}>
                    {cell.getValue()}
                </Typography>
        },
        {
            accessorKey: 'updatedAt',
            header: 'Respuesta hecha en',
            size: 60,
            Cell: ({ cell }) => {
                const date = new Date(cell.getValue());
                const day = date.getDate().toString().padStart(2, '0');
                const month = (date.getMonth() + 1).toString().padStart(2, '0');
                const year = date.getFullYear().toString();
                const hours = date.getHours().toString().padStart(2, '0');
                const minutes = date.getMinutes().toString().padStart(2, '0');
                const formattedDate = `${day}/${month}/${year} ${hours}:${minutes}`;
                return <Typography variant= {isMobile ? 'caption' : 'body1'}>{formattedDate}</Typography>
            },
        },
        {
            accessorKey: 'answer.user',
            header: 'Usuario',
            size: 200,
            Cell: ({ cell }) =>{
               if (cell.getValue() !== null && cell.getValue() !== undefined && cell.getValue() !== ''){
                return <Typography variant= {isMobile ? 'caption' : 'body1'}>{cell.getValue()}</Typography>
                }else{
                    return <Typography variant= {isMobile ? 'caption' : 'body1'}>Yobot</Typography>
                }
            }
        },
        {
            accessorKey: 'answer.text',
            header: 'Respuesta final ML',
            size: 300,
            Cell: ({ cell }) =>
            <Typography variant= {isMobile ? 'caption' : 'body1'}>
                    {cell.getValue()}
                </Typography>
        },
    ];

    return (
        <>
            <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
                <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                <Typography
                        variant={isMobile ? 'h5' : 'h5'}
                        fontWeight={700}
                        color="primary"
                        gutterBottom>
                        Respuestas de Yobot
                    </Typography>
                    <MaterialReactTable
                        columns={columns}
                        data={preguntasRespondidas}
                        localization={MRT_Localization_ES}
                        editingMode="modal" //default
                        enableColumnOrdering
                        enableStickyHeader
                        enableStickyFooter
                        muiTableHeadCellProps={{
                            sx: (theme) => ({
                                backgroundColor: theme.palette.background.paper,
                            }),
                        }}
                        muiTableContainerProps={{ sx: { maxHeight: 'calc(100vh - 300px)' } }}
                        initialState={{
                            sorting: [{ id: 'updatedAt', desc: true }],
                        }}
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
                                        <Typography variant="caption" sx={{ color: '#888', marginBottom: 1 }}>
                                            Condición: {row.original.item.condition}
                                        </Typography>
                                        <br />
                                        <Typography variant="caption" sx={{ color: '#888', marginBottom: 1 }}>
                                            Precio: {row.original.item.currency_id}{' '}
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: '#888', marginBottom: 1 }}>
                                            {row.original.item.price}
                                        </Typography>
                                        <br />
                                        <Typography variant="caption" sx={{ color: '#888', marginBottom: 1 }}>
                                            Ventas: {row.original.item.sold_quantity}
                                        </Typography>
                                        <br />
                                        <Typography variant="caption" sx={{ color: '#888', marginBottom: 1 }}>
                                            Stock: {row.original.item.available_quantity}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={2}>
                                        <Link href={row.original.from.permalink} target="_blank" rel="noopener noreferrer">
                                            <Typography variant="caption" sx={{ color: '#888', marginBottom: 1 }}>
                                                Cliente: {row.original.from.nickname}
                                            </Typography>
                                        </Link>
                                        <br />
                                        <Typography variant="caption" sx={{ color: '#888', marginBottom: 1 }}>
                                            Ciudad: {row.original.from.address.city}
                                        </Typography>
                                        <br />
                                        <Typography variant="caption" sx={{ color: '#888', marginBottom: 1 }}>
                                            {row.original.from.address.state}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    />
                </Container>
            </ThemeProvider>
            {/* </div > */}
        </>
    );
};

export default RespuestasChatGPT