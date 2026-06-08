import { useState, useEffect } from 'react';
import useUsuario from '../hooks/useUsuario';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Box, Grid, Typography, Link, Chip, useTheme, useMediaQuery, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import Container from '@mui/material/Container';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentIcon from '@mui/icons-material/Payment';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import clienteAxios from '../config/axios';
import io from 'socket.io-client';


const MostrarVentas = () => {
    const { usuario } = useUsuario();
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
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

    // Función para cargar ventas desde el servidor
    useEffect(() => {
        const fetchSales = async () => {
            try {
                setLoading(true);
                setError(null); // Limpiar errores previos
                const token = localStorage.getItem('token');
                
                if (!token) {
                    const errorMsg = 'No hay token de autenticación';
                    console.error(errorMsg);
                    setError(errorMsg);
                    return;
                }

                if (!usuario._id) {
                    const errorMsg = 'No hay ID de usuario';
                    console.error(errorMsg);
                    setError(errorMsg);
                    return;
                }
    
                console.log('🚀 Cargando ventas para usuario:', usuario._id);
                console.log('⏱️ Inicio de petición:', new Date().toLocaleTimeString());
                
                const startTime = Date.now();
                const { data } = await clienteAxios.get(`/sales/${usuario._id}`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                    timeout: 45000 // Aumentar timeout a 45 segundos por el refreshToken
                });
                
                const requestTime = Date.now() - startTime;
                console.log(`✅ Ventas recibidas del servidor en ${requestTime}ms:`, data);
                console.log('⏱️ Fin de petición:', new Date().toLocaleTimeString());
                
                const salesData = data || [];
                setSales(salesData);
                
                console.log(`📊 Total ventas: ${salesData.length}`);
            } catch (error) {
                const requestTime = Date.now() - (error.config?.startTime || 0);
                console.error(`❌ Error al cargar ventas después de ${requestTime}ms:`, error);
                console.error('🔍 Error details:', {
                    message: error.message,
                    status: error.response?.status,
                    statusText: error.response?.statusText,
                    url: error.config?.url,
                    timeout: error.code === 'ECONNABORTED'
                });
                
                // Configurar mensaje de error más descriptivo
                let errorMessage = 'Error al cargar las ventas';
                if (error.response?.status === 401) {
                    errorMessage = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
                } else if (error.response?.status === 404) {
                    errorMessage = 'Usuario no encontrado.';
                } else if (error.code === 'ECONNABORTED') {
                    errorMessage = 'Timeout: El servidor tardó demasiado en responder. Esto puede deberse a la sincronización con MercadoLibre.';
                } else if (!error.response) {
                    errorMessage = 'No se pudo conectar al servidor.';
                } else if (error.response?.status >= 500) {
                    errorMessage = 'Error interno del servidor. Por favor, intenta nuevamente en unos minutos.';
                }
                
                setError(errorMessage);
                setSales([]); // Establecer array vacío en caso de error
            } finally {
                setLoading(false);
            }
        };

        // Solo cargar si tenemos usuario válido
        if (usuario._id && usuario.mercadolibre?.user?.user_id) {
            fetchSales();
        }
    }, [usuario._id]); // Simplificar dependencias

    // Configurar socket en un useEffect separado
    useEffect(() => {
        if (!usuario._id || !usuario.mercadolibre?.user?.user_id) {
            console.log('Usuario no válido para socket, saltando conexión');
            return;
        }

        console.log('Configurando socket para usuario:', usuario._id);
        const socket = io(import.meta.env.VITE_BACKEND_URL, {
            transports: ["websocket"], // Forzar WebSocket
            auth: {
                userId: usuario._id
            }
        });
    
        socket.on('connect', () => {
            console.log("✅ Conectado al servidor de ventas via WebSocket");
        });
    
        socket.on('sales', (updatedSales) => {
            console.log("📊 Nuevas ventas recibidas via socket:", updatedSales);
            
            // Verificar que las ventas incluyan seller_id
            const firstSale = updatedSales[0];
            if (firstSale && !firstSale.seller_id) {
                console.warn("⚠️ Las ventas de WebSocket no incluyen seller_id, utilizando todas las ventas recibidas");
                // Si no hay seller_id, asumimos que el backend ya filtró correctamente
                const sanitizedSales = updatedSales.map(sanitizeSaleData);
                setSales(sanitizedSales);
                console.log(`📊 Socket update (sin filtro usuario) - Total: ${sanitizedSales.length}`);
                return;
            }
            
            // El backend ya debería filtrar por usuario, pero aplicamos doble filtro por seguridad
            const seller = usuario.mercadolibre.user.user_id;
            console.log(`🔍 Filtrando ventas para seller_id: ${seller} (tipo: ${typeof seller})`);
            
            // Usar comparación flexible para manejar string vs number
            const ventasFiltradas = updatedSales.filter(sale => {
                const match = sale.seller_id == seller; // Usar == para comparación flexible
                if (!match && updatedSales.length < 5) { // Solo log detallado para pocas ventas
                    console.log(`🚫 Venta no coincide: sale.seller_id=${sale.seller_id} (${typeof sale.seller_id}) vs seller=${seller} (${typeof seller})`);
                }
                return match;
            });
            
            console.log("✅ Ventas filtradas por usuario:", ventasFiltradas);
            
            // Sanitizar datos antes de aplicar filtros
            const sanitizedSales = ventasFiltradas.map(sanitizeSaleData);
            console.log(`🧹 Ventas sanitizadas: ${sanitizedSales.length}`);
            
            setSales(sanitizedSales);
            
            console.log(`📊 Socket update - Total: ${sanitizedSales.length}`);
        });
    
        socket.on('connect_error', (err) => {
            console.error('❌ Error de conexión WebSocket:', err.message);
        });

        socket.on('disconnect', (reason) => {
            console.log('🔌 Socket desconectado:', reason);
        });
    
        return () => {
            console.log("🔌 Desconectando socket de ventas");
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
                            {error.includes('Timeout') && (
                                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                    💡 Esto es normal en la primera carga debido a la sincronización con MercadoLibre. 
                                    Las próximas cargas serán más rápidas.
                                </Typography>
                            )}
                            <Button 
                                variant="outlined" 
                                size="small" 
                                sx={{ mt: 1 }}
                                onClick={() => {
                                    setError(null);
                                    // Triggear un nuevo fetch
                                    if (usuario._id && usuario.mercadolibre?.user?.user_id) {
                                        const fetchSales = async () => {
                                            try {
                                                setLoading(true);
                                                setError(null);
                                                const token = localStorage.getItem('token');
                                                
                                                if (!token) {
                                                    setError('No hay token de autenticación');
                                                    return;
                                                }
                                        
                                                console.log('🔄 Reintentando carga de ventas para usuario:', usuario._id);
                                                const startTime = Date.now();
                                                const { data } = await clienteAxios.get(`/sales/${usuario._id}`, {
                                                    headers: { 'Authorization': `Bearer ${token}` },
                                                    timeout: 45000
                                                });
                                                
                                                const requestTime = Date.now() - startTime;
                                                console.log(`✅ Reintentar: Ventas recibidas en ${requestTime}ms:`, data);
                                                setSales(data || []);
                                            } catch (error) {
                                                console.error('❌ Error en reintento:', error);
                                                
                                                let errorMessage = 'Error al cargar las ventas';
                                                if (error.response?.status === 401) {
                                                    errorMessage = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
                                                } else if (error.code === 'ECONNABORTED') {
                                                    errorMessage = 'Timeout: El servidor tardó demasiado en responder.';
                                                }
                                                
                                                setError(errorMessage);
                                                setSales([]);
                                            } finally {
                                                setLoading(false);
                                            }
                                        };
                                        fetchSales();
                                    }
                                }}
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
                            noRecordsToDisplay: 'Cargando datos, por favor espere',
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