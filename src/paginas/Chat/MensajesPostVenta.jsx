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
    CircularProgress,
    Tooltip,
    Link,
    Alert,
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
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentIcon from '@mui/icons-material/Payment';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import ImageIcon from '@mui/icons-material/Image';
import DescriptionIcon from '@mui/icons-material/Description';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import DoneIcon from '@mui/icons-material/Done';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';
import { io } from 'socket.io-client';
import useResincronizar from '../../hooks/useResincronizar';

const MensajesPostVenta = () => {
    const { usuario, numPostVentaNot, setNumPostVentaNot } = useUsuario();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const messagesEndRef = useRef(null);

    // Estados
    const [sales, setSales] = useState([]);
    const [loadingSales, setLoadingSales] = useState(true);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [rightPanelOpen, setRightPanelOpen] = useState(true);
    const [pendingAttachments, setPendingAttachments] = useState([]); // [{ file, name }] — se suben al enviar
    const [uploadingFile, setUploadingFile] = useState(false);
    const fileInputRef = useRef(null);
    const selectedConversationRef = useRef(null);
    const seenMessageIdsRef = useRef(new Set());

    // Mantener ref sincronizada
    useEffect(() => {
        selectedConversationRef.current = selectedConversation;
    }, [selectedConversation]);

    // Estados de filtros y estado de conversaciones
    const [conversationData, setConversationData] = useState([]);
    const [loadingConversations, setLoadingConversations] = useState(false);
    const [activeFilter, setActiveFilter] = useState('todas'); // 'todas' | 'pendientes' | 'respondidas'
    const [messageStatusMap, setMessageStatusMap] = useState({});
    const [lastMessagePreview, setLastMessagePreview] = useState({});
    const [copiedSaleId, setCopiedSaleId] = useState(null);
    const [conversationStatus, setConversationStatus] = useState(null);
    const [needsHumanAttention, setNeedsHumanAttention] = useState(false);
    const [iaPending, setIaPending] = useState(false);
    const [segundosRestantes, setSegundosRestantes] = useState(0);


    // Cada venta es una conversacion independiente (agrupada por sale_id)
    const groupedConversations = useMemo(() => {
        const getStatus = (sale) => {
            const saleKey = sale.sale_id?.toString();
            const mapEntry = messageStatusMap[saleKey];
            if (mapEntry) return typeof mapEntry === 'object' ? mapEntry.status : mapEntry;
            const conv = conversationData.find(c => c.pack_id?.toString() === saleKey);
            if (conv?.has_pending) return 'pending';
            // Solo mostrar como respondida si realmente tuvo mensajes (last_message_at no nulo)
            if (sale.message_sent && sale.last_message_at) return 'answered';
            if (conv && !conv.has_pending) return 'answered';
            return 'none';
        };

        // Solo incluir ventas que realmente tuvieron mensajes
        const withMessages = sales.filter(s => {
            if (s.last_message_at) return getStatus(s) !== 'none';
            if (s.message_sent && !s.last_message_at) return getStatus(s) !== 'none';
            return false;
        });

        // Cada sale_id es su propia conversación (deduplicado)
        const seen = new Set();
        const result = withMessages
            .filter(sale => {
                const key = sale.sale_id?.toString();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            })
            .map(sale => {
            const saleKey = sale.sale_id?.toString();
            const conv = conversationData.find(c => c.pack_id?.toString() === saleKey);
            const mapEntry = messageStatusMap[saleKey];
            const mapTs = (mapEntry && typeof mapEntry === 'object') ? mapEntry.ts : null;
            const bestTimestamp = mapTs || conv?.last_message_at || sale.last_message_at || sale.date_created;
            return {
                id: saleKey,
                buyer: sale.buyer,
                item: sale.item,
                seller_id: sale.seller_id,
                sales: [sale],
                sale_id: sale.sale_id,
                date_created: bestTimestamp,
                _status: getStatus(sale),
                estado_conversacion: sale.estado_conversacion || 'activa',
                blocked_substatus: sale.blocked_substatus || null,
                last_sentiment: sale.last_sentiment || null,
                ultimo_adjunto_procesado: sale.ultimo_adjunto_procesado || { tiene_adjuntos: false, cantidad: 0, tipos: [] },
                timeline: sale.timeline || [],
                claim_id: sale.claim_id || null,
                return_id: sale.return_id || null
            };
        });

        // Pendientes primero, luego por fecha desc
        return result.sort((a, b) => {
            if (a._status === 'pending' && b._status !== 'pending') return -1;
            if (a._status !== 'pending' && b._status === 'pending') return 1;
            return new Date(b.date_created) - new Date(a.date_created);
        });
    }, [sales, messageStatusMap, conversationData]);

    // Filtrar conversaciones agrupadas
    const filteredConversations = useMemo(() => {
        return groupedConversations.filter(c => {
            const q = searchQuery.toLowerCase();
            const matchesSearch =
                (c.buyer?.nickname?.toLowerCase() || '').includes(q) ||
                (c.buyer?.first_name?.toLowerCase() || '').includes(q) ||
                (c.item?.title?.toLowerCase() || '').includes(q);

            const matchesFilter =
                activeFilter === 'todas' ||
                (activeFilter === 'pendientes' && c._status === 'pending') ||
                (activeFilter === 'respondidas' && c._status === 'answered');

            return matchesSearch && matchesFilter;
        });
    }, [groupedConversations, searchQuery, activeFilter]);

    // Cargar Ventas al montar
    const fetchSales = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token || !usuario._id) return;
            
            const { data } = await clienteAxios.get(`/sales/${usuario._id}`, {
                headers: { 'Authorization': `Bearer ${token}` },
                params: { _t: Date.now() }
            });
            setSales(data || []);
        } catch (error) {
            console.error('Error al cargar ventas:', error);
        }
    };

    // Cargar Conversaciones activas con mensajes de MercadoLibre
    const fetchConversations = async () => {
        try {
            setLoadingConversations(true);
            const token = localStorage.getItem('token');
            if (!token || !usuario._id) return;
            
            const { data } = await clienteAxios.get('/sales/conversations/list', {
                headers: { 'Authorization': `Bearer ${token}` },
                params: { _t: Date.now() }
            });
            const results = data.results || [];
            setConversationData(results);
        } catch (error) {
            console.error('Error al cargar conversaciones:', error);
            setConversationData([]);
        } finally {
            setLoadingConversations(false);
        }
    };

    const fetchAllData = async (silent = false) => {
        if (!silent) setLoadingSales(true);
        try {
            await Promise.all([
                fetchSales(),
                fetchConversations()
            ]);
        } catch (error) {
            console.error('Error cargando datos de ventas/conversaciones:', error);
        } finally {
            if (!silent) setLoadingSales(false);
        }
    };

    useEffect(() => {
        if (usuario._id && usuario.mercadolibre?.user?.user_id) {
            fetchAllData();
        }
    }, [usuario._id]);

    // Recupera lo perdido durante una desconexión, sin spinner ni recargar todo el chat
    const vincularSocket = useResincronizar(() => {
        fetchAllData(true);
        const conv = selectedConversationRef.current;
        if (conv) appendNewMessages(conv.sales.map(s => s.sale_id));
    });

    // Escuchar nuevos mensajes post-venta para refrescar la lista
    useEffect(() => {
        if (!usuario._id) return;
        const socket = io(import.meta.env.VITE_BACKEND_URL, {
            transports: ["websocket"],
            auth: { userId: usuario._id },
        });
        vincularSocket(socket);
        socket.on('msgPostVenta', (data) => {
            fetchAllData(true);
            const conv = selectedConversationRef.current;
            const packId = data?.pack_id ? String(data.pack_id) : null;
            const now = Date.now();

            if (packId) {
                setMessageStatusMap(prev => ({ ...prev, [packId]: { status: 'pending', ts: now } }));
                if (data?.message) {
                    setLastMessagePreview(prev => ({ ...prev, [packId]: { text: data.message, ts: now, dir: 'in' } }));
                }
            }

            if (conv) {
                const saleIds = conv.sales.map(s => String(s.sale_id));
                if (packId && !saleIds.includes(packId)) {
                    saleIds.push(packId);
                }
                appendNewMessages(saleIds);
            } else if (packId) {
                appendNewMessages([packId]);
            }
        });

        socket.on('postventa-mensaje-ia', (data) => {
            const conv = selectedConversationRef.current;
            if (conv && conv.sale_id === data.sale_id) {
                fetchMessages([conv.sale_id]);
            }
            setMessageStatusMap(prev => ({ ...prev, [data.sale_id]: { status: 'answered', ts: Date.now() } }));
            fetchAllData(true);
        });

        socket.on('postventa-handoff', (data) => {
            const conv = selectedConversationRef.current;
            if (conv && conv.sale_id === data.sale_id) {
                setNeedsHumanAttention(true);
            }
            setMessageStatusMap(prev => ({ ...prev, [data.sale_id]: { status: 'needs_human', ts: Date.now() } }));
            fetchAllData(true);
        });

        socket.on('postventa-ia-cancelada', (data) => {
            const conv = selectedConversationRef.current;
            if (conv && conv.sale_id === data.sale_id) {
                setIaPending(false);
            }
        });

        socket.on('postventa-claim', () => {
            fetchAllData(true);
        });

        socket.on('postventa-mensajeria-bloqueada', (data) => {
            const conv = selectedConversationRef.current;
            if (conv && conv.sale_id === data.sale_id) {
                fetchMessages([conv.sale_id]);
            }
            fetchAllData(true);
        });
        return () => {
            socket.disconnect();
        };
    }, [usuario._id]);

    // Cargar historial completo de mensajes de todas las ventas del grupo
    const fetchMessages = async (saleIds) => {
        if (!saleIds || !saleIds.length) return;
        try {
            setLoadingMessages(true);

            const token = localStorage.getItem('token');
            const seen = new Set();
            const allMessages = [];

            // Consultar todas las ventas en paralelo
            const results = await Promise.allSettled(
                saleIds.map(saleId =>
                    clienteAxios.get(`/sales/messages/${saleId}`, {
                        headers: { 'Authorization': `Bearer ${token}` },
                        params: { limit: 100 }
                    })
                )
            );

            results.forEach(r => {
                if (r.status === 'fulfilled' && r.value.data?.messages) {
                    r.value.data.messages.forEach(msg => {
                        if (!seen.has(msg.id)) {
                            seen.add(msg.id);
                            allMessages.push(msg);
                        }
                    });
                }
            });

            const sortedMessages = allMessages.sort((a, b) => {
                return new Date(getMsgDate(a)).getTime() - new Date(getMsgDate(b)).getTime();
            });
            setMessages(sortedMessages);
            const newSeen = new Set(seenMessageIdsRef.current);
            sortedMessages.forEach(m => newSeen.add(m.id));
            seenMessageIdsRef.current = newSeen;

            // Capturar _conversation_status de la respuesta (para detectar bloqueos)
            let resolvedConvStatus = null;
            results.forEach(r => {
                if (r.status === 'fulfilled' && r.value.data?._conversation_status) {
                    resolvedConvStatus = r.value.data._conversation_status;
                }
            });
            setConversationStatus(resolvedConvStatus);

            if (sortedMessages.length > 0) {
                const sellerUserId = usuario.mercadolibre?.user?.user_id;
                const lastMsg = sortedMessages[sortedMessages.length - 1];
                const isFromSeller = String(lastMsg.from?.user_id) === String(sellerUserId);
                const groupStatus = isFromSeller ? 'answered' : 'pending';
                const update = {};
                for (const saleId of saleIds) update[saleId] = groupStatus;
                setMessageStatusMap(prev => ({ ...prev, ...update }));
                // Preview del ultimo mensaje para las cards
                setLastMessagePreview(prev => ({
                    ...prev,
                    [String(saleIds[0])]: { text: lastMsg.text || 'Archivo', ts: getMsgDate(lastMsg), dir: isFromSeller ? 'out' : 'in' }
                }));
            } else if (saleIds.length === 1) {
                // Sin mensajes: verificar si la conversacion expiro o ya no existe en ML
                const allOk = results.every(r => r.status === 'fulfilled');
                const token = localStorage.getItem('token');
                const saleId = saleIds[0];
                const isBlockedOrExpired = resolvedConvStatus?.status === 'blocked';
                // Auto-resolver si: todas las llamadas OK, 0 mensajes, y o bien no hay status (no existe en ML) o esta bloqueada
                if (allOk && (isBlockedOrExpired || !resolvedConvStatus)) {
                    console.log(`[fetchMessages] Auto-resolviendo venta ${saleId} (sin mensajes, conv_status=${resolvedConvStatus?.status || 'inexistente'})`);
                    clienteAxios.put(`/sales/resolve/${saleId}`, {}, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    }).then(() => {
                        setConversationData(prev => prev.filter(c => c.pack_id?.toString() !== saleId?.toString()));
                        setSales(prev => prev.filter(s => s.sale_id?.toString() !== saleId?.toString()));
                        setMessageStatusMap(prev => { const n = {...prev}; delete n[saleId]; return n; });
                        if (selectedConversationRef.current?.id === saleId) {
                            setSelectedConversation(null);
                            setMessages([]);
                        }
                    }).catch(() => {});
                }
            }
        } catch (error) {
            console.error('Error al cargar mensajes post-venta:', error);
            setMessages([]);
        } finally {
            setLoadingMessages(false);
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    };

    // Solo agregar mensajes nuevos sin recargar todo el chat
    const appendNewMessages = async (saleIds) => {
        if (!saleIds || !saleIds.length) return;
        try {
            const token = localStorage.getItem('token');
            const results = await Promise.allSettled(
                saleIds.map(saleId =>
                    clienteAxios.get(`/sales/messages/${saleId}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    })
                )
            );
            const newMsgs = [];
            results.forEach(r => {
                if (r.status === 'fulfilled' && r.value.data?.messages) {
                    r.value.data.messages.forEach(msg => {
                        if (!seenMessageIdsRef.current.has(msg.id)) {
                            newMsgs.push(msg);
                        }
                    });
                }
            });
            if (newMsgs.length === 0) return;
            const newSeen = new Set(seenMessageIdsRef.current);
            newMsgs.forEach(m => newSeen.add(m.id));
            seenMessageIdsRef.current = newSeen;
            setMessages(prev => [...prev, ...newMsgs].sort((a, b) =>
                new Date(getMsgDate(a)).getTime() - new Date(getMsgDate(b)).getTime()
            ));
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } catch (e) {
            console.error('[appendNewMessages] Error al cargar mensajes nuevos:', e.response?.status, e.message);
        }
    };

    useEffect(() => {
        if (selectedConversation) {
            const saleIds = selectedConversation.sales.map(s => s.sale_id);
            setConversationStatus(null);
            fetchMessages(saleIds);
        } else {
            setMessages([]);
        }
        setReplyText('');
    }, [selectedConversation?.id]);

    // Actualizar contador global de conversaciones pendientes
    useEffect(() => {
        const pendingCount = groupedConversations.filter(c => c._status === 'pending').length;
        setNumPostVentaNot(pendingCount);
    }, [groupedConversations]);

    // Auto-seleccionar primer chat en desktop (sin cargar mensajes hasta click explícito)
    useEffect(() => {
        if (!isMobile && !selectedConversation && filteredConversations.length > 0 && !loadingSales) {
            setSelectedConversation(filteredConversations[0]);
        }
    }, [isMobile, filteredConversations, loadingSales]);

    // Seleccionar archivo (no se sube hasta enviar el mensaje)
    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 25 * 1024 * 1024) {
            alert('El archivo no puede superar 25 MB.');
            return;
        }
        setPendingAttachments(prev => [...prev, { file, name: file.name }]);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // Eliminar adjunto pendiente
    const handleRemoveAttachment = (name) => {
        setPendingAttachments(prev => prev.filter(a => a.name !== name));
    };
    const handleSendMessage = async () => {
        if (!selectedConversation || (!replyText.trim() && pendingAttachments.length === 0) || isSending) return;

        const targetSale = selectedConversation.sales[0];
        if (!targetSale) return;

        const textToSend = replyText.trim() || (pendingAttachments.length > 0 ? '(Archivo adjunto)' : '');
        if (!textToSend && pendingAttachments.length === 0) return;
        setIsSending(true);
        setUploadingFile(true);
        try {
            const token = localStorage.getItem('token');

            // Subir adjuntos pendientes a ML
            const attachmentIds = [];
            for (const att of pendingAttachments) {
                const formData = new FormData();
                formData.append('file', att.file);
                const { data } = await clienteAxios.post('/sales/attachments', formData, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                attachmentIds.push(data.id);
            }

            // Enviar mensaje con adjuntos (ML requiere texto no vacío)
            const body = {
                text: textToSend,
                buyer_id: targetSale.buyer.id
            };
            if (attachmentIds.length > 0) body.attachments = attachmentIds;
            await clienteAxios.post(`/sales/messages/${targetSale.sale_id}`, body, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setReplyText('');
            setPendingAttachments([]);
            // Agregar mensaje enviado localmente sin recargar todo
            const sentMsg = {
                id: `sent_${Date.now()}`,
                text: textToSend || 'Archivo adjunto',
                from: { user_id: usuario.mercadolibre?.user?.user_id },
                message_date: { received: new Date().toISOString() },
                status: 'sent',
                message_attachments: attachmentIds.map((id) => id)
            };
            setMessages(prev => [...prev, sentMsg].sort((a, b) =>
                new Date(getMsgDate(a)).getTime() - new Date(getMsgDate(b)).getTime()
            ));
            // Preview del ultimo mensaje (saliente)
            setLastMessagePreview(prev => ({
                ...prev,
                [String(targetSale.sale_id)]: { text: textToSend || 'Archivo', ts: Date.now(), dir: 'out' }
            }));
            // Marcar como respondida localmente
            const update = {};
            for (const s of selectedConversation.sales) {
                update[s.sale_id] = 'answered';
            }
            setMessageStatusMap(prev => ({ ...prev, ...update }));
            // Auto-scroll al final
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } catch (error) {
            console.error('Error al enviar mensaje post-venta:', error);
            const errMsg = error.response?.data?.message || 'Error al enviar el mensaje post-venta a MercadoLibre.';
            const errCode = error.response?.data?.code;
            if (errCode === 'CONVERSATION_BLOCKED') {
                setConversationStatus({ status: 'blocked', substatus: 'blocked_by_time' });
            }
            alert(errMsg);
        } finally {
            setIsSending(false);
            setUploadingFile(false);
        }
    };

    // Color de avatar: tinte claro del color primario del tema
    const getAvatarColor = () => {
        return theme.palette.mode === 'dark'
            ? alpha(theme.palette.primary.main, 0.18)
            : alpha(theme.palette.primary.main, 0.12);
    };

    // Extraer fecha del mensaje (message_date puede ser objeto {received, available} o string)
    const getMsgDate = (msg) => {
        const d = msg?.message_date;
        if (typeof d === 'object' && d?.received) return d.received;
        return d || msg?.date || msg?.date_created;
    };

    // Formatear hora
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

    // Etiqueta de día para separadores tipo WhatsApp
    const formatDateLabel = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        if (date.toDateString() === now.toDateString()) return 'Hoy';
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        if (date.toDateString() === yesterday.toDateString()) return 'Ayer';
        const months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
        return `${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
    };

    // Tiempo relativo para conversaciones pendientes
    const formatRelativeTime = (dateStr) => {
        if (!dateStr) return '';
        const diff = Date.now() - new Date(dateStr).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Ahora';
        if (mins < 60) return `${mins} min`;
        const hours = Math.floor(mins / 60);
        const remainMins = mins % 60;
        if (hours < 24) return remainMins > 0 ? `${hours}h ${remainMins}m` : `${hours}h`;
        const days = Math.floor(hours / 24);
        const remainHours = hours % 24;
        return remainHours > 0 ? `${days}d ${remainHours}h` : `${days}d`;
    };

    const sellerId = usuario.mercadolibre?.user?.user_id;

    const handleCancelarIA = async () => {
        if (!selectedConversation) return;
        try {
            const token = localStorage.getItem('token');
            await clienteAxios.post(`/sales/interrumpir-ia/${selectedConversation.sale_id}`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setIaPending(false);
        } catch (error) {
            console.error('Error al cancelar IA:', error);
        }
    };

    const handleReanudarIA = async () => {
        if (!selectedConversation) return;
        try {
            const token = localStorage.getItem('token');
            await clienteAxios.put(`/sales/handoff/${selectedConversation.sale_id}/reanudar-ia`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setNeedsHumanAttention(false);
        } catch (error) {
            console.error('Error al reanudar IA:', error);
        }
    };

    const handleDerivarHumano = async () => {
        if (!selectedConversation) return;
        try {
            const token = localStorage.getItem('token');
            await clienteAxios.put(`/sales/handoff/${selectedConversation.sale_id}/derivar-humano`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setNeedsHumanAttention(true);
        } catch (error) {
            console.error('Error al derivar:', error);
        }
    };

    return (
        <Box sx={{ display: 'flex', position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, overflow: 'hidden', bgcolor: 'background.default' }}>
            
            {/* COLUMNA 1: LISTADO DE COMPRAS / VENTAS */}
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
                {/* Banner de error de autenticación ML */}

                {/* Cabecera del Listado */}
                <Box sx={{ p: 2, pb: 1.5 }}>
                    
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

                    {/* Filtros rápidos */}
                    <Box sx={{ mt: 1.5, display: 'flex', gap: 1 }}>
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
                </Box>

                <Divider />

                {/* Lista Scrollable */}
                <List sx={{ p: 0, overflowY: 'auto', flexGrow: 1 }}>
                    {loadingSales ? (
                        <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
                            <CircularProgress size={24} />
                        </Box>
                    ) : filteredConversations.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <Typography color="text.secondary" variant="body2">
                                No se encontraron ventas.
                            </Typography>
                        </Box>
                    ) : (
                        filteredConversations.map((conv) => {
                            const isSelected = selectedConversation?.id === conv.id;
                            
                            return (
                                    <ListItemButton
                                        key={conv.id}
                                        selected={isSelected}
                                        onClick={() => setSelectedConversation(conv)}
                                        sx={{
                                            py: 2,
                                            px: 2.5,
                                            mx: 1,
                                            my: 0.5,
                                            borderRadius: 2,
                                            borderLeft: '4px solid',
                                            borderLeftColor: isSelected ? 'primary.main' : conv._status === 'pending' ? 'error.main' : 'transparent',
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
                                        {/* Fila 1: Nickname, chip pendiente y fecha */}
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
                                                    {conv.buyer?.nickname?.charAt(0).toUpperCase() || 'C'}
                                                </Avatar>
                                                <Typography variant="subtitle2" noWrap sx={{ fontWeight: conv._status === 'pending' ? 700 : 600 }}>
                                                    {conv.buyer?.nickname || 'Comprador'}
                                                </Typography>
                                                {conv._status === 'pending' && (
                                                    <Chip
                                                        label="Pendiente"
                                                        size="small"
                                                        color="error"
                                                        sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700, flexShrink: 0 }}
                                                    />
                                                )}
                                            </Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0, ml: 1 }}>
                                                {conv._status === 'pending' ? formatRelativeTime(conv.date_created) : formatChatTime(conv.date_created)}
                                            </Typography>
                                        </Box>

                                        {/* Fila 2: Producto */}
                                        <Typography variant="body2" color="text.disabled" noWrap sx={{ mb: 0.5 }}>
                                            {conv.item?.title || 'Producto'}
                                        </Typography>

                                        {/* Último mensaje */}
                                        {lastMessagePreview[conv.sale_id]?.text && (
                                            <Typography variant="body2" color="text.primary" noWrap sx={{ mb: 0.5, fontSize: '0.8rem' }}>
                                                {lastMessagePreview[conv.sale_id].dir === 'in' ? '← ' : '→ '}
                                                {lastMessagePreview[conv.sale_id].text}
                                            </Typography>
                                        )}

                                        {/* Fila 3: Sale ID */}
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                            <Typography
                                                variant="caption"
                                                color="text.disabled"
                                                sx={{ fontFamily: 'monospace', cursor: 'pointer', '&:hover': { color: 'text.secondary' } }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigator.clipboard.writeText(String(conv.sale_id));
                                                    setCopiedSaleId(conv.sale_id);
                                                    setTimeout(() => setCopiedSaleId(null), 2000);
                                                }}
                                                title="Click para copiar al portapapeles"
                                            >
                                                Venta ML: {conv.sale_id}
                                            </Typography>
                                            {copiedSaleId === conv.sale_id ? (
                                                <CheckIcon sx={{ fontSize: 12, color: 'success.main' }} />
                                            ) : (
                                                <ContentCopyIcon sx={{ fontSize: 11, color: 'text.disabled', opacity: 0.5 }} />
                                            )}
                                        </Box>

                                        {/* Fila 4: Estado */}
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                                            {conv._status === 'pending' ? (
                                                <Chip label="Pendiente de respuesta" size="small" color="error"
                                                    sx={{ height: 20, fontSize: '0.62rem', fontWeight: 600 }} />
                                            ) : (
                                                <Chip label="Respondida" size="small"
                                                    sx={{ height: 20, fontSize: '0.62rem', fontWeight: 600, bgcolor: 'success.main', color: '#fff' }} />
                                            )}
                                        </Box>
                                        {/* Chips de estado de conversación y sentimiento */}
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.3, mt: 0.3 }}>
                                            {conv.estado_conversacion === 'activa' && (
                                                <Chip label="Activa" size="small" color="info" sx={{ height: 18, fontSize: '0.58rem' }} />
                                            )}
                                            {conv.estado_conversacion === 'cerrada' && (
                                                <Chip label="Cerrada" size="small" sx={{ height: 18, fontSize: '0.58rem', bgcolor: 'success.main', color: '#fff' }} />
                                            )}
                                            {conv.estado_conversacion === 'needs_human' && (
                                                <Chip label="Requiere atención" size="small" color="error" sx={{ height: 18, fontSize: '0.58rem' }} />
                                            )}
                                            {conv.estado_conversacion === 'bloqueada' && (
                                                <Chip label="Bloqueada" size="small" sx={{ height: 18, fontSize: '0.58rem', bgcolor: 'grey.600', color: '#fff' }} />
                                            )}
                                            {conv.last_sentiment === 'ENOJADO' && (
                                                <Chip label="ENOJADO" size="small" color="warning" sx={{ height: 18, fontSize: '0.58rem' }} />
                                            )}
                                            {conv.claim_id && (
                                                <Chip
                                                    icon={<WarningAmberIcon sx={{ fontSize: 10 }} />}
                                                    label="Reclamo"
                                                    size="small"
                                                    color="error"
                                                    variant="outlined"
                                                    sx={{ height: 18, fontSize: '0.58rem' }}
                                                />
                                            )}
                                            {conv.ultimo_adjunto_procesado?.tiene_adjuntos && (
                                                <Chip icon={<AttachFileIcon sx={{ fontSize: 10 }} />} label="Adjunto" size="small" color="secondary" variant="outlined" sx={{ height: 18, fontSize: '0.58rem' }} />
                                            )}
                                        </Box>
                                    </ListItemButton>
                            );
                        })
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
                        {/* Cabecera del Chat con producto integrado */}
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
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}>
                                <IconButton size="small" onClick={() => setSelectedConversation(null)} sx={{ display: { xs: 'flex', md: 'none' } }}>
                                    <ArrowBackIcon />
                                </IconButton>
                                <Avatar sx={{ bgcolor: getAvatarColor(), color: 'text.secondary' }}>
                                    {selectedConversation.buyer?.nickname?.charAt(0).toUpperCase() || 'C'}
                                </Avatar>
                                <Box sx={{ minWidth: 0, flex: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="subtitle1" fontWeight={700} noWrap>
                                        {selectedConversation.buyer?.nickname || 'Comprador'}
                                    </Typography>
                                    {selectedConversation.claim_id && (
                                        <Chip
                                            icon={<WarningAmberIcon sx={{ fontSize: 12 }} />}
                                            label="Reclamo activo"
                                            size="small"
                                            color="error"
                                            variant="outlined"
                                            sx={{ height: 20, fontSize: '0.62rem', flexShrink: 0 }}
                                        />
                                    )}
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

                        {/* Banner IA pendiente */}
                        {iaPending && (
                            <Alert severity="info" sx={{ borderRadius: 0 }}
                                action={
                                    <Button size="small" color="inherit" onClick={handleCancelarIA}>
                                        Cancelar y responder yo
                                    </Button>
                                }
                            >
                                IA preparando respuesta... {segundosRestantes > 0 && `(${segundosRestantes}s)`}
                            </Alert>
                        )}

                        {/* Banner de handoff */}
                        {needsHumanAttention && (
                            <Alert severity="warning" sx={{ borderRadius: 0 }}
                                action={
                                    <Button color="inherit" size="small" onClick={handleReanudarIA}>
                                        Reanudar IA
                                    </Button>
                                }
                            >
                                Esta conversación fue derivada a atención humana. La IA no responderá hasta que se reactive.
                            </Alert>
                        )}

                        {/* Banner de conversacion bloqueada */}
                        {conversationStatus?.status === 'blocked' && (
                            <Alert severity="warning" icon={<WarningAmberIcon />} sx={{ borderRadius: 0, '& .MuiAlert-message': { flex: 1 } }}>
                                <Typography variant="body2" fontWeight={600}>
                                    Conversación bloqueada
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {(() => {
                                        const TRADUCCIONES_BLOQUEO = {
                                            'blocked_by_mediation': 'Mediación en proceso',
                                            'blocked_by_buyer': 'Comprador bloqueó la conversación',
                                            'blocked_by_time': 'Tiempo de respuesta expirado',
                                            'blocked_by_claim_change_open': 'Cambio de producto en proceso',
                                            'blocked_by_claim_change_closed': 'Cambio de producto cerrado',
                                            'blocked_by_refund': 'Reembolso realizado',
                                            'blocked_by_cancelled_order': 'Venta cancelada',
                                            'blocked_by_fulfillment': 'Venta Full (aún no entregada)',
                                            'blocked_by_payment': 'Pago pendiente',
                                        };
                                        const substatus = conversationStatus.substatus || selectedConversation?.blocked_substatus;
                                        if (substatus) {
                                            const traduccion = TRADUCCIONES_BLOQUEO[substatus];
                                            return `Motivo: ${traduccion || substatus.replace(/_/g, ' ')}`;
                                        }
                                        return 'No se pueden enviar mensajes en este momento.';
                                    })()}
                                </Typography>
                            </Alert>
                        )}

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
                            {/* Mostrar Cargando Mensajes */}
                            {loadingMessages ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                    <CircularProgress size={28} />
                                </Box>
                            ) : messages.length === 0 ? (
                                <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                    <ForumIcon sx={{ fontSize: 48, opacity: 0.2 }} />
                                    <Typography color="text.secondary" variant="body2">
                                        Aún no hay mensajes en esta venta.
                                    </Typography>
                                    <Typography color="text.secondary" variant="caption">
                                        Como vendedor, podes iniciar el contacto con el comprador.
                                    </Typography>
                                </Box>
                            ) : (
                                /* Renderizar Mensajes */
                                messages.reduce((acc, msg, index) => {
                                    const msgDate = getMsgDate(msg);
                                    const dayLabel = msgDate ? formatDateLabel(msgDate) : '';
                                    const prevMsg = index > 0 ? messages[index - 1] : null;
                                    const prevDay = prevMsg ? formatDateLabel(getMsgDate(prevMsg)) : '';
                                    const isOutgoing = String(msg.from?.user_id) === String(sellerId);

                                    // Insertar separador de día si cambió
                                    if (dayLabel && dayLabel !== prevDay) {
                                        acc.push(
                                            <Box key={`date_${index}`} sx={{ display: 'flex', justifyContent: 'center', my: 1.5 }}>
                                                <Chip
                                                    label={dayLabel}
                                                    size="small"
                                                    sx={{
                                                        fontSize: '0.7rem',
                                                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                                                        color: 'text.secondary',
                                                        fontWeight: 500,
                                                        height: 24
                                                    }}
                                                />
                                            </Box>
                                        );
                                    }

                                    acc.push(
                                        <Box
                                            key={msg.id || index}
                                            sx={{
                                                display: 'flex',
                                                justifyContent: isOutgoing ? 'flex-end' : 'flex-start',
                                                mb: 1
                                            }}
                                        >
                                            <Box sx={{
                                                display: 'flex',
                                                gap: 1,
                                                maxWidth: { xs: '90%', md: '80%' },
                                                flexDirection: isOutgoing ? 'row-reverse' : 'row'
                                            }}>
                                                <Avatar
                                                    sx={{
                                                        width: 32,
                                                        height: 32,
                                                        fontSize: '0.85rem',
                                                        bgcolor: isOutgoing
                                                            ? alpha(theme.palette.primary.main, 0.2)
                                                            : getAvatarColor(),
                                                        mt: 0.5
                                                    }}
                                                >
                                                    {isOutgoing ? 'V' : (selectedConversation.buyer?.nickname?.charAt(0).toUpperCase() || 'C')}
                                                </Avatar>
                                                <Box>
                                                    <Paper sx={{
                                                        p: 2,
                                                        bgcolor: isOutgoing
                                                            ? (theme.palette.mode === 'dark' ? '#2A2A2E' : '#E8E8E8')
                                                            : (theme.palette.mode === 'dark' ? '#27272A' : '#FFFFFF'),
                                                        color: 'text.primary',
                                                        borderRadius: isOutgoing ? '16px 0px 16px 16px' : '0px 16px 16px 16px',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                                        border: isOutgoing ? 'none' : '1px solid',
                                                        borderColor: 'divider'
                                                    }}>
                                                        {msg.message_attachments?.map((att, i) => {
                                                            const attId = typeof att === 'string' ? att : att.id || att.filename;
                                                            if (!attId) return null;
                                                            const name = typeof att === 'string' ? att.split('/').pop() : (att.filename || attId);
                                                            const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(name);
                                                            const isPdf = /\.pdf$/i.test(name);
                                                            const sId = usuario.mercadolibre?.user?.user_id;
                                                            const siteId = usuario.mercadolibre?.user?.site_id || 'MLU';
                                                            const attUrl = `${import.meta.env.VITE_BACKEND_URL}/api/sales/attachments/${attId}?seller_id=${sId}&site_id=${siteId}`;
                                                            return (
                                                                <Box key={i} sx={{ mb: msg.text ? 1 : 0 }}>
                                                                    {isImage ? (
                                                                        <Box
                                                                            component="img"
                                                                            src={attUrl}
                                                                            alt={name}
                                                                            sx={{ maxWidth: 200, maxHeight: 200, borderRadius: 1, cursor: 'pointer' }}
                                                                            onClick={() => window.open(attUrl, '_blank')}
                                                                        />
                                                                    ) : isPdf ? (
                                                                        <Box
                                                                            sx={{ width: 220, height: 280, border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden', cursor: 'pointer' }}
                                                                            onClick={() => window.open(attUrl, '_blank')}
                                                                        >
                                                                            <Box
                                                                                component="iframe"
                                                                                src={`${attUrl}#toolbar=0`}
                                                                                title={name}
                                                                                sx={{ width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }}
                                                                            />
                                                                        </Box>
                                                                    ) : (
                                                                        <Chip
                                                                            icon={<DescriptionIcon />}
                                                                            label={name}
                                                                            size="small"
                                                                            component="a"
                                                                            href={attUrl}
                                                                            target="_blank"
                                                                            clickable
                                                                        />
                                                                    )}
                                                                </Box>
                                                            );
                                                        })}
                                                        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                                                            {msg.text}
                                                        </Typography>
                                                    </Paper>
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        sx={{
                                                            mt: 0.5,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 0.3,
                                                            justifyContent: isOutgoing ? 'flex-end' : 'flex-start',
                                                            mx: 1
                                                        }}
                                                    >
                                                        {formatChatTime(getMsgDate(msg))}
                                                        {isOutgoing && (
                                                            msg.message_date?.read ? (
                                                                <DoneAllIcon sx={{ fontSize: 14, color: 'primary.main' }} />
                                                            ) : (
                                                                <DoneIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                                                            )
                                                        )}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    );
                                    return acc;
                                }, [])
                            )}

                            <div ref={messagesEndRef} />
                        </Box>

                        <Divider />

                        {/* Área de Envío */}
                        <Paper elevation={0} sx={{ 
                            p: 2, 
                            border: '1px solid',
                            borderTop: 'none',
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                            borderRadius: '0 0 8px 8px',
                        }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                <TextField
                                    placeholder={conversationStatus?.status === 'blocked' ? 'La conversacion esta bloqueada' : 'Escribe tu mensaje post-venta aqui...'}
                                    multiline
                                    minRows={2}
                                    maxRows={5}
                                    fullWidth
                                    variant="outlined"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    disabled={isSending || conversationStatus?.status === 'blocked'}
                                    inputProps={{ maxLength: 350 }}
                                    sx={{ 
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            bgcolor: theme.palette.mode === 'dark' ? '#1E1E1E' : '#FFFFFF',
                                        }
                                    }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 0.5 }}>
                                    <Typography variant="caption" color={replyText.length > 330 ? 'error.main' : 'text.secondary'}>
                                        {replyText.length}/350
                                    </Typography>
                                </Box>
                                {/* Adjuntos pendientes */}
                                {pendingAttachments.length > 0 && (
                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                        {pendingAttachments.map(att => (
                                            <Chip
                                                key={att.name}
                                                label={att.name}
                                                size="small"
                                                onDelete={() => handleRemoveAttachment(att.name)}
                                                icon={att.name.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? <ImageIcon /> : <DescriptionIcon />}
                                                sx={{ maxWidth: 200 }}
                                            />
                                        ))}
                                    </Box>
                                )}
                                {/* File input oculto */}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    accept=".jpg,.jpeg,.png,.pdf,.txt"
                                    style={{ display: 'none' }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                    <Tooltip title="Adjuntar archivo (JPG, PNG, PDF, TXT - máx 25MB)">
                                        <IconButton
                                            size="small"
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={isSending || uploadingFile}
                                            color="inherit"
                                        >
                                            {uploadingFile ? <CircularProgress size={18} /> : <AttachFileIcon fontSize="small" />}
                                        </IconButton>
                                    </Tooltip>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={handleSendMessage}
                                        disabled={(!replyText.trim() && pendingAttachments.length === 0) || isSending || conversationStatus?.status === 'blocked'}
                                        endIcon={isSending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                                        sx={{ px: 3, py: 1 }}
                                    >
                                        {isSending ? 'Enviando...' : 'Enviar Mensaje'}
                                    </Button>
                                </Box>
                            </Box>
                        </Paper>
                    </>
                ) : (
                    // Estado vacío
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
                            Selecciona una Venta
                        </Typography>
                        <Typography variant="body2" color="text.secondary" align="center" sx={{ maxWidth: 300, mt: 1 }}>
                            Elige una conversación del listado de la izquierda. Solo se muestran ventas con mensajes enviados o recibidos.
                        </Typography>
                    </Box>
                )}
            </Box>

            {/* COLUMNA 3: DETALLES DE LA VENTA (DERECHA) */}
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
                            Detalles de la Venta
                        </Typography>
                    </Box>

                    {/* Informacion del Producto */}
                    <Paper variant="outlined" sx={{ p: 2, mx: 1.5, mt: 1.5, borderRadius: 2, bgcolor: 'background.paper' }}>
                        <Typography variant="overline" color="text.secondary" display="block" sx={{ mb: 1, fontSize: '0.65rem', letterSpacing: '0.08em' }}>
                            Producto
                        </Typography>
                        {(selectedConversation.item?.secure_thumbnail || selectedConversation.sales[0]?.item?.secure_thumbnail) && (
                            <Box 
                                component="img"
                                src={(selectedConversation.item.secure_thumbnail || selectedConversation.sales[0]?.item?.secure_thumbnail).replace(/^http:\/\//, 'https://')} 
                                alt=""
                                sx={{ width: '100%', maxHeight: 100, borderRadius: 1, objectFit: 'contain', mb: 1.5, bgcolor: 'background.default' }}
                            />
                        )}
                        <Typography variant="subtitle2" fontWeight={600} fontSize="0.8rem" sx={{ wordBreak: 'break-word' }}>
                            {selectedConversation.item?.title || 'Producto'}
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3, mt: 0.5 }}>
                            {selectedConversation.sales[0] && (
                                <>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption" color="text.secondary">Precio:</Typography>
                                        <Typography variant="caption" fontWeight={600}>
                                            {selectedConversation.sales[0].item?.currency_id || ''} {selectedConversation.sales[0].item?.price || selectedConversation.item?.price || '-'}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption" color="text.secondary">Cantidad:</Typography>
                                        <Typography variant="caption">{selectedConversation.sales[0].item?.quantity || selectedConversation.item?.quantity || '-'}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption" color="text.secondary">Total pagado:</Typography>
                                        <Typography variant="caption" fontWeight={600}>
                                            {selectedConversation.sales[0].payment?.currency_id || ''} {selectedConversation.sales[0].payment?.total_paid_amount || '-'}
                                        </Typography>
                                    </Box>
                                </>
                            )}
                        </Box>
                        {selectedConversation.item?.permalink && (
                            <Link 
                                href={selectedConversation.item.permalink} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                color="primary" 
                                underline="hover"
                                variant="caption"
                                sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, mt: 0.5 }}
                            >
                                Ver en MercadoLibre
                                <LaunchIcon sx={{ fontSize: 10 }} />
                            </Link>
                        )}
                    </Paper>

                    {/* Información del Cliente */}
                    <Paper variant="outlined" sx={{ p: 2, mx: 1.5, mt: 1.5, borderRadius: 2, bgcolor: 'background.paper' }}>
                        <Typography variant="overline" color="text.secondary" display="block" sx={{ mb: 1, fontSize: '0.65rem', letterSpacing: '0.08em' }}>
                            Comprador
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                            <Avatar sx={{ width: 36, height: 36, fontSize: '0.95rem', bgcolor: getAvatarColor(), color: 'text.secondary' }}>
                                {selectedConversation.buyer?.nickname?.charAt(0).toUpperCase() || 'C'}
                            </Avatar>
                            <Box sx={{ minWidth: 0 }}>
                                <Typography variant="subtitle2" fontWeight={700} noWrap fontSize="0.82rem">
                                    {selectedConversation.buyer?.first_name 
                                        ? `${selectedConversation.buyer.first_name} ${selectedConversation.buyer.last_name}` 
                                        : (selectedConversation.buyer?.nickname || 'Comprador')}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Typography variant="caption" color="text.secondary" noWrap>
                                        Nick: {selectedConversation.buyer?.nickname}
                                    </Typography>
                                    {selectedConversation.buyer?.permalink && (
                                        <Link
                                            href={selectedConversation.buyer.permalink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            underline="hover"
                                            color="inherit"
                                            sx={{ display: 'inline-flex', alignItems: 'center' }}
                                        >
                                            <LaunchIcon sx={{ fontSize: 12, color: 'text.secondary' }} />
                                        </Link>
                                    )}
                                </Box>
                            </Box>
                        </Box>
                        
                        {selectedConversation.buyer?.email && (
                            <Typography variant="caption" color="text.secondary" display="block">
                                <strong>Email:</strong> {selectedConversation.buyer.email}
                            </Typography>
                        )}
                        {selectedConversation.buyer?.phone && (
                            <Typography variant="caption" color="text.secondary" display="block">
                                <strong>Teléfono:</strong> {selectedConversation.buyer.phone}
                            </Typography>
                        )}

                        {selectedConversation.buyer?.address?.city && (
                            <Box sx={{ mt: 1, pl: 1, borderLeft: '2px solid', borderColor: 'divider' }}>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    <strong>Dirección de entrega:</strong>
                                </Typography>
                                <Typography variant="caption" display="block">
                                    {selectedConversation.buyer.address.address_line}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    {selectedConversation.buyer.address.city}, {selectedConversation.buyer.address.state} (CP {selectedConversation.buyer.address.zip_code})
                                </Typography>
                            </Box>
                        )}
                    </Paper>

                    {/* Información del Envío y Pago */}
                    <Paper variant="outlined" sx={{ p: 2, mx: 1.5, mt: 1.5, borderRadius: 2, bgcolor: 'background.paper' }}>
                        {/* Estado del Envío */}
                        <Box sx={{ mb: 1.5 }}>
                            <Typography variant="overline" color="text.secondary" display="block" sx={{ mb: 0.75, display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.65rem', letterSpacing: '0.08em' }}>
                                <LocalShippingIcon sx={{ fontSize: 13 }} /> Envío
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Modo:</Typography>
                                    <Typography variant="caption" sx={{ textTransform: 'capitalize' }}>{selectedConversation.sales[0]?.shipping?.shipping_mode || '-'}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Estado:</Typography>
                                    <Chip 
                                        label={selectedConversation.sales[0]?.shipping?.status || 'No disponible'} 
                                        size="small" 
                                        color={selectedConversation.sales[0]?.shipping?.status === 'delivered' ? 'info' : 'warning'}
                                        sx={{ height: 16, fontSize: '0.6rem', fontWeight: 600 }}
                                    />
                                </Box>
                                {selectedConversation.sales[0]?.shipping?.tracking_number && (
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption" color="text.secondary">Seguimiento:</Typography>
                                        <Typography variant="caption" fontWeight={600}>{selectedConversation.sales[0].shipping.tracking_number}</Typography>
                                    </Box>
                                )}
                            </Box>
                        </Box>

                        {/* Estado del Pago */}
                        <Box>
                            <Typography variant="overline" color="text.secondary" display="block" sx={{ mb: 0.75, display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.65rem', letterSpacing: '0.08em' }}>
                                <PaymentIcon sx={{ fontSize: 13 }} /> Pago
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Monto pagado:</Typography>
                                    <Typography variant="caption" fontWeight={600}>{selectedConversation.sales[0]?.payment?.currency_id} {selectedConversation.sales[0]?.payment?.total_paid_amount}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Método:</Typography>
                                    <Typography variant="caption" sx={{ textTransform: 'capitalize' }}>{selectedConversation.sales[0]?.payment?.payment_method_id || '-'}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Estado pago:</Typography>
                                    <Chip 
                                        label={selectedConversation.sales[0]?.payment?.status || 'No disponible'} 
                                        size="small" 
                                        color={selectedConversation.sales[0]?.payment?.status === 'approved' ? 'info' : 'error'}
                                        sx={{ height: 16, fontSize: '0.6rem', fontWeight: 600 }}
                                    />
                                </Box>
                            </Box>
                        </Box>

                        {selectedConversation.timeline?.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                                <Divider sx={{ mb: 1.5 }} />
                                <Typography variant="overline" color="text.secondary" display="block" sx={{ mb: 1, fontSize: '0.65rem', letterSpacing: '0.08em' }}>
                                    Línea de Tiempo
                                </Typography>
                                <Box sx={{ pl: 0.5 }}>
                                    {selectedConversation.timeline.slice(-15).reverse().map((evento, i) => {
                                        const dotBg =
                                            evento.tipo === 'handoff' || evento.tipo === 'mensajeria_bloqueada' ? '#d32f2f' :
                                            evento.tipo === 'respuesta_ia' ? '#0288d1' :
                                            evento.tipo === 'respuesta_manual' ? '#2e7d32' :
                                            evento.sentimiento === 'ENOJADO' ? '#d32f2f' :
                                            evento.sentimiento === 'INSATISFECHO' ? '#ed6c02' : '#757575';
                                        return (
                                            <Box key={i} sx={{ display: 'flex', mb: 0.5, alignItems: 'flex-start' }}>
                                                <Box sx={{ position: 'relative', mr: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                    <Box sx={{
                                                        width: 10, height: 10, borderRadius: '50%',
                                                        bgcolor: dotBg, flexShrink: 0, mt: 0.3
                                                    }} />
                                                    {i < Math.min(selectedConversation.timeline.length - 1, 14) && (
                                                        <Box sx={{ width: 2, flex: 1, bgcolor: 'divider', my: -0.2, minHeight: 16 }} />
                                                    )}
                                                </Box>
                                                <Box>
                                                    <Typography variant="body2" sx={{ fontSize: '0.68rem', lineHeight: 1.3 }}>
                                                        {evento.resumen}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>
                                                        {new Date(evento.timestamp).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Box>
                        )}
                    </Paper>
                </Box>
            )}
        </Box>
    );
};

export default MensajesPostVenta;
