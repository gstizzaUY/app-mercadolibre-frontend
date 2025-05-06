import { useState, useEffect } from 'react';
import useUsuario from '../hooks/useUsuario';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Box, Grid, Typography, Link, Chip, useTheme, useMediaQuery, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { ThemeProvider } from '@mui/material';
import { mdTheme, darkTheme } from '../layout/dashboard/Dashboard';
import Container from '@mui/material/Container';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentIcon from '@mui/icons-material/Payment';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import clienteAxios from '../config/axios';
import io from 'socket.io-client';


const MostrarVentas = () => {
    const { usuario } = useUsuario();
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userTheme, setUserTheme] = useState(usuario.config.theme);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    
    // Estados para el modal de preguntas
    const [questionsModalOpen, setQuestionsModalOpen] = useState(false);
    const [selectedSale, setSelectedSale] = useState(null);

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

    // Función para cargar ventas desde el servidor
    useEffect(() => {
        const fetchSales = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');
    
                const { data } = await clienteAxios.get(`/sales/${usuario._id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
    
                setSales(data);
            } catch (error) {
                console.error('Error al cargar ventas:', error);
            } finally {
                setLoading(false);
            }
        };
    
        fetchSales();
    
        // Configurar socket para escuchar nuevas ventas
        const socket = io(import.meta.env.VITE_BACKEND_URL, {
            transports: ["websocket"], // Forzar WebSocket
            auth: {
                userId: usuario._id
            }
        });
    
        socket.on('connect', () => {
            console.log("Conectado al servidor de ventas");
        });
    
        socket.on('sales', (updatedSales) => {
            console.log("Nuevas ventas recibidas:", updatedSales);
            // Filtrar solo las ventas del usuario actual
            const seller = usuario.mercadolibre.user.user_id;
            const ventasFiltradas = updatedSales.filter(sale => sale.seller_id == seller);
            console.log("Ventas filtradas por usuario:", ventasFiltradas);
            setSales(ventasFiltradas);
        });
    
        socket.on('connect_error', (err) => {
            console.log(`Error de conexión: ${err.message}`);
        });
    
        return () => {
            console.log("Desconectando socket de ventas");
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
        <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
                <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                    <Typography
                        variant={isMobile ? 'h5' : 'h5'}
                        fontWeight={700}
                        color="primary"
                        gutterBottom>
                        Ventas (BETA)
                    </Typography>
                    <MaterialReactTable
                        columns={columns}
                        data={sales}
                        localization={MRT_Localization_ES}
                        state={{ isLoading: loading }}
                        enableColumnOrdering
                        enableStickyHeader
                        enableStickyFooter
                        muiTableContainerProps={{ sx: { maxHeight: 'calc(100vh - 300px)' } }}
                        muiTablePaperProps={{
                            elevation: userTheme === 'dark' ? 0 : 1,
                            sx: {
                                borderRadius: '10px'
                            },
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
                                                    src={row.original.item.secure_thumbnail}
                                                    alt={row.original.item.title}
                                                    style={{ width: '100%', height: 'auto' }}
                                                />
                                            </Box>
                                            <Box>
                                                <Link href={row.original.item.permalink} target="_blank" rel="noopener noreferrer">
                                                    <Typography variant="body2">{row.original.item.title}</Typography>
                                                </Link>
                                                <Typography variant="caption" display="block">
                                                    ID: {row.original.item.id}
                                                </Typography>
                                                <Typography variant="caption" display="block">
                                                    Precio: {row.original.item.currency_id} {row.original.item.price}
                                                </Typography>
                                                <Typography variant="caption" display="block">
                                                    Cantidad: {row.original.item.quantity}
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
                                            {row.original.buyer.first_name} {row.original.buyer.last_name}
                                        </Typography>
                                        <Typography variant="body2">
                                            Usuario: {row.original.buyer.nickname}
                                        </Typography>
                                        <Typography variant="body2">
                                            Email: {row.original.buyer.email || 'No disponible'}
                                        </Typography>
                                        <Typography variant="body2">
                                            Teléfono: {row.original.buyer.phone || 'No disponible'}
                                        </Typography>
                                        <Typography variant="body2">
                                            {row.original.buyer.address.address_line || ''} {row.original.buyer.address.zip_code || ''}
                                        </Typography>
                                        <Typography variant="body2">
                                            {row.original.buyer.address.city || ''}, {row.original.buyer.address.state || ''}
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
                                                Pago {row.original.payment.status} - {row.original.payment.payment_method_id || 'No disponible'}
                                            </Typography>
                                            <Typography variant="caption" display="block">
                                                ID Pago: {row.original.payment.id || 'No disponible'}
                                            </Typography>
                                            <Typography variant="caption" display="block">
                                                Total: {row.original.payment.currency_id || ''} {row.original.payment.total_paid_amount || 'No disponible'}
                                            </Typography>
                                        </Box>

                                        <Box>
                                            <Typography variant="body2" display="flex" alignItems="center">
                                                <LocalShippingIcon fontSize="small" sx={{ mr: 1 }} />
                                                Envío {row.original.shipping.status || 'No disponible'}
                                            </Typography>
                                            <Typography variant="caption" display="block">
                                                Método: {row.original.shipping.shipping_mode || 'No disponible'}
                                            </Typography>
                                            {row.original.shipping.tracking_number && (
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
        </ThemeProvider>
    );
};

export default MostrarVentas;