import React, { useState, useEffect, useMemo, useRef } from 'react';
import { alpha } from '@mui/material/styles';
import {
    Box,
    Paper,
    TextField,
    Typography,
    Button,
    Avatar,
    Chip,
    Divider,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    ListItemAvatar,
    CircularProgress,
    Tooltip,
    Card,
    CardContent,
    Link,
    useTheme,
    useMediaQuery,
    InputAdornment
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SearchIcon from '@mui/icons-material/Search';
import ForumIcon from '@mui/icons-material/Forum';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import LaunchIcon from '@mui/icons-material/Launch';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditIcon from '@mui/icons-material/Edit';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';
import crearSocket from '../../config/socket';
import { pedirRespondidas, refrescarRespondidas } from '../../helpers/preguntasRespondidas';
import useCargarMasRespondidas from '../../hooks/useCargarMasRespondidas';
import BotonCargarMas from '../../components/BotonCargarMas';

const PreguntasPreVenta = () => {
    const {
        usuario,
        preguntasPorResponder,
        setPreguntasPorResponder,
        preguntasRespondidas,
        setPreguntasRespondidas,
        setNumNot
    } = useUsuario();

    const masRespondidas = useCargarMasRespondidas();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const messagesEndRef = useRef(null);

    // Estados
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('todas'); // 'todas' | 'pendientes' | 'respondidas'
    const [isSending, setIsSending] = useState(false);
    const [rightPanelOpen, setRightPanelOpen] = useState(true);
    const [editingMessage, setEditingMessage] = useState(null); // Mensaje que se edita desde el panel inferior
    const refetchTimerRef = useRef(null);

    // Refetch silencioso de preguntas (sin spinner): fuente de verdad vía REST,
    // disparado por eventos de socket. No depende del payload del evento.
    const refetchPreguntas = async () => {
        if (!usuario?._id) return;
        try {
            const [resPorResponder, resRespondidas] = await Promise.all([
                clienteAxios.get(`/obtener-preguntas/por-responder/${usuario._id}`),
                pedirRespondidas(usuario._id)
            ]);
            setPreguntasPorResponder(resPorResponder.data || []);
            setNumNot(resPorResponder.data?.length || 0);
            setPreguntasRespondidas((actuales) => refrescarRespondidas(actuales, resRespondidas));
        } catch (error) {
            console.error('Error al refrescar preguntas pre-venta:', error);
        }
    };

    const scheduleRefetchPreguntas = () => {
        // El backend emite 'preguntas' 2 veces por webhook: debounce para evitar doble GET masivo.
        if (refetchTimerRef.current) clearTimeout(refetchTimerRef.current);
        refetchTimerRef.current = setTimeout(() => {
            refetchTimerRef.current = null;
            refetchPreguntas();
        }, 500);
    };

    // Socket propio de la página (red de seguridad además del socket global del Dashboard):
    // ante 'preguntas'/'respuestas' hace refetch silencioso vía REST.
    useEffect(() => {
        if (!usuario?._id) return;
        const socket = crearSocket(usuario._id);
        socket.on('preguntas', scheduleRefetchPreguntas);
        socket.on('respuestas', scheduleRefetchPreguntas);
        return () => {
            if (refetchTimerRef.current) {
                clearTimeout(refetchTimerRef.current);
                refetchTimerRef.current = null;
            }
            socket.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [usuario._id]);

    // Agrupar preguntas por comprador y producto
    const groupedConversations = useMemo(() => {
        const all = [
            ...preguntasPorResponder.map(q => ({ ...q, isAnsweredStatus: false })),
            ...preguntasRespondidas.map(q => ({ ...q, isAnsweredStatus: true }))
        ];

        // Agrupar por buyer ID (o nickname) y item ID
        const groups = {};
        all.forEach(q => {
            const buyerId = q.from?.id || 'anon';
            const itemId = q.item_id || q.item?.id || 'unknown';
            const key = `${buyerId}_${itemId}`;

            if (!groups[key]) {
                groups[key] = {
                    id: key,
                    from: q.from,
                    item: q.item,
                    seller_id: q.seller_id,
                    messages: []
                };
            }
            groups[key].messages.push(q);
        });

        // Formatear y ordenar
        const result = Object.values(groups).map(g => {
            // Ordenar mensajes cronológicamente (más antiguos primero en la conversación)
            const sortedMsgs = g.messages.sort((a, b) => {
                return new Date(a.createdAt || a.updatedAt) - new Date(b.createdAt || b.updatedAt);
            });

            // Último mensaje (para mostrar en la lista lateral)
            const latestMsg = sortedMsgs[sortedMsgs.length - 1];

            // La conversación está completamente respondida si todos los mensajes están respondidos
            const isAnswered = sortedMsgs.every(m => m.status === 'ANSWERED');

            // ¿Esta conversación será respondida automáticamente por IA?
            // Solo si chatGPT está activado y ningún mensaje pendiente fue retenido
            const unansweredMsgs = sortedMsgs.filter(m => m.status === 'UNANSWERED');
            const tieneRetenidos = unansweredMsgs.some(m => m.retainedDueToLackOfInfo);

            return {
                ...g,
                messages: sortedMsgs,
                createdAt: latestMsg.createdAt,
                updatedAt: latestMsg.updatedAt,
                text: latestMsg.text,
                isAnswered,
                tieneRetenidos,
                latestMessage: latestMsg
            };
        });

        // Ordenar las conversaciones por la fecha del último mensaje (más reciente primero)
        return result.sort((a, b) => {
            return new Date(b.createdAt || b.updatedAt) - new Date(a.createdAt || a.updatedAt);
        });
    }, [preguntasPorResponder, preguntasRespondidas]);

    // Filtrar conversaciones agrupadas
    const filteredConversations = useMemo(() => {
        return groupedConversations.filter(c => {
            const matchesSearch = 
                (c.from?.nickname?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
                (c.item?.title?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
                c.messages.some(m => (m.text?.toLowerCase() || '').includes(searchQuery.toLowerCase()));

            const matchesFilter =
                activeFilter === 'todas' ||
                (activeFilter === 'pendientes' && !c.isAnswered) ||
                (activeFilter === 'respondidas' && c.isAnswered);

            return matchesSearch && matchesFilter;
        });
    }, [groupedConversations, searchQuery, activeFilter]);

    // Auto-seleccionar primer chat al cargar (solo en desktop)
    useEffect(() => {
        if (!isMobile && !selectedConversation && filteredConversations.length > 0) {
            setSelectedConversation(filteredConversations[0]);
        }
    }, [isMobile, filteredConversations]);

    // Mantener actualizada la conversación seleccionada con datos nuevos del contexto
    useEffect(() => {
        if (selectedConversation) {
            const updated = groupedConversations.find(g => g.id === selectedConversation.id);
            if (updated) {
                setSelectedConversation(updated);
            } else {
                setSelectedConversation(null);
            }
        }
    }, [groupedConversations]);

    // Deseleccionar conversación si el filtro activo la excluye
    useEffect(() => {
        if (selectedConversation && !filteredConversations.some(c => c.id === selectedConversation.id)) {
            setSelectedConversation(null);
        }
    }, [filteredConversations, selectedConversation]);

    // Prellenar la respuesta sugerida por la IA de la primera pregunta pendiente en el grupo
    useEffect(() => {
        if (selectedConversation) {
            const unanswered = selectedConversation.messages.find(m => m.status === 'UNANSWERED');
            if (unanswered && unanswered.answer?.text) {
                setReplyText(unanswered.answer.text);
            } else {
                setReplyText('');
            }
            setEditingMessage(null);
            // Auto-scroll al final
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } else {
            setReplyText('');
            setEditingMessage(null);
        }
    }, [selectedConversation?.id, selectedConversation?.messages]);

    // Calcular dinámicamente las preguntas totales del comprador en el sistema
    const totalBuyerQuestions = useMemo(() => {
        if (!selectedConversation) return 0;
        const buyerId = selectedConversation.from?.id;
        if (!buyerId) return 0;

        const all = [
            ...preguntasPorResponder,
            ...preguntasRespondidas
        ];
        return all.filter(q => q.from?.id === buyerId).length;
    }, [selectedConversation, preguntasPorResponder, preguntasRespondidas]);

    // Preguntas pendientes de esta conversación
    const pendingCount = useMemo(() => {
        if (!selectedConversation) return 0;
        return selectedConversation.messages.filter(m => m.status === 'UNANSWERED').length;
    }, [selectedConversation]);

    // Panel inferior deshabilitado si hay múltiples pendientes y no se está editando ninguna
    const isPanelDisabled = pendingCount > 1 && editingMessage === null;

    // Color de avatar: tinte claro del color primario del tema
    const getAvatarColor = () => {
        return theme.palette.mode === 'dark'
            ? alpha(theme.palette.text.primary, 0.08)
            : alpha(theme.palette.text.primary, 0.06);
    };

    // Formatear hora de forma amigable
    const formatChatTime = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        
        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        if (date.toDateString() === yesterday.toDateString()) {
            return 'Ayer';
        }
        
        const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
        const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return `${date.getDate()} de ${months[date.getMonth()]} ${time}`;
    };

    // Formatear fecha para burbujas de chat: "28 de mayo 13:30"
    const formatBubbleTime = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
        const day = date.getDate();
        const month = months[date.getMonth()];
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${day} de ${month} ${hours}:${minutes}`;
    };

    // Enviar respuesta desde el panel (usa editingMessage si hay uno activo)
    const handleSendResponse = async () => {
        const msgToSend = editingMessage || selectedConversation?.messages?.find(m => m.status === 'UNANSWERED');
        if (!msgToSend || !replyText.trim() || isSending) return;

        setIsSending(true);
        try {
            // Nombre del usuario que responde (Administrador o AppUser)
            const appUser = usuario.appUsers?.length === 0 
                ? (usuario.mercadolibre?.user?.nickname || 'Vendedor')
                : `${usuario.appUsers[0].nombre} ${usuario.appUsers[0].apellido}`;

            await clienteAxios.post('/enviar-respuesta-manual-ml/envio', {
                _id: msgToSend._id,
                id: msgToSend.id,
                seller_id: msgToSend.seller_id,
                respuestaEditada: replyText,
                appUser: appUser,
            });

            // Refrescar preguntas
            const [resPorResponder, resRespondidas] = await Promise.all([
                clienteAxios.get(`/obtener-preguntas/por-responder/${usuario._id}`),
                pedirRespondidas(usuario._id)
            ]);

            setPreguntasPorResponder(resPorResponder.data || []);
            setNumNot(resPorResponder.data?.length || 0);
            setPreguntasRespondidas((actuales) => refrescarRespondidas(actuales, resRespondidas));
            
            setReplyText('');
            setEditingMessage(null);
        } catch (error) {
            console.error('Error al enviar respuesta:', error);
            alert('Ocurrió un error al enviar la respuesta a MercadoLibre.');
        } finally {
            setIsSending(false);
        }
    };

    // Enviar respuesta para una pregunta específica (cuando hay múltiples pendientes)
    const handleSendMessageResponse = async (msg) => {
        if (!msg || !msg.answer?.text || isSending) return;
        setIsSending(true);
        try {
            const appUser = usuario.appUsers?.length === 0
                ? (usuario.mercadolibre?.user?.nickname || 'Vendedor')
                : `${usuario.appUsers[0].nombre} ${usuario.appUsers[0].apellido}`;

            await clienteAxios.post('/enviar-respuesta-manual-ml/envio', {
                _id: msg._id,
                id: msg.id,
                seller_id: msg.seller_id,
                respuestaEditada: msg.answer.text,
                appUser: appUser,
            });

            const [resPorResponder, resRespondidas] = await Promise.all([
                clienteAxios.get(`/obtener-preguntas/por-responder/${usuario._id}`),
                pedirRespondidas(usuario._id)
            ]);
            setPreguntasPorResponder(resPorResponder.data || []);
            setNumNot(resPorResponder.data?.length || 0);
            setPreguntasRespondidas((actuales) => refrescarRespondidas(actuales, resRespondidas));
        } catch (error) {
            console.error('Error al enviar respuesta:', error);
            alert('Ocurrió un error al enviar la respuesta a MercadoLibre.');
        } finally {
            setIsSending(false);
        }
    };

    const isChatGPTEnabled = usuario.config?.chatGPTEnabled;

    return (
        <Box sx={{ display: 'flex', position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, overflow: 'hidden', bgcolor: 'background.default' }}>
            
            {/* COLUMNA 1: LISTADO DE CHATS / CONVERSACIONES */}
            <Box sx={{
                width: { xs: selectedConversation ? 0 : '100%', md: '350px' },
                minWidth: { xs: 0, md: '320px' },
                borderRight: '1px solid',
                borderColor: 'divider',
                display: { xs: selectedConversation ? 'none' : 'flex', md: 'flex' },
                flexDirection: 'column',
                height: '100%',
                bgcolor: 'background.default',
                transition: 'width 0.2s'
            }}>
                {/* Cabecera del Listado */}
                <Box sx={{ p: 2, pb: 1 }}>
                    {/* Búsqueda */}
                    <TextField
                        placeholder="Buscar por comprador, producto..."
                        variant="outlined"
                        size="small"
                        fullWidth
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" color="action" />
                                </InputAdornment>
                            ),
                            sx: { borderRadius: 2 }
                        }}
                    />
                </Box>

                {/* Filtros de la lista */}
                <Box sx={{ px: 2, pb: 1.5, display: 'flex', gap: 1 }}>
                    {['todas', 'pendientes', 'respondidas'].map((filter) => (
                        <Chip
                            key={filter}
                            label={filter.charAt(0).toUpperCase() + filter.slice(1)}
                            onClick={() => setActiveFilter(filter)}
                            variant={activeFilter === filter ? 'filled' : 'outlined'}
                            color="default"
                            size="small"
                            sx={{ 
                                textTransform: 'capitalize',
                                cursor: 'pointer',
                                fontWeight: activeFilter === filter ? 600 : 400,
                                bgcolor: activeFilter === filter 
                                    ? (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)')
                                    : 'transparent',
                                borderColor: 'divider',
                            }}
                        />
                    ))}
                </Box>

                <Divider />

                {/* Lista Scrollable */}
                <List sx={{ p: 0, overflowY: 'auto', flexGrow: 1 }}>
                    {filteredConversations.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <Typography color="text.secondary" variant="body2">
                                No se encontraron conversaciones.
                            </Typography>
                        </Box>
                    ) : (
                        filteredConversations.map((chat) => {
                            const isSelected = selectedConversation?.id === chat.id;
                            
                            return (
                                    <ListItemButton
                                            key={chat.id}
                                            selected={isSelected}
                                            onClick={() => setSelectedConversation(chat)}
                                            sx={{
                                                py: 2,
                                                px: 2.5,
                                                mx: 1,
                                                my: 0.5,
                                                borderRadius: 2,
                                                borderLeft: '4px solid',
                                                borderLeftColor: isSelected
                                                    ? 'primary.main'
                                                    : !chat.isAnswered
                                                        ? 'error.main'
                                                        : 'transparent',
                                                bgcolor: isSelected
                                                    ? (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)')
                                                    : 'inherit',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'stretch',
                                                '&:hover': {
                                                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                                                },
                                                '&.Mui-selected': {
                                                    bgcolor: isSelected
                                                        ? (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)') + ' !important'
                                                        : 'inherit',
                                                },
                                                '&.Mui-selected:hover': {
                                                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                                                }
                                            }}
                                    >
                                        {/* Fila 1: Nickname del comprador y Hora */}
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', mb: 0.5 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                                <Avatar 
                                                    sx={{ 
                                                        width: 28, 
                                                        height: 28, 
                                                        fontSize: '0.8rem', 
                                                        fontWeight: 'bold', 
                                                        bgcolor: getAvatarColor(),
                                                        color: 'text.secondary'
                                                    }}
                                                >
                                                    {chat.from?.nickname?.charAt(0).toUpperCase() || 'C'}
                                                </Avatar>
                                                <Typography variant="subtitle2" noWrap sx={{ fontWeight: !chat.isAnswered ? 700 : 600 }}>
                                                    {chat.from?.nickname || 'Comprador Anónimo'}
                                                </Typography>
                                            </Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                                                {formatChatTime(chat.createdAt || chat.updatedAt)}
                                            </Typography>
                                        </Box>

                                        {/* Fila 2: Título de producto */}
                                        <Typography variant="body2" color="text.secondary" noWrap sx={{ mb: 0.5, fontStyle: 'italic' }}>
                                            {chat.item?.title || 'Producto desconocido'}
                                        </Typography>

                                        {/* Fila 3: Texto de la última pregunta */}
                                        <Typography 
                                            variant="body2" 
                                            color={chat.isAnswered ? 'text.secondary' : 'text.primary'} 
                                            noWrap 
                                            sx={{ 
                                                mb: 1.5, 
                                                fontWeight: !chat.isAnswered ? 500 : 400 
                                            }}
                                        >
                                            {chat.text}
                                        </Typography>

                                        {/* Fila 4: Chips e Indicadores de Estado */}
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
                                            
                                            {/* Respondida con IA (solo si chatGPT activado y ya respondida) */}
                                            {isChatGPTEnabled && chat.isAnswered && (
                                                <Chip
                                                    label="Respondida con IA"
                                                    size="small"
                                                    color="default"
                                                    variant="outlined"
                                                    sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600, borderRadius: 1, borderColor: 'text.disabled' }}
                                                />
                                            )}

                                            {/* Responder por Humano (chatGPT desactivado y pendiente) */}
                                            {!isChatGPTEnabled && !chat.isAnswered && (
                                                <Chip
                                                    label="Responder por Humano"
                                                    size="small"
                                                    color="warning"
                                                    variant="outlined"
                                                    sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600, borderRadius: 1 }}
                                                />
                                            )}

                                            {/* Responderá IA (chatGPT activado, pendiente pero el bot responde) */}
                                            {isChatGPTEnabled && !chat.isAnswered && !chat.tieneRetenidos && (
                                                <Chip
                                                    label="Responderá IA"
                                                    size="small"
                                                    color="info"
                                                    variant="outlined"
                                                    sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600, borderRadius: 1 }}
                                                />
                                            )}

                                            {/* Pendiente (fondo rojo, necesita humano: chatGPT off o pregunta retenida) */}
                                            {!chat.isAnswered && (!isChatGPTEnabled || chat.tieneRetenidos) && (
                                                <Chip
                                                    label="Pendiente"
                                                    size="small"
                                                    sx={{ 
                                                        height: 18, 
                                                        fontSize: '0.65rem', 
                                                        fontWeight: 600,
                                                        borderRadius: 1,
                                                        bgcolor: 'error.main',
                                                        color: 'error.contrastText'
                                                    }}
                                                />
                                            )}

                                            {/* Falta Información (pregunta retenida por falta de datos) */}
                                            {chat.tieneRetenidos && (
                                                <Chip
                                                    label="Falta Información"
                                                    size="small"
                                                    color="warning"
                                                    variant="outlined"
                                                    sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600, borderRadius: 1 }}
                                                />
                                            )}
                                        </Box>
                                    </ListItemButton>
                            );
                        })
                    )}
                    {activeFilter !== 'pendientes' && (
                        <BotonCargarMas
                            {...masRespondidas}
                            ayuda={searchQuery ? 'Se buscó solo en las preguntas ya cargadas.' : undefined}
                        />
                    )}
                </List>
            </Box>

            {/* COLUMNA 2: DETALLE DEL CHAT / PANEL DE CONVERSACIÓN */}
            <Box sx={{
                flexGrow: 1,
                minWidth: 0,
                display: { xs: !selectedConversation ? 'none' : 'flex', md: 'flex' },
                flexDirection: 'column',
                height: '100%',
                bgcolor: 'background.default',
            }}>
                {selectedConversation ? (
                    <>
                        {/* Cabecera del Chat */}
                        <Paper square elevation={0} sx={{ 
                            py: 1,
                            px: 2,
                            borderBottom: '1px solid', 
                            borderColor: 'divider',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            bgcolor: 'background.paper',
                            zIndex: 1
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                                <IconButton size="small" onClick={() => setSelectedConversation(null)} sx={{ display: { xs: 'flex', md: 'none' } }}>
                                    <ArrowBackIcon />
                                </IconButton>
                                    <Avatar sx={{ bgcolor: getAvatarColor(), color: 'text.secondary' }}>
                                    {selectedConversation.from?.nickname?.charAt(0).toUpperCase() || 'C'}
                                </Avatar>
                                <Box sx={{ minWidth: 0 }}>
                                    <Typography variant="subtitle1" fontWeight={700} noWrap>
                                        {selectedConversation.from?.nickname || 'Comprador'}
                                    </Typography>
                                </Box>
                            </Box>

                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Tooltip title={rightPanelOpen ? "Ocultar Detalles" : "Mostrar Detalles"}>
                                    <IconButton onClick={() => setRightPanelOpen(!rightPanelOpen)} size="small" color="inherit">
                                        {rightPanelOpen ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Paper>

                        {/* Área de Mensajes */}
                        <Box sx={{ 
                            flexGrow: 1, 
                            overflowY: 'auto',
                            overflowX: 'hidden',
                            px: 2,
                            py: { xs: 2, md: 2.5 }, 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: 2,
                            mx: 0,
                            border: '1px solid',
                            borderBottom: 'none',
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                        }}>
                            
                            {/* Card de Producto de Referencia */}
                            <Card variant="outlined" sx={{ 
                                mb: 1, 
                bgcolor: 'background.default',
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 2,
                                flexShrink: 0
                            }}>
                                <CardContent sx={{ p: '12px !important', display: 'flex', gap: 2, alignItems: 'center' }}>
                                    {selectedConversation.item?.secure_thumbnail && (
                                        <Box 
                                            component="img"
                                            src={selectedConversation.item.secure_thumbnail.replace(/^http:\/\//, 'https://')} 
                                            alt={selectedConversation.item.title}
                                            sx={{ width: 50, height: 50, borderRadius: 1, objectFit: 'contain' }}
                                        />
                                    )}
                                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                        <Link 
                                            href={selectedConversation.item?.permalink} 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            color="inherit" 
                                            underline="hover"
                                        >
                                            <Typography variant="subtitle2" noWrap sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 600 }}>
                                                {selectedConversation.item?.title || 'Producto'}
                                                <LaunchIcon sx={{ fontSize: 12, color: 'text.secondary' }} />
                                            </Typography>
                                        </Link>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Precio: {selectedConversation.item?.currency_id} {selectedConversation.item?.price} | Stock: {selectedConversation.item?.available_quantity}
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </Card>

                            {/* Mensajes Agrupados Ordenados Temporalmente */}
                            {selectedConversation.messages.map((msg) => (
                                <Box key={msg._id} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    
                                    {/* Burbuja Pregunta del Comprador (Izquierda) */}
                                    <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 0.5 }}>
                                        <Box sx={{ display: 'flex', gap: 1, maxWidth: { xs: '90%', md: '80%' } }}>
                                            <Avatar 
                                                sx={{ 
                                                    width: 32, 
                                                    height: 32, 
                                                    fontSize: '0.9rem',
                                                    bgcolor: getAvatarColor(),
                                                    color: 'text.secondary',
                                                    mt: 0.5
                                                }}
                                            >
                                                {selectedConversation.from?.nickname?.charAt(0).toUpperCase() || 'C'}
                                            </Avatar>
                                            <Box>
                                                <Paper sx={{ 
                                                    p: 2, 
                                                    bgcolor: theme.palette.mode === 'dark' ? '#27272A' : '#FFFFFF',
                                                    borderRadius: '0px 16px 16px 16px',
                                                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                                    border: '1px solid',
                                                    borderColor: 'divider'
                                                }}>
                                                    <Typography variant="body1">
                                                        {msg.text}
                                                    </Typography>
                                                </Paper>
                                                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', ml: 1 }}>
                                                    {formatBubbleTime(msg.createdAt || msg.updatedAt)}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>

                                    {/* Burbuja Respuesta (IA o Humano - Derecha) */}
                                    {msg.status === 'ANSWERED' ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 0.5 }}>
                                            <Box sx={{ display: 'flex', gap: 1, maxWidth: { xs: '90%', md: '80%' }, flexDirection: 'row-reverse' }}>
                                                <Avatar 
                                                    sx={{ 
                                                        width: 32, 
                                                        height: 32, 
                                                        bgcolor: msg.answer?.user?.includes('IA') || !msg.answer?.user 
                                                            ? (theme.palette.mode === 'dark' ? alpha('#fff', 0.12) : alpha('#000', 0.1))
                                                            : (theme.palette.mode === 'dark' ? alpha('#fff', 0.12) : alpha('#000', 0.1)),
                                                        mt: 0.5
                                                    }}
                                                >
                                                    {msg.answer?.user?.includes('IA') || !msg.answer?.user ? <SmartToyIcon sx={{ fontSize: 18 }} /> : <PersonIcon sx={{ fontSize: 18 }} />}
                                                </Avatar>
                                                <Box>
                                                    <Paper sx={{ 
                                                        p: 2, 
                                                        bgcolor: theme.palette.mode === 'dark' ? '#2A2A2E' : '#E8E8E8',
                                                        color: 'text.primary',
                                                        borderRadius: '16px 0px 16px 16px',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                                                    }}>
                                                        <Typography variant="body1">
                                                            {msg.answer?.text}
                                                        </Typography>
                                                    </Paper>
                                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 0.5, mr: 1 }}>
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                            <CheckCircleIcon sx={{ fontSize: 12, color: 'text.secondary' }} />
                                                            Enviado
                                                        </Typography>
                                                        <Divider orientation="vertical" flexItem />
                                                        <Typography variant="caption" color="text.secondary">
                                                            Respondió: {msg.answer?.user || 'IA'}
                                                        </Typography>
                                                        <Divider orientation="vertical" flexItem />
                                                        <Typography variant="caption" color="text.secondary">
                                                            {formatBubbleTime(msg.answer?.date_created || msg.updatedAt)}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        </Box>
                                                    ) : (
                                                        /* Si no está respondida y tiene sugerencia de IA, mostrar borrador */
                                                        msg.answer?.text && (
                                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 0.5 }}>
                                                                <Box sx={{ display: 'flex', gap: 1, maxWidth: { xs: '90%', md: '80%' }, flexDirection: 'row-reverse' }}>
                                                                    <Avatar sx={{ width: 32, height: 32, bgcolor: theme.palette.mode === 'dark' ? alpha('#fff', 0.12) : alpha('#000', 0.1), mt: 0.5 }}>
                                                                        <SmartToyIcon sx={{ fontSize: 18 }} />
                                                                    </Avatar>
                                                                    <Box>
                                                                        <Paper sx={{ 
                                                                            p: 2, 
                                                                            bgcolor: 'transparent',
                                                                            border: '1px dashed',
                                                                            borderColor: msg.retainedDueToLackOfInfo ? 'warning.main' : 'text.disabled',
                                                                            color: 'text.primary',
                                                                            borderRadius: '16px 0px 16px 16px',
                                                                        }}>
                                                                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                                                                                🤖 Sugerencia de Respuesta IA (Borrador)
                                                                            </Typography>
                                                                            <Typography variant="body1">
                                                                                {msg.answer.text}
                                                                            </Typography>
                                                                        </Paper>
                                                                        {msg.retainedDueToLackOfInfo && (
                                                                            <Typography variant="caption" sx={{ mt: 0.75, display: 'block', textAlign: 'right', mr: 1, color: 'warning.main', fontStyle: 'italic' }}>
                                                                                ⚠ Esta respuesta no se envió por falta de información en la publicación o documentos asociados.
                                                                            </Typography>
                                                                        )}
                                                                        {!msg.retainedDueToLackOfInfo && (
                                                                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', textAlign: 'right', mr: 1 }}>
                                                                                Sugerencia disponible para enviar
                                                                            </Typography>
                                                                        )}
                                                                        {pendingCount > 1 && (
                                                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 0.5 }}>
                                                                                <Button
                                                                                    variant="outlined"
                                                                                    size="small"
                                                                                    onClick={() => { setEditingMessage(msg); setReplyText(msg.answer.text); }}
                                                                                    startIcon={<EditIcon sx={{ fontSize: 12 }} />}
                                                                                    sx={{ textTransform: 'none', borderRadius: 2, fontSize: '0.68rem', py: 0.25, px: 1, borderColor: 'text.disabled', color: 'text.primary' }}
                                                                                >
                                                                                    Editar
                                                                                </Button>
                                                                                <Button
                                                                                    variant="contained"
                                                                                    size="small"
                                                                                    onClick={() => handleSendMessageResponse(msg)}
                                                                                    disabled={isSending}
                                                                                    endIcon={isSending ? <CircularProgress size={12} color="inherit" /> : <SendIcon sx={{ fontSize: 14 }} />}
                                                                                    sx={{ textTransform: 'none', borderRadius: 2, fontSize: '0.68rem', py: 0.25, px: 1, bgcolor: 'text.primary', color: 'background.paper', '&:hover': { bgcolor: 'text.secondary' } }}
                                                                                >
                                                                                    Enviar
                                                                                </Button>
                                                                            </Box>
                                                                        )}
                                                                    </Box>
                                                                </Box>
                                                            </Box>
                                                        )
                                                    )}
                                </Box>
                            ))}

                            <div ref={messagesEndRef} />
                        </Box>

                        {/* COLUMNA 2.5: PANEL DE RESPUESTA (ABAJO) */}
                        <Paper elevation={0} sx={{ 
                            p: 2, 
                            border: '1px solid',
                            borderTop: 'none',
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                            borderRadius: '0 0 8px 8px',
                        }}>
                            {selectedConversation.isAnswered ? (
                                <Box sx={{ 
                                    p: 1.5, 
                                    bgcolor: 'action.hover', 
                                    borderRadius: 2, 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 1.5 
                                }}>
                                    <CheckCircleIcon color="info" />
                                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                        Esta conversación ya ha sido respondida en MercadoLibre.
                                    </Typography>
                                </Box>
                            ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    
                                    {/* Indicador de edición activa */}
                                    {editingMessage && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.75, bgcolor: theme.palette.mode === 'dark' ? 'grey.800' : 'grey.200', borderRadius: 1.5 }}>
                                            <EditIcon sx={{ fontSize: 14, color: 'text.primary', flexShrink: 0 }} />
                                            <Typography variant="caption" color="text.primary" fontWeight={600} noWrap sx={{ flexGrow: 1 }}>
                                                Editando: "{editingMessage.text?.slice(0, 50)}{editingMessage.text?.length > 50 ? '...' : ''}"
                                            </Typography>
                                            <IconButton size="small" onClick={() => { setEditingMessage(null); setReplyText(''); }} sx={{ color: 'text.secondary', p: 0.25, fontSize: '0.75rem' }}>
                                                ✕
                                            </IconButton>
                                        </Box>
                                    )}

                                    {/* Hint cuando hay múltiples pendientes y no se está editando */}
                                    {isPanelDisabled && (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.75, bgcolor: 'action.hover', borderRadius: 1.5 }}>
                                            <SmartToyIcon sx={{ fontSize: 14 }} color="disabled" />
                                            <Typography variant="caption" color="text.secondary">
                                                Haz clic en “Editar” en la respuesta que quieres modificar.
                                            </Typography>
                                        </Box>
                                    )}

                                    {/* Campo de texto de respuesta */}
                                    <TextField
                                        placeholder={isPanelDisabled ? "Selecciona una respuesta para editar..." : "Escribe tu respuesta a MercadoLibre aquí..."}
                                        multiline
                                        minRows={2}
                                        maxRows={5}
                                        fullWidth
                                        variant="outlined"
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        disabled={isSending || isPanelDisabled}
                                        sx={{ 
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                                bgcolor: theme.palette.mode === 'dark' ? '#1E1E1E' : '#FFFFFF',
                                            }
                                        }}
                                    />
                                    
                                    {/* Botones de acción */}
                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                                        
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            onClick={handleSendResponse}
                                            disabled={!replyText.trim() || isSending || isPanelDisabled}
                                            endIcon={isSending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                                            sx={{ px: 3, py: 1 }}
                                        >
                                            {isSending ? 'Enviando...' : 'Enviar Respuesta'}
                                        </Button>
                                    </Box>
                                </Box>
                            )}
                        </Paper>
                    </>
                ) : (
                    // Estado vacío cuando no hay chat seleccionado
                    <Box sx={{ 
                        flexGrow: 1, 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        p: 4
                    }}>
                        <ForumIcon sx={{ fontSize: 72, color: 'text.secondary', opacity: 0.3, mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" align="center" fontWeight={600}>
                            Ninguna conversación seleccionada
                        </Typography>
                        <Typography variant="body2" color="text.secondary" align="center" sx={{ maxWidth: 300, mt: 1 }}>
                            Selecciona una pregunta de la barra lateral para ver el chat y responder al comprador.
                        </Typography>
                    </Box>
                )}
            </Box>

            {/* COLUMNA 3: DETALLES DEL PRODUCTO Y CLIENTE (DERECHA) */}
            {selectedConversation && rightPanelOpen && (
                <Box sx={{
                    width: '300px',
                    minWidth: '280px',
                    borderLeft: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.default',
                    display: { xs: 'none', md: 'flex' },
                    flexDirection: 'column',
                    height: '100%',
                    overflowY: 'auto'
                }}>
                    
                    {/* Título Panel */}
                    <Box sx={{ px: 2, py: '18px', borderBottom: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="subtitle1" fontWeight={700}>
                            Detalles de la Conversación
                        </Typography>
                    </Box>

                    {/* Información del Cliente */}
                    <Paper variant="outlined" sx={{ p: 2, mx: 1.5, mt: 1.5, borderRadius: 2, bgcolor: 'background.paper' }}>
                        <Typography variant="overline" color="text.secondary" display="block" sx={{ mb: 1, fontSize: '0.65rem', letterSpacing: '0.08em' }}>
                            Comprador
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                            <Avatar sx={{ width: 36, height: 36, fontSize: '0.95rem', bgcolor: getAvatarColor(), color: 'text.secondary' }}>
                                {selectedConversation.from?.nickname?.charAt(0).toUpperCase() || 'C'}
                            </Avatar>
                            <Box sx={{ minWidth: 0 }}>
                                {selectedConversation.from?.permalink ? (
                                    <Link 
                                        href={selectedConversation.from.permalink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        underline="hover"
                                        color="inherit"
                                        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
                                    >
                                        <Typography variant="subtitle2" fontWeight={700} noWrap fontSize="0.82rem">
                                            {selectedConversation.from?.nickname || 'Comprador Anónimo'}
                                        </Typography>
                                        <LaunchIcon sx={{ fontSize: 12, color: 'text.secondary', flexShrink: 0 }} />
                                    </Link>
                                ) : (
                                    <Typography variant="subtitle2" fontWeight={700} noWrap fontSize="0.82rem">
                                        {selectedConversation.from?.nickname || 'Comprador Anónimo'}
                                    </Typography>
                                )}
                                <Typography variant="caption" color="text.secondary" display="block">
                                    Preguntas en el sistema: {totalBuyerQuestions}
                                </Typography>
                            </Box>
                        </Box>
                        
                        {selectedConversation.from?.address && (
                             <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, pl: 1, borderLeft: '2px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" color="text.secondary">
                                    <strong>Ubicación:</strong>
                                </Typography>
                                <Typography variant="caption">
                                    {selectedConversation.from.address.city || 'Desconocida'}, {selectedConversation.from.address.state || ''}
                                </Typography>
                            </Box>
                        )}
                    </Paper>

                    {/* Información del Producto */}
                    <Paper variant="outlined" sx={{ p: 2, mx: 1.5, mt: 1.5, borderRadius: 2, bgcolor: 'background.paper' }}>
                        <Typography variant="overline" color="text.secondary" display="block" sx={{ mb: 1, fontSize: '0.65rem', letterSpacing: '0.08em' }}>
                            Producto Publicado
                        </Typography>
                        
                        {selectedConversation.item?.secure_thumbnail && (
                            <Link href={selectedConversation.item?.permalink || '#'} target="_blank" rel="noopener noreferrer" sx={{ display: 'block', mb: 1.5 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2, bgcolor: 'background.default' }}>
                                    <Box 
                                        component="img"
                                        src={selectedConversation.item.secure_thumbnail.replace(/^http:\/\//, 'https://')} 
                                        alt={selectedConversation.item.title}
                                        sx={{ maxHeight: 70, objectFit: 'contain' }}
                                    />
                                </Box>
                            </Link>
                        )}

                        <Link href={selectedConversation.item?.permalink || '#'} target="_blank" rel="noopener noreferrer" color="inherit" underline="hover">
                            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.75, display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.8rem' }}>
                                {selectedConversation.item?.title || 'Producto'}
                                <LaunchIcon sx={{ fontSize: 11, color: 'text.secondary', flexShrink: 0 }} />
                            </Typography>
                        </Link>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mt: 1 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" color="text.secondary">Precio:</Typography>
                                <Typography variant="caption" fontWeight={600}>{selectedConversation.item?.currency_id} {selectedConversation.item?.price || '0'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" color="text.secondary">Stock disponible:</Typography>
                                <Typography variant="caption" fontWeight={600}>{selectedConversation.item?.available_quantity || '0'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" color="text.secondary">Cantidad vendida:</Typography>
                                <Typography variant="caption" fontWeight={600}>{selectedConversation.item?.sold_quantity || '0'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" color="text.secondary">Condición:</Typography>
                                <Typography variant="caption" fontWeight={600} sx={{ textTransform: 'capitalize' }}>
                                    {selectedConversation.item?.condition === 'new' ? 'Nuevo' : selectedConversation.item?.condition === 'used' ? 'Usado' : 'No disponible'}
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Box>
            )}
        </Box>
    );
};

export default PreguntasPreVenta;
