import { useState, useEffect, useRef } from 'react';
import useUsuario from '../hooks/useUsuario';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Box, Grid, Typography, Link, Chip, useTheme, useMediaQuery, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import Container from '@mui/material/Container';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentIcon from '@mui/icons-material/Payment';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import crearSocket from '../config/socket';
import { aplicarVenta, pedirVentas, refrescarVentas, sumarVentas, VENTAS_POR_PAGINA, VENTAS_POR_TANDA } from '../helpers/ventas';
import BotonCargarMas from '../components/BotonCargarMas';
import useResincronizar from '../hooks/useResincronizar';


const MostrarVentas = () => {
    const { usuario } = useUsuario();
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hayMas, setHayMas] = useState(false);
    const [cargandoMas, setCargandoMas] = useState(false);
    const [errorMas, setErrorMas] = useState(false);
    const hayMasRef = useRef(false); // Para el socket, que se crea una sola vez
    hayMasRef.current = hayMas;
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    
    // Estados para el modal de preguntas
    const [questionsModalOpen, setQuestionsModalOpen] = useState(false);
    const [selectedSale, setSelectedSale] = useState(null);

    // Función para sanitizar y validar datos de ventas (igual que el backend)
    const sanitizeSaleData = (sale) => {
        return {
            ...sale,
            buyer: {
                id: sale.buyer?.id || null,
                nickname: sale.buyer?.nickname || 'No disponible',
                email: sale.buyer?.email || null,
                first_name: sale.buyer?.first_name || '',
                last_name: sale.buyer?.last_name || '',
                phone: sale.buyer?.phone || null,
                address: {
                    city: sale.buyer?.address?.city || '',
                    state: sale.buyer?.address?.state || '',
                    address_line: sale.buyer?.address?.address_line || '',
                    zip_code: sale.buyer?.address?.zip_code || ''
                },
                permalink: sale.buyer?.permalink || null
            },
            item: {
                id: sale.item?.id || '',
                title: sale.item?.title || 'Producto no disponible',
                category_id: sale.item?.category_id || '',
                price: sale.item?.price || 0,
                currency_id: sale.item?.currency_id || '',
                quantity: sale.item?.quantity || 1,
                condition: sale.item?.condition || '',
                permalink: sale.item?.permalink || '#',
                secure_thumbnail: sale.item?.secure_thumbnail || '/placeholder-image.png'
            },
            payment: {
                id: sale.payment?.id || '',
                status: sale.payment?.status || 'No disponible',
                date_created: sale.payment?.date_created || null,
                total_paid_amount: sale.payment?.total_paid_amount || 0,
                currency_id: sale.payment?.currency_id || '',
                payment_type: sale.payment?.payment_type || '',
                payment_method_id: sale.payment?.payment_method_id || 'No disponible'
            },
            shipping: {
                id: sale.shipping?.id || '',
                shipping_mode: sale.shipping?.shipping_mode || 'No disponible',
                shipping_option: sale.shipping?.shipping_option || {},
                status: sale.shipping?.status || 'No disponible',
                date_created: sale.shipping?.date_created || null,
                date_delivered: sale.shipping?.date_delivered || null,
                tracking_number: sale.shipping?.tracking_number || null,
                tracking_method: sale.shipping?.tracking_method || null
            },
            related_questions: sale.related_questions || []
        };
    };

    // Función para abrir modal de preguntas
    const handleOpenQuestionsModal = (sale) => {
        setSelectedSale(sale);
        setQuestionsModalOpen(true);
    };

    // Función para cerrar modal de preguntas
    const handleCloseQuestionsModal = () => {
        setQuestionsModalOpen(false);
        setSelectedSale(null);
    };

    const cargarVentas = async () => {
        setLoading(true);
        setError(null);
        try {
            const pagina = await pedirVentas(usuario._id);
            setSales((actuales) => refrescarVentas(actuales, pagina));
            setHayMas(pagina.length >= VENTAS_POR_PAGINA);
        } catch (e) {
            console.error('Error al cargar ventas:', e);
            let mensaje = 'Error al cargar las ventas';
            if (e.response?.status === 401) mensaje = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
            else if (e.code === 'ECONNABORTED') mensaje = 'El servidor tardó demasiado en responder.';
            else if (!e.response) mensaje = 'No se pudo conectar al servidor.';
            setError(mensaje);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (usuario._id && usuario.mercadolibre?.user?.user_id) cargarVentas();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [usuario._id]);

    const cargarMas = async () => {
        setCargandoMas(true);
        setErrorMas(false);
        try {
            const pagina = await pedirVentas(usuario._id, sales[sales.length - 1]);
            setSales((actuales) => sumarVentas(actuales, pagina));
            setHayMas(pagina.length >= VENTAS_POR_TANDA);
        } catch (e) {
            console.error('Error al cargar más ventas:', e);
            setErrorMas(true);
        } finally {
            setCargandoMas(false);
        }
    };

    // Recarga silenciosa: suma lo nuevo y, si falla, conserva la lista actual
    const vincularSocket = useResincronizar(async () => {
        if (!usuario._id) return;
        try {
            const pagina = await pedirVentas(usuario._id);
            setSales((actuales) => refrescarVentas(actuales, pagina));
            // Si la lista se reinició por un hueco, vuelve a haber más para cargar
            if (pagina.length >= VENTAS_POR_PAGINA) setHayMas(true);
            setError(null);
        } catch (error) {
            console.error('Error al resincronizar ventas:', error);
        }
    });

    // Configurar socket en un useEffect separado
    useEffect(() => {
        if (!usuario._id || !usuario.mercadolibre?.user?.user_id) {
            return;
        }

        const socket = crearSocket(usuario._id);
    
        vincularSocket(socket);
    
        // Llega solo la venta que cambió
        socket.on('venta-actualizada', (venta) => {
            if (String(venta?.seller_id) !== String(usuario.mercadolibre.user.user_id)) return;
            setSales((actuales) => aplicarVenta(actuales, sanitizeSaleData(venta), hayMasRef.current));
        });
    
        socket.on('connect_error', (err) => {
            console.error('Error de conexión WebSocket:', err.message);
        });

        socket.on('disconnect', (reason) => {
        });
    
        return () => {
            socket.disconnect();
        };
    }, [usuario._id, usuario.mercadolibre?.user?.user_id]);

    // Definición de las columnas
    const columns = [
        // ... otras columnas sin cambios
        {
            accessorKey: 'date_created',
            header: 'Fecha',
            size: 60,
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
            accessorKey: 'sale_id',
            header: 'ID Venta',
            size: 50,
            Cell: ({ renderedCellValue }) =>
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
        },
        {
            accessorKey: 'item.title',
            header: 'Producto',
            size: 200,
            Cell: ({ cell }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {cell.getValue() ? cell.getValue() : 'No disponible'}
                </Typography>
            ),
        },
        {
            accessorKey: 'buyer.nickname',
            header: 'Comprador',
            size: 100,
            Cell: ({ cell }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {cell.getValue() ? cell.getValue() : 'No disponible'}
                </Typography>
            ),
        },
        {
            accessorKey: 'item.quantity',
            header: 'Cantidad',
            size: 50,
            Cell: ({ cell }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'} align="center">
                    {cell.getValue() ? cell.getValue() : '1'}
                </Typography>
            ),
        },
        {
            accessorKey: 'payment.total_paid_amount',
            header: 'Total',
            size: 80,
            Cell: ({ row }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {row.original.payment.total_paid_amount
                        ? `${row.original.item.currency_id} ${row.original.payment.total_paid_amount.toFixed(2)}`
                        : 'No disponible'}
                </Typography>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Estado',
            size: 100,
            Cell: ({ cell }) => {
                const status = cell.getValue();
                let color = 'default';
                let label = status;

                switch (status) {
                    case 'paid':
                        color = 'success';
                        label = 'Pagada';
                        break;
                    case 'cancelled':
                        color = 'error';
                        label = 'Cancelada';
                        break;
                    case 'payment_required':
                        color = 'warning';
                        label = 'Pago requerido';
                        break;
                    case 'payment_in_process':
                        color = 'info';
                        label = 'Pago en proceso';
                        break;
                    case 'shipped':
                        color = 'primary';
                        label = 'Enviada';
                        break;
                    case 'delivered':
                        color = 'success';
                        label = 'Entregada';
                        break;
                    default:
                        color = 'default';
                }

                return <Chip label={label} color={color} size="small" />;
            },
        },
        {
            accessorKey: 'related_questions.length',
            header: 'Preguntas',
            size: 60,
            Cell: ({ row, cell }) => {
                const count = cell.getValue() || 0;
                return count > 0 ? (
                    <Chip
                        icon={<QuestionAnswerIcon fontSize="small" />}
                        label={count}
                        color="info"
                        size="small"
                        variant="outlined"
                        onClick={() => handleOpenQuestionsModal(row.original)}
                        sx={{ cursor: 'pointer' }}
                    />
                ) : (
                    <Typography variant="caption" color="text.secondary">
                        Sin preguntas
                    </Typography>
                );
            },
        }
    ];

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                        <ShoppingCartIcon color="primary" sx={{ fontSize: 32 }} />
                        <Box>
                            <Typography variant="h5" fontWeight={600}>
                                Ventas
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Listado de ventas realizadas en MercadoLibre. Filtrá por fecha y
                                consultá los detalles de cada operación.
                            </Typography>
                        </Box>
                    </Box>
                    
                    {/* Mostrar errores */}
                    {error && (
                        <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                            <Typography color="error">
                                ⚠️ {error}
                            </Typography>
                            <Button 
                                variant="outlined" 
                                size="small" 
                                sx={{ mt: 1 }}
                                onClick={cargarVentas}
                            >
                                🔄 Reintentar
                            </Button>
                        </Box>
                    )}
                    
                    <MaterialReactTable
                        columns={columns}
                        data={sales || []}
                        localization={{
                            ...MRT_Localization_ES,
                            noRecordsToDisplay: loading ? 'Cargando datos, por favor espere' : 'No hay ventas para mostrar',
                        }}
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
                        muiTableBodyProps={{
                            sx: {
                                '& .MuiTableRow-root:hover': {
                                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)'
                                }
                            }
                        }}
                        muiTableHeadCellProps={{
                            sx: (theme) => ({
                                backgroundColor: theme.palette.background.paper,
                            }),
                        }}
                        initialState={{ sorting: [{ id: 'date_created', desc: true }], }}
                        renderDetailPanel={({ row }) => (
                            <Box sx={{ p: 2 }}>
                                <Grid container spacing={2}>
                                    {/* Información del producto */}
                                    <Grid item xs={12} md={4}>
                                        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                            Producto
                                        </Typography>
                                        <Box sx={{ display: 'flex', mb: 2 }}>
                                            <Box sx={{ width: '100px', mr: 2 }}>
                                                <img
                                                    src={row.original.item?.secure_thumbnail || '/placeholder-image.png'}
                                                    alt={row.original.item?.title || 'Producto'}
                                                    style={{ width: '100%', height: 'auto' }}
                                                    onError={(e) => {
                                                        e.target.src = '/placeholder-image.png';
                                                    }}
                                                />
                                            </Box>
                                            <Box>
                                                <Link href={row.original.item?.permalink || '#'} target="_blank" rel="noopener noreferrer">
                                                    <Typography variant="body2">{row.original.item?.title || 'No disponible'}</Typography>
                                                </Link>
                                                <Typography variant="caption" display="block">
                                                    ID: {row.original.item?.id || 'No disponible'}
                                                </Typography>
                                                <Typography variant="caption" display="block">
                                                    Precio: {row.original.item?.currency_id || ''} {row.original.item?.price || 'No disponible'}
                                                </Typography>
                                                <Typography variant="caption" display="block">
                                                    Cantidad: {row.original.item?.quantity || '1'}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Grid>

                                    {/* Información del comprador */}
                                    <Grid item xs={12} md={4}>
                                        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                            Comprador
                                        </Typography>
                                        <Typography variant="body2">
                                            {row.original.buyer?.first_name || ''} {row.original.buyer?.last_name || ''}
                                        </Typography>
                                        <Typography variant="body2">
                                            Usuario: {row.original.buyer?.nickname || 'No disponible'}
                                        </Typography>
                                        <Typography variant="body2">
                                            Email: {row.original.buyer?.email || 'No disponible'}
                                        </Typography>
                                        <Typography variant="body2">
                                            Teléfono: {row.original.buyer?.phone || 'No disponible'}
                                        </Typography>
                                        <Typography variant="body2">
                                            {row.original.buyer?.address?.address_line || ''} {row.original.buyer?.address?.zip_code || ''}
                                        </Typography>
                                        <Typography variant="body2">
                                            {row.original.buyer?.address?.city || ''}, {row.original.buyer?.address?.state || ''}
                                        </Typography>
                                    </Grid>

                                    {/* Información del pago y envío */}
                                    <Grid item xs={12} md={4}>
                                        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                            Detalles de la Venta
                                        </Typography>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" display="flex" alignItems="center">
                                                <PaymentIcon fontSize="small" sx={{ mr: 1 }} />
                                                Pago {row.original.payment?.status || 'No disponible'} - {row.original.payment?.payment_method_id || 'No disponible'}
                                            </Typography>
                                            <Typography variant="caption" display="block">
                                                ID Pago: {row.original.payment?.id || 'No disponible'}
                                            </Typography>
                                            <Typography variant="caption" display="block">
                                                Total: {row.original.payment?.currency_id || ''} {row.original.payment?.total_paid_amount || 'No disponible'}
                                            </Typography>
                                        </Box>

                                        <Box>
                                            <Typography variant="body2" display="flex" alignItems="center">
                                                <LocalShippingIcon fontSize="small" sx={{ mr: 1 }} />
                                                Envío {row.original.shipping?.status || 'No disponible'}
                                            </Typography>
                                            <Typography variant="caption" display="block">
                                                Método: {row.original.shipping?.shipping_mode || 'No disponible'}
                                            </Typography>
                                            {row.original.shipping?.tracking_number && (
                                                <Typography variant="caption" display="block">
                                                    Tracking: {row.original.shipping.tracking_number} ({row.original.shipping.tracking_method || ''})
                                                </Typography>
                                            )}
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    />
                    
                    <BotonCargarMas
                        hayMas={hayMas}
                        cargando={cargandoMas}
                        error={errorMas}
                        cargarMas={cargarMas}
                        ayuda={`Se muestran las ${sales.length} ventas más recientes. La búsqueda y los filtros se aplican sobre las ya cargadas.`}
                    />

                    {/* Modal para ver preguntas */}
                    <Dialog
                        open={questionsModalOpen}
                        onClose={handleCloseQuestionsModal}
                        maxWidth="md"
                        fullWidth
                    >
                        <DialogTitle>
                            Preguntas relacionadas con la venta
                        </DialogTitle>
                        <DialogContent dividers>
                            {selectedSale && selectedSale.related_questions && selectedSale.related_questions.length > 0 ? (
                                selectedSale.related_questions.map((question, index) => (
                                    <Box key={question.question_id || index} sx={{ mb: 3, pb: 2, borderBottom: index < selectedSale.related_questions.length - 1 ? '1px solid rgba(0,0,0,0.12)' : 'none' }}>
                                        <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                                            Pregunta:
                                        </Typography>
                                        <Typography variant="body1" sx={{ mb: 2, bgcolor: 'background.paper', p: 2, borderRadius: 1, border: '1px solid rgba(0,0,0,0.08)' }}>
                                            {question.text}
                                        </Typography>
                                        
                                        <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                                            Respuesta:
                                        </Typography>
                                        <Typography variant="body1" sx={{ bgcolor: 'background.paper', p: 2, borderRadius: 1, border: '1px solid rgba(0,0,0,0.08)' }}>
                                            {question.answer}
                                        </Typography>
                                        
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                                            <Typography variant="caption" color="text.secondary">
                                                Usuario: {question.from?.nickname || 'No disponible'}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Fecha: {new Date(question.date_created).toLocaleString()}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ))
                            ) : (
                                <Typography variant="body1" align="center" sx={{ py: 3 }}>
                                    No hay preguntas relacionadas con esta venta.
                                </Typography>
                            )}
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleCloseQuestionsModal} color="primary">
                                Cerrar
                            </Button>
                        </DialogActions>
                    </Dialog>
        </Container>
    );
};

export default MostrarVentas;