import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useUsuario from '../hooks/useUsuario';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import {
    Box, Typography, Chip, Button, Dialog, DialogTitle, DialogContent,
    DialogActions, Tabs, Tab, Container, Paper, TextField, IconButton,
    CircularProgress, useTheme, Tooltip
} from '@mui/material';
import LaunchIcon from '@mui/icons-material/Launch';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TimelineIcon from '@mui/icons-material/Timeline';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import BuildIcon from '@mui/icons-material/Build';
import ChatIcon from '@mui/icons-material/Chat';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CancelIcon from '@mui/icons-material/Cancel';
import PaymentsIcon from '@mui/icons-material/Payments';
import AssignmentReturnIcon from '@mui/icons-material/AssignmentReturn';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import BlockIcon from '@mui/icons-material/Block';
import RefreshIcon from '@mui/icons-material/Refresh';
import clienteAxios from '../config/axios';
import { io } from 'socket.io-client';
import useResincronizar from '../hooks/useResincronizar';

const ICONOS_TIMELINE = {
    ia_pensamiento: { icon: <SmartToyIcon sx={{ fontSize: 14 }} />, color: '#7c3aed' },
    ia_herramienta: { icon: <BuildIcon sx={{ fontSize: 14 }} />, color: '#2563eb' },
    ia_pendiente: { icon: <SmartToyIcon sx={{ fontSize: 14 }} />, color: '#d97706' },
    ia_ejecutada: { icon: <SmartToyIcon sx={{ fontSize: 14 }} />, color: '#059669' },
    ia_cancelada: { icon: <SmartToyIcon sx={{ fontSize: 14 }} />, color: '#dc2626' },
    mensaje_recibido: { icon: <ChatIcon sx={{ fontSize: 14 }} />, color: '#6b7280' },
    respuesta_ia: { icon: <SmartToyIcon sx={{ fontSize: 14 }} />, color: '#2563eb' },
    respuesta_manual: { icon: <ChatIcon sx={{ fontSize: 14 }} />, color: '#059669' },
    reclamo_abierto: { icon: <ReportProblemIcon sx={{ fontSize: 14 }} />, color: '#dc2626' },
    reclamo_cerrado: { icon: <CheckCircleIcon sx={{ fontSize: 14 }} />, color: '#059669' },
    devolucion_iniciada: { icon: <LocalShippingIcon sx={{ fontSize: 14 }} />, color: '#d97706' },
    devolucion_entregada: { icon: <CheckCircleIcon sx={{ fontSize: 14 }} />, color: '#059669' },
    handoff: { icon: <WarningIcon sx={{ fontSize: 14 }} />, color: '#dc2626' },
    cierre: { icon: <CheckCircleIcon sx={{ fontSize: 14 }} />, color: '#6b7280' },
    reapertura: { icon: <LaunchIcon sx={{ fontSize: 14 }} />, color: '#2563eb' },
    evidencia_enviada: { icon: <AttachFileIcon sx={{ fontSize: 14 }} />, color: '#2563eb' },
    mensajeria_bloqueada: { icon: <WarningIcon sx={{ fontSize: 14 }} />, color: '#dc2626' },
    adjunto_recibido: { icon: <AttachFileIcon sx={{ fontSize: 14 }} />, color: '#6b7280' },
};

const etiquetaTimeline = (tipo) => {
    const map = {
        ia_pensamiento: 'IA pensando',
        ia_herramienta: 'IA consultó',
        ia_pendiente: 'Pendiente',
        ia_ejecutada: 'IA ejecutó',
        ia_cancelada: 'Cancelado',
        mensaje_recibido: 'Mensaje recibido',
        respuesta_ia: 'IA respondió',
        respuesta_manual: 'Respuesta manual',
        reclamo_abierto: 'Reclamo abierto',
        reclamo_cerrado: 'Reclamo cerrado',
        devolucion_iniciada: 'Devolución iniciada',
        devolucion_entregada: 'Devolución entregada',
        handoff: 'Derivado a humano',
        cierre: 'Conversación cerrada',
        reapertura: 'Reabierta',
        evidencia_enviada: 'Evidencia enviada',
        mensajeria_bloqueada: 'Mensajería bloqueada',
        adjunto_recibido: 'Adjunto recibido',
    };
    return map[tipo] || tipo;
};

const estadoVisualTimeline = (tipo) => {
    if (tipo === 'ia_pendiente') return 'pendiente';
    if (['ia_ejecutada', 'ia_cancelada', 'cierre', 'reclamo_cerrado', 'devolucion_entregada',
         'respuesta_ia', 'respuesta_manual', 'evidencia_enviada'].includes(tipo)) return 'completado';
    return 'activo';
};

