import { useState, useEffect } from 'react';
import useUsuario from '../hooks/useUsuario';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Box, Grid, Typography, Link, Button, useTheme, useMediaQuery } from '@mui/material';
import Container from '@mui/material/Container';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { pedirRespondidas, refrescarRespondidas } from '../helpers/preguntasRespondidas';
import useCargarMasRespondidas from '../hooks/useCargarMasRespondidas';
import BotonCargarMas from './BotonCargarMas';

const RespuestasChatGPT = () => {
    const { usuario, setUsuario } = useUsuario();
    const { preguntasRespondidas, setPreguntasRespondidas } = useUsuario();
    const masRespondidas = useCargarMasRespondidas();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    // 🔧 CARGAR DATOS INICIALES AL MONTAR EL COMPONENTE
    useEffect(() => {
        const cargarDatosIniciales = async () => {
            if (usuario && usuario._id && preguntasRespondidas.length === 0) {
                try {
                    const respondidas = await pedirRespondidas(usuario._id);
                    setPreguntasRespondidas((actuales) => refrescarRespondidas(actuales, respondidas));
                } catch (error) {
                    console.error('Error cargando preguntas respondidas:', error);
                }
            }
        };

        cargarDatosIniciales();
    }, [usuario._id]); // Solo cargar al montar o cuando cambia el usuario

    const columns = [
        {
            accessorKey: 'item.title',
            header: 'Producto',
            size: 100,
            Cell: ({ cell }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {cell.getValue() ? cell.getValue() : 'No disponible'}
                </Typography>
            ),
        },
        {
            accessorKey: 'createdAt',
            header: 'Fecha',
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
                return <Typography variant={isMobile ? 'caption' : 'body1'}>{formattedDate}</Typography>
            },
        },
        {
            accessorKey: 'text',
            header: 'Pregunta',
            size: 200,
            Cell: ({ renderedCellValue }) =>
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
        },
        {
            accessorKey: 'updatedAt',
            header: 'Fecha',
            size: 60,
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
            accessorKey: 'answer.user',
            header: 'Usuario',
            size: 50,
            Cell: ({ cell }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {cell.getValue() ? cell.getValue() : 'No disponible'}
                </Typography>
            ),
        },
        {
            accessorKey: 'answer.text',
            header: 'Respuesta final ML',
            size: 200,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue ? renderedCellValue : 'No disponible'}
                </Typography>
            ),
        },
    ];

    return (
        <>
            <Container data-tour="respuestas-titulo" maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <SmartToyIcon color="primary" sx={{ fontSize: 32 }} />
                    <Box>
                        <Typography variant="h5" fontWeight={600}>
                            Preguntas respondidas
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Historial de respuestas enviadas por la IA. Revisá el contenido y el uso
                            de tokens de OpenAI de cada interacción.
                        </Typography>
                    </Box>
                </Box>
                    <MaterialReactTable
                        columns={columns}
                        data={preguntasRespondidas}
                        localization={{
                            ...MRT_Localization_ES,
                            noRecordsToDisplay: 'Cargando datos, por favor espere',
                        }}
                        editingMode="modal" //default
                        globalFilterFn="contains"
                        enableColumnOrdering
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
                                            <Typography variant="body1"> {/* Agregamos subrayado al título */}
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
                    <BotonCargarMas
                        {...masRespondidas}
                        ayuda={`Mostrando las ${preguntasRespondidas.length} más recientes. La búsqueda y los filtros se aplican sobre las cargadas.`}
                    />
                </Container>
        </>
    );
};

export default RespuestasChatGPT