const MostrarReclamos = () => {
    const { usuario } = useUsuario();
    const { claim_id: paramClaimId } = useParams();
    const navigate = useNavigate();
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [selectedClaim, setSelectedClaim] = useState(null);
    const [verDetalle, setVerDetalle] = useState(false);
    const [claimMessages, setClaimMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [nuevoMensaje, setNuevoMensaje] = useState('');
    const [enviandoMensaje, setEnviandoMensaje] = useState(false);
    const [subiendoEvidencia, setSubiendoEvidencia] = useState(false);
    const messagesEndRef = useRef(null);
    const [returnDetail, setReturnDetail] = useState(null);
    const [revisionMessage, setRevisionMessage] = useState('');
    const [selectedReason, setSelectedReason] = useState('');
    const [reasons, setReasons] = useState([]);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [mostrarConversacion, setMostrarConversacion] = useState(false);
    const [postSaleMessages, setPostSaleMessages] = useState([]);
    const [loadingPostSale, setLoadingPostSale] = useState(false);
    const [saleTimeline, setSaleTimeline] = useState([]);
    const sellerId = usuario.mercadolibre?.user?.user_id;
    const token = localStorage.getItem('token');
    const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
    const theme = useTheme();

    const fetchClaims = async (silent = false) => {
        if (!sellerId) return;
        if (!silent) setLoading(true);
        try {
            const { data } = await clienteAxios.get(`/claims/${sellerId}`, { headers: authHeaders });
            setClaims(Array.isArray(data) ? data : []);
        } catch (e) { console.error(e); }
        if (!silent) setLoading(false);
    };

    // Con el detalle abierto refresca solo mensajes y timeline: recargar la lista
    // reabriría el reclamo y borraría el mensaje que se esté escribiendo.
    const claimAbiertoRef = useRef(null);
    claimAbiertoRef.current = verDetalle ? selectedClaim?.claim_id : null;
    const vincularSocket = useResincronizar(async () => {
        if (!sellerId) return;
        if (!verDetalle || !selectedClaim) {
            fetchClaims(true);
            return;
        }
        const claimId = selectedClaim.claim_id;
        const [msgRes, timelineRes] = await Promise.allSettled([
            clienteAxios.get(`/claims/${sellerId}/${claimId}/messages`, { headers: authHeaders }),
            selectedClaim.sale_id
                ? clienteAxios.get(`/sales/timeline/${selectedClaim.sale_id}`, { headers: authHeaders })
                : Promise.reject(new Error('sin venta asociada'))
        ]);
        if (claimAbiertoRef.current !== claimId) return; // se abrió otro reclamo mientras cargaba
        if (msgRes.status === 'fulfilled') {
            const data = msgRes.value.data;
            setClaimMessages(Array.isArray(data) ? data : data?.messages || []);
        }
        if (timelineRes.status === 'fulfilled' && Array.isArray(timelineRes.value.data)) {
            setSaleTimeline(timelineRes.value.data);
        }
    });

    const handleSyncReclamos = async () => {
        if (!sellerId) return;
        setLoading(true);
        try {
            const { data } = await clienteAxios.post(`/claims/${sellerId}/sync`, {}, { headers: authHeaders });
            const mensaje = `Sincronización completada: ${data.sincronizados} reclamo(s) nuevo(s)/actualizado(s) de ${data.total || 0}.`;
            alert(data.error ? `${mensaje}\nError: ${data.error}` : mensaje);
            fetchClaims();
        } catch (e) {
            alert('Error al sincronizar: ' + (e.response?.data?.message || e.message));
        }
        setLoading(false);
    };

    useEffect(() => { fetchClaims(); }, [sellerId]);

    useEffect(() => {
        if (paramClaimId && claims.length > 0) {
            const claim = claims.find(c => String(c.claim_id) === paramClaimId);
            if (claim) handleOpenClaim(claim);
        }
    }, [paramClaimId, claims]);

    useEffect(() => {
        if (!sellerId || !verDetalle || !selectedClaim) return;
        const socketUrl = import.meta.env.VITE_BACKEND_URL || window.location.origin;
        const socket = io(socketUrl, { transports: ['websocket'], auth: { userId: usuario._id } });
        vincularSocket(socket);
        socket.on('ia-agente-evento', (data) => {
            if (data.claim_id === selectedClaim.claim_id) {
                setSaleTimeline(prev => [...prev, {
                    tipo: data.tipo,
                    timestamp: new Date(data.timestamp),
                    resumen: data.resumen || '',
                    sentimiento: data.sentimiento || null,
                    metadata: { tool: data.tool, args: data.args, result: data.result }
                }]);
            }
        });
        return () => socket.disconnect();
    }, [sellerId, verDetalle, selectedClaim?.claim_id]);

    const filteredClaims = useMemo(() => {
        if (tab === 0) return claims.filter(c => c.status === 'opened' && c.stage !== 'dispute');
        if (tab === 1) return claims.filter(c => c.status === 'closed');
        if (tab === 2) return claims.filter(c => c.stage === 'dispute');
        if (tab === 3) return claims.filter(c => c.type === 'change');
        if (tab === 4) return claims.filter(c => c.type === 'return');
        if (tab === 5) return claims.filter(c => c.pending_action != null);
        return claims;
    }, [claims, tab]);

    const handleOpenClaim = async (claim) => {
        setSelectedClaim(claim);
        setVerDetalle(true);
        navigate(`/app/reclamos/${claim.claim_id}`, { replace: true });
        setNuevoMensaje('');
        setMostrarConversacion(false);
        setPostSaleMessages([]);
        setSaleTimeline([]);
        setLoadingMessages(true);
        try {
            const { data: detalle } = await clienteAxios.get(`/claims/${sellerId}/${claim.claim_id}`, { headers: authHeaders });
            setSelectedClaim(detalle);
            const [msgRes, timelineRes] = await Promise.allSettled([
                clienteAxios.get(`/claims/${sellerId}/${claim.claim_id}/messages`, { headers: authHeaders }),
                detalle.sale_id ? clienteAxios.get(`/sales/timeline/${detalle.sale_id}`, { headers: authHeaders }) : Promise.resolve({ data: [] })
            ]);
            setClaimMessages(msgRes.status === 'fulfilled' ? (Array.isArray(msgRes.value.data) ? msgRes.value.data : msgRes.value.data?.messages || []) : []);
            if (timelineRes.status === 'fulfilled') {
                setSaleTimeline(Array.isArray(timelineRes.value.data) ? timelineRes.value.data : []);
            } else {
                console.warn('[timeline] falló:', timelineRes.reason?.response?.status, timelineRes.reason?.message);
                setSaleTimeline([]);
            }
        } catch (e) { console.error(e); }
        setLoadingMessages(false);
    };

    const handleVolver = () => {
        navigate('/app/reclamos', { replace: true });
        setVerDetalle(false);
        setSelectedClaim(null);
        fetchClaims(true);
    };

    const handleEnviarMensaje = async () => {
        if (!nuevoMensaje.trim() || !selectedClaim || !sellerId) return;
        setEnviandoMensaje(true);
        try {
            await clienteAxios.post(`/claims/${sellerId}/${selectedClaim.claim_id}/messages`, {
                text: nuevoMensaje.trim()
            }, { headers: authHeaders });
            setNuevoMensaje('');
            const { data } = await clienteAxios.get(`/claims/${sellerId}/${selectedClaim.claim_id}/messages`, { headers: authHeaders });
            setClaimMessages(Array.isArray(data) ? data : data.messages || []);
            setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        } catch (e) {
            alert('Error al enviar mensaje: ' + (e.response?.data?.message || e.message));
        }
        setEnviandoMensaje(false);
    };

    const handleSubirEvidencia = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !selectedClaim || !sellerId) return;
        setSubiendoEvidencia(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            await clienteAxios.post(`/claims/${sellerId}/${selectedClaim.claim_id}/evidences`, formData, {
                headers: { ...authHeaders, 'Content-Type': 'multipart/form-data' }
            });
            const { data } = await clienteAxios.get(`/claims/${sellerId}/${selectedClaim.claim_id}/messages`, { headers: authHeaders });
            setClaimMessages(Array.isArray(data) ? data : data.messages || []);
        } catch (e) {
            alert('Error al subir evidencia: ' + (e.response?.data?.message || e.message));
        }
        setSubiendoEvidencia(false);
        e.target.value = '';
    };

    const handleOpenReturn = async (claim) => {
        setSelectedClaim(claim);
        setReviewModalOpen(true);
        setLoadingDetail(true);
        setReturnDetail(null);
        setRevisionMessage('');
        setSelectedReason('');
        try {
            const [detailRes, reasonsRes] = await Promise.all([
                clienteAxios.get(`/returns/${claim.claim_id}?seller_id=${sellerId}`, { headers: authHeaders }),
                clienteAxios.get(`/returns/reasons/${claim.claim_id}?seller_id=${sellerId}`, { headers: authHeaders })
            ]);
            setReturnDetail(detailRes.data);
            setReasons(Array.isArray(reasonsRes.data) ? reasonsRes.data : reasonsRes.data?.reasons || []);
        } catch (e) { console.error(e); }
        setLoadingDetail(false);
    };

    const handleReview = async (status) => {
        if (!selectedClaim || !sellerId) return;
        const returnId = returnDetail?.id || returnDetail?.return_id;
        if (!returnId) return alert('No se encontró el ID de devolución');
        try {
            await clienteAxios.post(`/returns/review/${returnId}`, {
                seller_id: sellerId,
                status,
                reason_id: status === 'fail' ? selectedReason : undefined,
                message: status === 'fail' ? revisionMessage : undefined
            }, { headers: authHeaders });
            alert(status === 'ok' ? 'Devolución aprobada' : 'Falla reportada');
            setReviewModalOpen(false);
            fetchClaims();
        } catch (e) {
            alert('Error: ' + (e.response?.data?.message || e.message));
        }
    };

    const handleEjecutarPendiente = async () => {
        if (!selectedClaim || !sellerId) return;
        try {
            await clienteAxios.post(`/claims/${sellerId}/${selectedClaim.claim_id}/agent-execute`, {}, { headers: authHeaders });
            setSaleTimeline(prev => [...prev, {
                tipo: 'ia_ejecutada', timestamp: new Date(),
                resumen: 'Operador ejecutó la acción pendiente', sentimiento: null
            }]);
        } catch (e) {
            alert('Error: ' + (e.response?.data?.message || e.message));
        }
    };

    const handleCancelarPendiente = async () => {
        if (!selectedClaim || !sellerId) return;
        try {
            await clienteAxios.post(`/claims/${sellerId}/${selectedClaim.claim_id}/agent-cancel`, {}, { headers: authHeaders });
            setSaleTimeline(prev => [...prev, {
                tipo: 'ia_cancelada', timestamp: new Date(),
                resumen: 'Operador canceló la acción pendiente', sentimiento: null
            }]);
        } catch (e) {
            alert('Error: ' + (e.response?.data?.message || e.message));
        }
    };

    const handleRerunAgente = async () => {
        if (!selectedClaim || !sellerId) return;
        try {
            setSaleTimeline(prev => [...prev, {
                tipo: 'ia_pensamiento', timestamp: new Date(),
                resumen: 'Operador re-ejecutó el agente...', sentimiento: null
            }]);
            await clienteAxios.post(`/claims/${sellerId}/${selectedClaim.claim_id}/agent-rerun`, {}, { headers: authHeaders });
        } catch (e) {
            alert('Error: ' + (e.response?.data?.message || e.message));
        }
    };

    const handleToggleConversacion = async () => {
        if (mostrarConversacion) {
            setMostrarConversacion(false);
            return;
        }
        setMostrarConversacion(true);
        if (!selectedClaim?.sale_id || !sellerId) return;
        setLoadingPostSale(true);
        try {
            const { data } = await clienteAxios.get(`/sales/messages/${selectedClaim.sale_id}`, { headers: authHeaders });
            const msgs = data.messages || [];
            setPostSaleMessages(msgs.reverse());
        } catch (e) {
            setPostSaleMessages([]);
        }
        setLoadingPostSale(false);
    };

    const handleAction = async (accion) => {
        if (!selectedClaim || !sellerId) return;
        try {
            switch (accion) {
                case 'refund':
                    await clienteAxios.post(`/claims/${sellerId}/${selectedClaim.claim_id}/refund`, {}, { headers: authHeaders });
                    break;
                case 'allow_return':
                    await clienteAxios.post(`/claims/${sellerId}/${selectedClaim.claim_id}/allow-return`, {}, { headers: authHeaders });
                    break;
                case 'open_dispute':
                    await clienteAxios.post(`/claims/${sellerId}/${selectedClaim.claim_id}/open-dispute`, {}, { headers: authHeaders });
                    break;
                case 'allow_replace':
                    await clienteAxios.post(`/changes/${selectedClaim.claim_id}/allow-replace`, { seller_id: sellerId }, { headers: authHeaders });
                    break;
            }
            fetchClaims();
            handleVolver();
        } catch (e) {
            alert('Error: ' + (e.response?.data?.message || e.message));
        }
    };

    const stageColors = { claim: 'warning', dispute: 'error', recontact: 'info', stale: 'default', none: 'default' };
    const typeLabels = { mediations: 'Mediación', return: 'Devolución', fulfillment: 'Full', ml_case: 'Caso ML', cancel_sale: 'Cancelación', cancel_purchase: 'Cancel. Compra', change: 'Cambio', service: 'Servicio' };
    const iaActiva = usuario.config?.automatizacionReclamos?.enabled || false;

    // Moneda local del seller según la moneda de la venta o el sitio de ML
    const CURRENCY_SYMBOLS = { ARS: '$', USD: 'US$', UYU: '$U', BRL: 'R$', MXN: '$', COP: '$', CLP: '$', PEN: 'S/', EUR: '€', BOB: 'Bs', PYG: '₲' };
    const SITE_CURRENCY = { MLA: 'ARS', MLB: 'BRL', MLC: 'CLP', MCO: 'COP', MLM: 'MXN', MLU: 'UYU', MPE: 'PEN', MEC: 'USD' };
    const getMoneda = (claim) => {
        const cur = claim?._sale?.item?.currency_id
            || SITE_CURRENCY[claim?.site_id]
            || SITE_CURRENCY[usuario.mercadolibre?.user?.site_id]
            || 'ARS';
        return CURRENCY_SYMBOLS[cur] || `${cur} `;
    };

    // Acciones disponibles según ML (respondent.available_actions).
    // Si ML no trae la lista (datos incompletos o claims de prueba), no bloquea los botones.
    const accionesDisponibles = (claim) => {
        const available = claim?.players?.find(p => p.role === 'respondent')?.available_actions || [];
        const tieneInfo = available.length > 0;
        const puede = (nombres) => !tieneInfo || nombres.some(n => available.some(a => a.action === n));
        return { puede };
    };

    const reasonLabels = {
        PNR4001: 'No recibió el producto',
        PNR4002: 'Producto no entregado',
        PNR4005: 'No recibió - tracking muestra entregado',
        PDD4001: 'Producto no coincide con la publicación',
        PDD4002: 'Producto dañado/defectuoso',
        PDD4003: 'Producto incompleto',
        PDD4005: 'Producto no coincide - color/talle',
        CHG3001: 'Producto con falla de fábrica',
        CHG3002: 'Solicita cambio por otro modelo',
        CNL2001: 'Cancelación - arrepentimiento',
        CNL2002: 'Cancelación - no cumplió expectativas',
        MLC9001: 'Cobro duplicado',
        MLC9002: 'Cobro incorrecto',
        REASON_BUYER_REGRET: 'Arrepentimiento del comprador',
        REASON_DOESNT_FIT: 'No le quedó / talle incorrecto',
        REASON_CHANGED_MIND: 'Cambió de opinión',
        REASON_WRONG_SIZE: 'Talle incorrecto',
        REASON_WRONG_COLOR: 'Color incorrecto',
        REASON_DONT_LIKE_IT: 'No le gustó',
        REASON_FOUND_BETTER_PRICE: 'Encontró mejor precio',
        REASON_NOT_NEEDED: 'Ya no lo necesita',
    };
    const humanizarReason = (code) => reasonLabels[code] || code;

    const timelineUnificado = useMemo(() => {
        const items = [];
        claimMessages.forEach(msg => {
            items.push({
                tipo: 'mensaje_recibido',
                timestamp: msg.date_created ? new Date(msg.date_created) : new Date(),
                resumen: (msg.text || msg.message || '').substring(0, 120),
                actor: msg.from === 'seller' || msg.sender_role === 'seller' ? 'vendedor' : 'comprador',
                sentimiento: null,
            });
        });
        postSaleMessages.forEach(msg => {
            const esVendedor = String(msg.from?.user_id || msg.from) === String(sellerId);
            items.push({
                tipo: esVendedor ? 'respuesta_manual' : 'mensaje_recibido',
                timestamp: msg.message_date?.created ? new Date(msg.message_date.created) : new Date(),
                resumen: (msg.text || msg.message || '').substring(0, 120),
                actor: esVendedor ? 'vendedor' : 'comprador',
                sentimiento: null,
            });
        });
        saleTimeline.forEach(ev => {
            items.push({
                tipo: ev.tipo || 'evento',
                timestamp: ev.timestamp ? new Date(ev.timestamp) : new Date(),
                resumen: ev.resumen || '',
                actor: ev.actor || 'sistema',
                sentimiento: ev.sentimiento || null,
                metadata: ev.metadata || null,
            });
        });
        items.sort((a, b) => b.timestamp - a.timestamp);
        return items;
    }, [claimMessages, postSaleMessages, saleTimeline, sellerId]);

    const columns = useMemo(() => [
        {
            accessorKey: 'claim_id',
            header: 'ID Reclamo',
            size: 100,
            Cell: ({ cell }) => (
                <Typography variant="body2" component="span" sx={{ color: 'primary.main', textDecoration: 'underline', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
                    onClick={() => handleOpenClaim(cell.row.original)}>
                    {cell.getValue()} <LaunchIcon sx={{ fontSize: 12 }} />
                </Typography>
            )
        },
        {
            accessorKey: 'type',
            header: 'Tipo',
            size: 120,
            Cell: ({ cell }) => <Typography variant="body2">{typeLabels[cell.getValue()] || cell.getValue()}</Typography>
        },
        {
            accessorKey: 'reason_id',
            header: 'Motivo',
            size: 200,
            Cell: ({ cell }) => {
                const code = cell.getValue();
                const label = humanizarReason(code);
                return (
                    <Box>
                        <Typography variant="body2">{label}</Typography>
                        {label !== code && (
                            <Typography variant="caption" color="text.secondary">{code}</Typography>
                        )}
                    </Box>
                );
            }
        },
        {
            accessorKey: 'stage',
            header: 'Stage',
            size: 80,
            Cell: ({ cell }) => (
                <Chip label={cell.getValue()} size="small" color={stageColors[cell.getValue()] || 'default'} sx={{ height: 20 }} />
            )
        },
        {
            accessorKey: 'status',
            header: 'Estado',
            size: 80,
            Cell: ({ cell }) => (
                <Chip label={cell.getValue() === 'opened' ? 'Abierto' : 'Cerrado'}
                    size="small" color={cell.getValue() === 'opened' ? 'warning' : 'default'}
                    sx={{ height: 20 }} />
            )
        },
        {
            accessorKey: 'affects_reputation',
            header: 'Reputación',
            size: 90,
            Cell: ({ cell }) => cell.getValue() === 'true' ? (
                <Chip icon={<WarningIcon fontSize="small" />} label="Afecta" size="small" color="error" sx={{ height: 20 }} />
            ) : (
                <Chip icon={<CheckCircleIcon fontSize="small" />} label="OK" size="small" color="success" sx={{ height: 20 }} />
            )
        },
        {
            accessorKey: 'date_created',
            header: 'Fecha',
            size: 100,
            Cell: ({ cell }) => cell.getValue() ? (
                <Typography variant="body2">{new Date(cell.getValue()).toLocaleDateString()}</Typography>
            ) : <Typography variant="body2">-</Typography>
        },
        {
            accessorKey: 'acciones',
            header: 'Acciones',
            size: 110,
            enableSorting: false,
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {row.original.status === 'opened' && (
                        <>
                            <Tooltip arrow placement="top" title="Reembolsar">
                                <IconButton color="error" size="small" onClick={() => { setSelectedClaim(row.original); handleAction('refund'); }}>
                                    <PaymentsIcon />
                                </IconButton>
                            </Tooltip>
                            {row.original.players?.find(p => p.role === 'respondent')?.available_actions?.find(a => a.action === 'allow_return' || a.action === 'allow_return_label') && (
                                <Tooltip arrow placement="top" title="Aceptar devolución">
                                    <IconButton color="warning" size="small" onClick={() => { setSelectedClaim(row.original); handleAction('allow_return'); }}>
                                        <AssignmentReturnIcon />
                                    </IconButton>
                                </Tooltip>
                            )}
                            {row.original.type === 'change' && row.original.players?.find(p => p.role === 'respondent')?.available_actions?.find(a => a.action === 'allow_replace') && (
                                <Tooltip arrow placement="top" title="Ofrecer reemplazo">
                                    <IconButton color="success" size="small" onClick={() => { setSelectedClaim(row.original); handleAction('allow_replace'); }}>
                                        <SwapHorizIcon />
                                    </IconButton>
                                </Tooltip>
                            )}
                            {row.original.type === 'return' && (
                                <Tooltip arrow placement="top" title="Revisar devolución">
                                    <IconButton size="small" onClick={() => handleOpenReturn(row.original)}>
                                        <VisibilityIcon />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </>
                    )}
                </Box>
            )
        },
    ], [sellerId]);

    if (verDetalle && selectedClaim) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 52px)', overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 3, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
                    <IconButton size="small" onClick={handleVolver}><ArrowBackIcon /></IconButton>
                    <Typography variant="h6" fontWeight={700}>
                        Reclamo #{selectedClaim.claim_id}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                        {typeLabels[selectedClaim.type] || selectedClaim.type} · {humanizarReason(selectedClaim.reason_id)} · {selectedClaim.stage}
                    </Typography>
                    {iaActiva && (
                        <>
                            <Chip icon={<SmartToyIcon sx={{ fontSize: 14 }} />} label="IA activa" size="small" color="success"
                                variant="outlined" sx={{ ml: 1, height: 22, fontSize: '0.65rem' }} />
                            <Button size="small" variant="outlined" color="primary"
                                sx={{ ml: 1, fontSize: '0.65rem', px: 1, py: 0.2, minWidth: 0 }}
                                startIcon={<SmartToyIcon sx={{ fontSize: 14 }} />}
                                onClick={handleRerunAgente}>
                                Re-ejecutar agente
                            </Button>
                        </>
                    )}
                    <Box sx={{ flex: 1 }} />
                    {selectedClaim.status === 'opened' && selectedClaim.stage !== 'dispute' && (
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            {(() => {
                                const { puede } = accionesDisponibles(selectedClaim);
                                const puedeRefund = puede(['refund', 'full_refund', 'offer_refund']);
                                const puedeAllowReturn = puede(['allow_return', 'allow_return_label']);
                                const puedeReplace = puede(['allow_replace', 'allow_replace_label']);
                                const puedeOpenDispute = puede(['open_dispute', 'open_discussion']);
                                return (
                                    <>
                                        <Tooltip title={puedeRefund ? '' : 'MercadoLibre no permite el reembolso total para este reclamo'}>
                                            <span>
                                                <Button size="small" variant="contained" color="error" disabled={!puedeRefund} onClick={() => handleAction('refund')}>Reembolso total</Button>
                                            </span>
                                        </Tooltip>
                                        <Tooltip title={puedeAllowReturn ? '' : 'MercadoLibre no permite aceptar devolución para este reclamo'}>
                                            <span>
                                                <Button size="small" variant="outlined" color="warning" disabled={!puedeAllowReturn} onClick={() => handleAction('allow_return')}>Aceptar devolución</Button>
                                            </span>
                                        </Tooltip>
                                        {selectedClaim.type === 'change' && puedeReplace && (
                                            <Button size="small" variant="outlined" color="success" onClick={() => handleAction('allow_replace')}>Ofrecer reemplazo</Button>
                                        )}
                                        <Tooltip title={puedeOpenDispute ? '' : 'MercadoLibre no permite abrir mediación para este reclamo'}>
                                            <span>
                                                <Button size="small" variant="outlined" color="info" disabled={!puedeOpenDispute} onClick={() => handleAction('open_dispute')}>Abrir mediación</Button>
                                            </span>
                                        </Tooltip>
                                    </>
                                );
                            })()}
                        </Box>
                    )}
                </Box>

                <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                    {/* PANEL IZQUIERDO */}
                    <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
                            {selectedClaim?.due_date && (
                                <Chip
                                    label={`Vence: ${new Date(selectedClaim.due_date).toLocaleDateString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`}
                                    size="small"
                                    color={new Date(selectedClaim.due_date).getTime() - Date.now() < 6 * 3600000 ? 'error' : new Date(selectedClaim.due_date).getTime() - Date.now() < 24 * 3600000 ? 'warning' : 'default'}
                                    variant={new Date(selectedClaim.due_date).getTime() - Date.now() < 6 * 3600000 ? 'filled' : 'outlined'}
                                    sx={{ fontWeight: 600 }}
                                />
                            )}
                            {selectedClaim?.quantity_type && (
                                <Chip label={selectedClaim.quantity_type === 'total' ? 'Reclamo total' : 'Reclamo parcial'} size="small" variant="outlined" />
                            )}
                            {selectedClaim?._sale?.item?.price != null && (
                                <Chip label={`${getMoneda(selectedClaim)}${selectedClaim._sale.item.price.toLocaleString()}`} size="small" color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
                            )}
                            {selectedClaim?.sale_id && (
                                <Chip
                                    label={mostrarConversacion ? 'Ocultar chat post-venta' : `Venta: ${selectedClaim.sale_id}`}
                                    size="small"
                                    color={mostrarConversacion ? 'primary' : 'info'}
                                    variant={mostrarConversacion ? 'filled' : 'outlined'}
                                    clickable
                                    onClick={handleToggleConversacion}
                                    icon={<LaunchIcon sx={{ fontSize: 14 }} />}
                                />
                            )}
                        </Box>

                        {selectedClaim?.reason_detail && (
                            <Paper variant="outlined" sx={{ p: 1.5, mb: 1.5, bgcolor: 'background.default' }}>
                                <Typography variant="caption" color="text.secondary">Detalle del motivo</Typography>
                                <Typography variant="body2">{selectedClaim.reason_detail}</Typography>
                            </Paper>
                        )}

                        {selectedClaim?._sale?.item?.title && (
                            <Paper variant="outlined" sx={{ p: 1.5, mb: 1.5, bgcolor: 'background.default' }}>
                                <Typography variant="caption" color="text.secondary">Producto</Typography>
                                <Typography variant="body2" fontWeight={500}>{selectedClaim._sale.item.title}</Typography>
                            </Paper>
                        )}

                        {selectedClaim?.expected_resolutions?.length > 0 && (
                            <Paper variant="outlined" sx={{ p: 1.5, mb: 1.5, bgcolor: 'background.default' }}>
                                <Typography variant="caption" color="text.secondary">El comprador solicita</Typography>
                                <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                                    {selectedClaim.expected_resolutions.map((er, i) => (
                                        <Chip key={i} label={er.expected_resolution?.replace(/_/g, ' ') || 'resolución'} size="small"
                                            color={er.status === 'accepted' ? 'success' : 'warning'}
                                            variant={er.status === 'accepted' ? 'filled' : 'outlined'} />
                                    ))}
                                </Box>
                            </Paper>
                        )}

                        <Typography variant="subtitle2" sx={{ mb: 1 }}>Acciones disponibles</Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                            {selectedClaim?.players?.find(p => p.role === 'respondent')?.available_actions?.map((a, i) => (
                                <Chip key={i} label={a.action.replace(/_/g, ' ')} size="small" color="primary" variant="outlined" />
                            ))}
                            {(!selectedClaim?.players?.find(p => p.role === 'respondent')?.available_actions?.length) && (
                                <Typography variant="body2" color="text.secondary">Sin acciones disponibles</Typography>
                            )}
                        </Box>

                        <Typography variant="subtitle2" sx={{ mb: 1 }}>Mensajes del reclamo</Typography>
                        <Paper variant="outlined" sx={{ p: 1.5, mb: 1.5, maxHeight: 320, overflowY: 'auto', bgcolor: 'background.default' }}>
                            {loadingMessages ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}><CircularProgress size={24} /></Box>
                            ) : claimMessages.length === 0 ? (
                                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>Sin mensajes</Typography>
                            ) : (
                                claimMessages.map((msg, i) => {
                                    const esVendedor = msg.from === 'seller' || msg.sender_role === 'seller' || msg.sender_id === sellerId?.toString();
                                    return (
                                        <Box key={i} sx={{ display: 'flex', flexDirection: 'column', alignItems: esVendedor ? 'flex-end' : 'flex-start', mb: 1 }}>
                                            <Typography variant="caption" color="text.secondary" sx={{ px: 0.5 }}>
                                                {esVendedor ? 'Vos' : 'Comprador'} · {msg.date_created ? new Date(msg.date_created).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                            </Typography>
                                            <Paper sx={{
                                                p: 1, maxWidth: '80%',
                                                bgcolor: esVendedor ? 'primary.main' : 'grey.200',
                                                color: esVendedor ? 'primary.contrastText' : 'text.primary',
                                                borderRadius: 2, borderTopRightRadius: esVendedor ? 0 : 2, borderTopLeftRadius: esVendedor ? 2 : 0,
                                            }} elevation={0}>
                                                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{msg.text || msg.message}</Typography>
                                                {msg.attachments?.map((att, j) => (
                                                    <Typography key={j} variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.8 }}>📎 {att.filename || 'Archivo adjunto'}</Typography>
                                                ))}
                                            </Paper>
                                        </Box>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </Paper>

                        {selectedClaim?.status === 'opened' && (
                            <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
                                <TextField fullWidth size="small" placeholder="Escribí un mensaje..." value={nuevoMensaje}
                                    onChange={(e) => setNuevoMensaje(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleEnviarMensaje(); } }}
                                    multiline maxRows={3} disabled={enviandoMensaje} />
                                <input type="file" id="evidencia-file" hidden onChange={handleSubirEvidencia} accept="image/*,.pdf,.txt,.doc,.docx,.xls,.xlsx" />
                                <label htmlFor="evidencia-file">
                                    <IconButton component="span" color="primary" disabled={subiendoEvidencia} sx={{ alignSelf: 'flex-end' }}>
                                        {subiendoEvidencia ? <CircularProgress size={20} /> : <AttachFileIcon />}
                                    </IconButton>
                                </label>
                                <IconButton color="primary" onClick={handleEnviarMensaje} disabled={!nuevoMensaje.trim() || enviandoMensaje} sx={{ alignSelf: 'flex-end' }}>
                                    {enviandoMensaje ? <CircularProgress size={20} /> : <SendIcon />}
                                </IconButton>
                            </Box>
                        )}

                        {mostrarConversacion && selectedClaim?.sale_id && (
                            <Paper variant="outlined" sx={{ p: 1.5, mb: 1.5, bgcolor: 'background.default' }}>
                                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                    Conversación post-venta
                                    {selectedClaim._sale?.estado_conversacion === 'bloqueada' && (
                                        <Chip label="Bloqueada" size="small" sx={{ ml: 1, height: 18, fontSize: '0.6rem', bgcolor: 'grey.400' }} />
                                    )}
                                </Typography>
                                <Box sx={{ maxHeight: 250, overflowY: 'auto' }}>
                                    {loadingPostSale ? <CircularProgress size={20} /> : postSaleMessages.length === 0 ? (
                                        <Typography variant="body2" color="text.secondary">Sin mensajes en esta conversación</Typography>
                                    ) : (
                                        postSaleMessages.map((msg, i) => {
                                            const esVendedor = String(msg.from?.user_id || msg.from) === String(sellerId);
                                            return (
                                                <Box key={i} sx={{ display: 'flex', flexDirection: 'column', alignItems: esVendedor ? 'flex-end' : 'flex-start', mb: 0.8 }}>
                                                    <Typography variant="caption" color="text.secondary" sx={{ px: 0.5, fontSize: '0.6rem' }}>
                                                        {esVendedor ? 'Vos' : 'Comprador'} · {msg.message_date?.created ? new Date(msg.message_date.created).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                                    </Typography>
                                                    <Paper sx={{
                                                        p: 0.8, maxWidth: '85%',
                                                        bgcolor: esVendedor ? 'primary.main' : 'grey.200',
                                                        color: esVendedor ? 'primary.contrastText' : 'text.primary',
                                                        borderRadius: 1.5, borderTopRightRadius: esVendedor ? 0 : 1.5, borderTopLeftRadius: esVendedor ? 1.5 : 0,
                                                    }} elevation={0}>
                                                        <Typography variant="body2" sx={{ fontSize: '0.78rem', whiteSpace: 'pre-wrap' }}>{msg.text || msg.message || ''}</Typography>
                                                    </Paper>
                                                </Box>
                                            );
                                        })
                                    )}
                                </Box>
                            </Paper>
                        )}

                        {selectedClaim?._historialCompras && selectedClaim._historialCompras.otrosReclamos?.length > 0 && (
                            <Paper variant="outlined" sx={{ p: 1.5, mb: 1.5, bgcolor: 'background.default' }}>
                                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                    Historial del comprador ({selectedClaim._historialCompras.buyer?.nickname || 'Comprador'})
                                    <Chip label={`${selectedClaim._historialCompras.totalReclamos} reclamos`} size="small" color="warning" variant="outlined"
                                        sx={{ ml: 1, height: 18, fontSize: '0.6rem' }} />
                                </Typography>
                                {selectedClaim._historialCompras.otrosReclamos.map((rc, i) => (
                                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.8, py: 0.3 }}>
                                        <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 500 }}>#{rc.claim_id}</Typography>
                                        <Chip label={rc.type} size="small" sx={{ height: 18, fontSize: '0.6rem' }} />
                                        <Chip label={rc.reason_id} size="small" variant="outlined" sx={{ height: 18, fontSize: '0.6rem' }} />
                                        <Chip label={rc.status === 'opened' ? 'Abierto' : 'Cerrado'} size="small"
                                            color={rc.status === 'opened' ? 'warning' : 'default'} sx={{ height: 18, fontSize: '0.6rem' }} />
                                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                                            {new Date(rc.date_created).toLocaleDateString()}
                                        </Typography>
                                    </Box>
                                ))}
                            </Paper>
                        )}
                    </Box>

                    {/* PANEL DERECHO: TIMELINE */}
                    <Paper sx={{
                        width: 320, flexShrink: 0, overflowY: 'auto', borderLeft: '1px solid',
                        borderColor: 'divider', display: 'flex', flexDirection: 'column'
                    }} elevation={0}>
                        <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1, position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 1 }}>
                            <TimelineIcon fontSize="small" color="primary" />
                            <Typography variant="subtitle2" fontWeight={700}>Línea de tiempo</Typography>
                        </Box>
                        <Box sx={{ px: 2, py: 1.5 }}>
                            {loadingMessages ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}><CircularProgress size={20} /></Box>
                            ) : timelineUnificado.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">Sin actividad registrada</Typography>
                            ) : (
                                timelineUnificado.map((item, i) => {
                                    const cfg = ICONOS_TIMELINE[item.tipo] || { icon: <TimelineIcon sx={{ fontSize: 14 }} />, color: '#6b7280' };
                                    const estado = estadoVisualTimeline(item.tipo);
                                    const esPendiente = estado === 'pendiente';
                                    const esCompletado = estado === 'completado';
                                    return (
                                        <Box key={i} sx={{
                                            position: 'relative', pl: 3, pb: 2,
                                            borderLeft: i < timelineUnificado.length - 1 ? '2px solid' : 'none',
                                            borderColor: 'divider',
                                            opacity: esCompletado ? 0.55 : 1,
                                        }}>
                                            <Box sx={{
                                                position: 'absolute', left: -10, top: 2, width: 20, height: 20,
                                                borderRadius: '50%', bgcolor: esPendiente ? '#d97706' : cfg.color,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                                                boxShadow: esPendiente ? '0 0 0 3px rgba(217,119,6,0.3)' : 'none',
                                            }}>
                                                {cfg.icon}
                                            </Box>
                                            <Box sx={{
                                                display: 'flex', alignItems: 'center', gap: 0.5,
                                                bgcolor: esPendiente ? 'rgba(217,119,6,0.08)' : 'transparent',
                                                borderRadius: 1, px: esPendiente ? 1 : 0, py: esPendiente ? 0.5 : 0,
                                            }}>
                                                <Typography variant="caption" fontWeight={600} sx={{ color: cfg.color, fontSize: '0.62rem' }}>
                                                    {etiquetaTimeline(item.tipo)}
                                                </Typography>
                                                {item.sentimiento && (
                                                    <Chip label={item.sentimiento} size="small"
                                                        color={item.sentimiento === 'ENOJADO' ? 'error' : item.sentimiento === 'POSITIVO' ? 'success' : 'default'}
                                                        sx={{ height: 16, fontSize: '0.55rem' }} />
                                                )}
                                                {esPendiente && (
                                                    <Chip label="Requiere acción" size="small" color="warning"
                                                        sx={{ height: 16, fontSize: '0.55rem', fontWeight: 600 }} />
                                                )}
                                            </Box>
                                            {item.resumen && (
                                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem', mt: 0.2 }}>
                                                    {item.resumen.length > 100 ? item.resumen.substring(0, 100) + '...' : item.resumen}
                                                </Typography>
                                            )}
                                            {esPendiente && (
                                                <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                                                    <Button size="small" variant="contained" color="warning"
                                                        sx={{ fontSize: '0.6rem', px: 1, py: 0.1, minWidth: 0 }}
                                                        startIcon={<PlayArrowIcon sx={{ fontSize: 14 }} />}
                                                        onClick={handleEjecutarPendiente}>
                                                        Ejecutar
                                                    </Button>
                                                    <Button size="small" variant="outlined" color="inherit"
                                                        sx={{ fontSize: '0.6rem', px: 1, py: 0.1, minWidth: 0 }}
                                                        startIcon={<BlockIcon sx={{ fontSize: 14 }} />}
                                                        onClick={handleCancelarPendiente}>
                                                        Cancelar
                                                    </Button>
                                                </Box>
                                            )}
                                            <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.6rem', mt: 0.2, display: 'block' }}>
                                                {item.timestamp.toLocaleDateString('es', { day: 'numeric', month: 'short' })} {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </Typography>
                                        </Box>
                                    );
                                })
                            )}
                        </Box>
                    </Paper>
                </Box>

                <Dialog open={reviewModalOpen} onClose={() => setReviewModalOpen(false)} maxWidth="sm" fullWidth>
                    <DialogTitle>Revisar Devolución #{selectedClaim?.claim_id}</DialogTitle>
                    <DialogContent dividers>
                        {loadingDetail ? <Typography variant="body2">Cargando...</Typography> : (
                            <Box>
                                {returnDetail?.shipments?.map((ship, i) => (
                                    <Paper key={i} variant="outlined" sx={{ p: 1, mb: 1 }}>
                                        <Typography variant="body2"><strong>Tracking:</strong> {ship.tracking_number || '-'}</Typography>
                                        <Typography variant="body2"><strong>Estado:</strong> {ship.status || '-'}</Typography>
                                        <Typography variant="body2"><strong>Tipo:</strong> {ship.type || '-'}</Typography>
                                    </Paper>
                                ))}
                                {(!returnDetail?.shipments || returnDetail.shipments.length === 0) && (
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Sin envíos registrados</Typography>
                                )}
                                <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Reportar falla</Typography>
                                {reasons.length > 0 && (
                                    <Box sx={{ mb: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {reasons.map((r, i) => (
                                            <Chip key={i} label={r.reason || r.name || r.id || `Razón ${i + 1}`} size="small"
                                                color={selectedReason === (r.id || r.reason_id) ? 'primary' : 'default'}
                                                onClick={() => setSelectedReason(r.id || r.reason_id)}
                                                variant={selectedReason === (r.id || r.reason_id) ? 'filled' : 'outlined'} />
                                        ))}
                                    </Box>
                                )}
                                <TextField multiline minRows={2} maxRows={4} fullWidth size="small"
                                    value={revisionMessage} onChange={e => setRevisionMessage(e.target.value)}
                                    placeholder="Mensaje explicativo (opcional para falla)" />
                            </Box>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setReviewModalOpen(false)}>Cancelar</Button>
                        <Button color="success" variant="contained" onClick={() => handleReview('ok')}>Aprobar (OK)</Button>
                        <Button color="error" variant="outlined" onClick={() => handleReview('fail')} disabled={!selectedReason}>Reportar falla</Button>
                    </DialogActions>
                </Dialog>
            </Box>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                <Typography variant="h4" color="text.primary" fontWeight={700}>Reclamos</Typography>
                {iaActiva ? (
                    <Chip icon={<SmartToyIcon />} label="Modo automático con IA activado" size="small" color="success" variant="outlined"
                        sx={{ fontWeight: 600, fontSize: '0.7rem' }} />
                ) : (
                    <Chip icon={<CancelIcon />} label="Modo automático con IA desactivado" size="small" color="default" variant="outlined"
                        sx={{ fontWeight: 600, fontSize: '0.7rem' }} />
                )}
                <Button variant="outlined" size="small" onClick={handleSyncReclamos} startIcon={<RefreshIcon />} sx={{ ml: 'auto' }}>
                    Sincronizar con MercadoLibre
                </Button>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tabs value={tab} onChange={(e, v) => setTab(v)}>
                    <Tab label="Activos" />
                    <Tab label="Cerrados" />
                    <Tab label="Mediación" />
                    <Tab label="Cambios" />
                    <Tab label="Devoluciones" />
                    <Tab label={`Pendientes (${claims.filter(c => c.pending_action != null).length})`} />
                </Tabs>
            </Box>

            <MaterialReactTable
                columns={columns}
                data={filteredClaims}
                localization={{
                    ...MRT_Localization_ES,
                    noRecordsToDisplay: 'Cargando datos, por favor espere',
                }}
                initialState={{ density: 'comfortable', pagination: { pageSize: 25, pageIndex: 0 } }}
                enableColumnOrdering
                enableColumnFilters
                enableHiding={false}
                enableStickyHeader
                muiTableContainerProps={{ sx: { maxHeight: 'calc(100vh - 280px)' } }}
                muiTablePaperProps={{
                    elevation: 0,
                    sx: { borderRadius: 2, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }
                }}
                muiTableBodyProps={{
                    sx: {
                        '& .MuiTableRow-root:hover': {
                            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)'
                        }
                    }
                }}
            />

            <Dialog open={reviewModalOpen} onClose={() => setReviewModalOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Revisar Devolución #{selectedClaim?.claim_id}</DialogTitle>
                <DialogContent dividers>
                    {loadingDetail ? <Typography variant="body2">Cargando...</Typography> : (
                        <Box>
                            {returnDetail?.shipments?.map((ship, i) => (
                                <Paper key={i} variant="outlined" sx={{ p: 1, mb: 1 }}>
                                    <Typography variant="body2"><strong>Tracking:</strong> {ship.tracking_number || '-'}</Typography>
                                    <Typography variant="body2"><strong>Estado:</strong> {ship.status || '-'}</Typography>
                                    <Typography variant="body2"><strong>Tipo:</strong> {ship.type || '-'}</Typography>
                                </Paper>
                            ))}
                            {(!returnDetail?.shipments || returnDetail.shipments.length === 0) && (
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Sin envíos registrados</Typography>
                            )}
                            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Reportar falla</Typography>
                            {reasons.length > 0 && (
                                <Box sx={{ mb: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {reasons.map((r, i) => (
                                        <Chip key={i} label={r.reason || r.name || r.id || `Razón ${i + 1}`} size="small"
                                            color={selectedReason === (r.id || r.reason_id) ? 'primary' : 'default'}
                                            onClick={() => setSelectedReason(r.id || r.reason_id)}
                                            variant={selectedReason === (r.id || r.reason_id) ? 'filled' : 'outlined'} />
                                    ))}
                                </Box>
                            )}
                            <TextField multiline minRows={2} maxRows={4} fullWidth size="small"
                                value={revisionMessage} onChange={e => setRevisionMessage(e.target.value)}
                                placeholder="Mensaje explicativo (opcional para falla)" />
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setReviewModalOpen(false)}>Cancelar</Button>
                    <Button color="success" variant="contained" onClick={() => handleReview('ok')}>Aprobar (OK)</Button>
                    <Button color="error" variant="outlined" onClick={() => handleReview('fail')} disabled={!selectedReason}>Reportar falla</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default MostrarReclamos;
