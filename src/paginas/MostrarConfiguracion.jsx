import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import Paper from '@mui/material/Paper';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import {
    Typography, Container, useTheme, useMediaQuery, Grid,
    Select, MenuItem, FormControl, InputLabel, IconButton, Divider,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Accordion, AccordionSummary, AccordionDetails, Alert, Chip,
    Tabs, Tab, Slider
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LockIcon from '@mui/icons-material/Lock';
import dayjs from 'dayjs';
import 'dayjs/locale/es';

// Importar TimePicker y LocalizationProvider de MUI
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { hasAccess } from '../utils/planUtils';
import PlanGuard from '../components/PlanGuard';

/**
 * Componente principal para mostrar y gestionar la configuración del usuario
 * Permite configurar:
 * - Respuestas automáticas de ChatGPT
 * - Tema de la interfaz (claro/oscuro)
 * - Programación horaria del bot (para usuarios autorizados)
 * - Prompts personalizados para diferentes tipos de preguntas
 * - Retardo de respuesta
 * - Pruebas de configuración
 * 
 * @component
 * @returns {JSX.Element} Interfaz de configuración del usuario
 */
const MostrarConfiguracion = () => {
    const { usuario, setUsuario } = useUsuario();
    const navigate = useNavigate();

    // Estados para configuración general
    const [checked, setChecked] = useState(usuario.config.chatGPTEnabled);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    // Estados para prompts personalizados
    const [textoPrecio, setTextoPrecio] = useState(usuario.config.prompts.precio);
    const [textoMediosPago, setTextoMediosPago] = useState(usuario.config.prompts.mediosPago);
    const [textoGarantia, setTextoGarantia] = useState(usuario.config.prompts.garantia);
    const [textoEnvio, setTextoEnvio] = useState(usuario.config.prompts.envios);

    // NUEVOS ESTADOS
    const [textoEnvioMe1, setTextoEnvioMe1] = useState(usuario.config.prompts?.enviosMe1 || '');
    const [textoEnvioMe2, setTextoEnvioMe2] = useState(usuario.config.prompts?.enviosMe2 || '');
    const [textoEnvioFull, setTextoEnvioFull] = useState(usuario.config.prompts?.enviosFull || '');
    const [textoEnvioRetiroLocal, setTextoEnvioRetiroLocal] = useState(usuario.config.prompts?.enviosRetiroLocal || '');
    const [textoEnvioCustom, setTextoEnvioCustom] = useState(usuario.config.prompts?.enviosCustom || '');


    const [textoCondicionProducto, setTextoCondicionProducto] = useState(usuario.config.prompts.condicionProducto);
    const [textoOtros, setTextoOtros] = useState(usuario.config.prompts.otros);
    const [textoInstruccionesEntrega, setTextoInstruccionesEntrega] = useState(usuario.config.prompts?.instruccionesEntrega);

    // Estados para modo edición de prompts
    const [editarPromptPrecio, setEditarPromptPrecio] = useState(false);
    const [editarPromptMediosPago, setEditarPromptMediosPago] = useState(false);
    const [editarPromptGarantia, setEditarPromptGarantia] = useState(false);
    const [editarPromptEnvio, setEditarPromptEnvio] = useState(false);
    const [editarPromptCondicionProducto, setEditarPromptCondicionProducto] = useState(false);
    const [editarPromptOtros, setEditarPromptOtros] = useState(false);
    const [editarPromptInstruccionesEntrega, setEditarPromptInstruccionesEntrega] = useState(false);

    // Estados para pruebas de configuración
    const [urlPrueba, setUrlPrueba] = useState('');
    const [preguntaPrueba, setPreguntaPrueba] = useState('');
    const [respuestaPrueba, setRespuestaPrueba] = useState('');
    const [pruebasDiarias, setPruebasDiarias] = useState(100);
    const [loadingPrueba, setLoadingPrueba] = useState(false);

    // Estados para retardo de respuesta
    const [responseDelayEnabled, setResponseDelayEnabled] = useState(
        usuario.config?.responseDelay?.enabled || false
    );
    const [responseDelaySeconds, setResponseDelaySeconds] = useState(
        usuario.config?.responseDelay?.seconds || 0
    );
    const [savingDelay, setSavingDelay] = useState(false);
    const [delayFeedback, setDelayFeedback] = useState(null); // { type: 'success' | 'error', msg: '' }

    // Estado para control de confianza en respuestas
    const [requireRagOrConfidence, setRequireRagOrConfidence] = useState(
        usuario.config?.requireRagOrConfidence || false
    );

    // Estados para control de confianza por categoria
    const [confidenceByCategory, setConfidenceByCategory] = useState(() => {
        const map = usuario.config?.confidenceByCategory || {};
        return map instanceof Map ? Object.fromEntries(map) : map;
    });
    const [productCategories, setProductCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [savingCategoryConfidence, setSavingCategoryConfidence] = useState(false);

    // Estados para programación horaria
    const [scheduledModeEnabled, setScheduledModeEnabled] = useState(
        usuario.config?.scheduledMode?.enabled || false
    );

    // Estado para tabs Pre-Venta / Post-Venta
    const [activeConfigTab, setActiveConfigTab] = useState(0);

    // Estados post-venta
    const [postVentaChecked, setPostVentaChecked] = useState(usuario.config?.postVentaChatGPTEnabled || false);
    const [postVentaPrompt, setPostVentaPrompt] = useState(usuario.config?.prompts?.promptPostVenta || '');
    const [postVentaDelayEnabled, setPostVentaDelayEnabled] = useState(usuario.config?.postVentaResponseDelay?.enabled || false);
    const [postVentaDelaySeconds, setPostVentaDelaySeconds] = useState(usuario.config?.postVentaResponseDelay?.seconds || 0);
    const [agenteConversaciones, setAgenteConversaciones] = useState(usuario.config?.agenteConversacionesEnabled || false);
    const [postVentaAlerta, setPostVentaAlerta] = useState(null);
    const [autoEnabled, setAutoEnabled] = useState(usuario.config?.automatizacionReclamos?.enabled || false);
    const [autoPNR, setAutoPNR] = useState(usuario.config?.automatizacionReclamos?.autoEnviarEvidenciaPNR ?? true);
    const [autoPDD, setAutoPDD] = useState(usuario.config?.automatizacionReclamos?.autoAceptarDevolucionPDD || false);
    const [autoReembolso, setAutoReembolso] = useState(usuario.config?.automatizacionReclamos?.autoReembolsoParcial || false);
    const [autoDevolucionSimple, setAutoDevolucionSimple] = useState(usuario.config?.automatizacionReclamos?.autoAprobarDevolucionSimple || false);
    const [autoMontoMax, setAutoMontoMax] = useState(usuario.config?.automatizacionReclamos?.montoMaximoAuto ?? 0);
    const [autoMontoDev, setAutoMontoDev] = useState(usuario.config?.automatizacionReclamos?.montoMaximoDevolucionAuto ?? 0);
    const [autoSupervisado, setAutoSupervisado] = useState(usuario.config?.automatizacionReclamos?.modoAgenteSupervisado ?? true);
    const [autoGuardando, setAutoGuardando] = useState(false);
    const [timezone, setTimezone] = useState(
        usuario.config?.scheduledMode?.timezone || 'America/Argentina/Buenos_Aires'
    );
    const [workDays, setWorkDays] = useState(() => {
        // Si el usuario tiene workDays configurados y no está vacío, usarlos
        if (usuario.config?.scheduledMode?.workDays &&
            usuario.config.scheduledMode.workDays.length > 0) {
            return usuario.config.scheduledMode.workDays;
        }

        // Si no, crear estructura por defecto para los 7 días de la semana
        return [
            { day: 0, active: false, schedule: [] }, // Domingo
            { day: 1, active: true, schedule: [] },  // Lunes
            { day: 2, active: true, schedule: [] },  // Martes
            { day: 3, active: true, schedule: [] },  // Miércoles
            { day: 4, active: true, schedule: [] },  // Jueves
            { day: 5, active: true, schedule: [] },  // Viernes
            { day: 6, active: false, schedule: [] }  // Sábado
        ];
    });
    const [holidays, setHolidays] = useState(
        usuario.config?.scheduledMode?.holidays || []
    );
    const [newHoliday, setNewHoliday] = useState('');
    const [holidayEnabled, setHolidayEnabled] = useState(true);
    const [configUpdated, setConfigUpdated] = useState(false);


    // NUEVOS ESTADOS PARA TIENDAS OFICIALES
    const [officialStores, setOfficialStores] = useState([]);
    const [loadingOfficialStores, setLoadingOfficialStores] = useState(false);
    const [officialStoresLoaded, setOfficialStoresLoaded] = useState(false);
    const [lastUpdatedStores, setLastUpdatedStores] = useState(null);
    const [updatingStore, setUpdatingStore] = useState(null);
    const [saludoGeneral, setSaludoGeneral] = useState(usuario.config.prompts?.saludoGeneral || '');
    const [editarSaludoGeneral, setEditarSaludoGeneral] = useState(false);


    /**
     * Opciones de zonas horarias disponibles
     * @constant {string[]}
     */
    const timezones = [
        'America/Argentina/Buenos_Aires',
        'America/Santiago',
        'America/Bogota',
        'America/Mexico_City',
        'America/Lima',
        'America/Caracas',
        'America/Montevideo',
        'America/Asuncion'
    ];

    /**
     * Nombres de los días de la semana en español
     * @constant {string[]}
     */
    const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

    /**
     * Verifica si el usuario actual tiene acceso a la funcionalidad de programación horaria
     * @returns {boolean} true si el usuario tiene acceso, false en caso contrario
     */
    const tieneAccesoProgramacionHoraria = () => {
        return hasAccess(usuario, 'PLUS');
    };

    const tieneAccesoConfianza = () => {
        return hasAccess(usuario, 'PLUS');
    };

    /**
     * Effect que sincroniza el estado local con la configuración del usuario
     * Se ejecuta cuando cambia el objeto usuario
     */
    useEffect(() => {
        setChecked(usuario.config.chatGPTEnabled);
        setTextoPrecio(usuario.config.prompts.precio);
        setTextoMediosPago(usuario.config.prompts.mediosPago);
        setTextoGarantia(usuario.config.prompts.garantia);
        setTextoEnvio(usuario.config.prompts.envios);
        setTextoCondicionProducto(usuario.config.prompts.condicionProducto);
        setTextoOtros(usuario.config.prompts.otros);
        setTextoInstruccionesEntrega(usuario.config.prompts?.instruccionesEntrega);

        setSaludoGeneral(usuario.config.prompts?.saludoGeneral || '');

        setTextoEnvioMe1(usuario.config.prompts?.enviosMe1 || '');
        setTextoEnvioMe2(usuario.config.prompts?.enviosMe2 || '');
        setTextoEnvioFull(usuario.config.prompts?.enviosFull || '');
        setTextoEnvioRetiroLocal(usuario.config.prompts?.enviosRetiroLocal || '');
        setTextoEnvioCustom(usuario.config.prompts?.enviosCustom || '');

        setResponseDelayEnabled(usuario.config?.responseDelay?.enabled || false);
        setResponseDelaySeconds(usuario.config?.responseDelay?.seconds || 0);

        setRequireRagOrConfidence(usuario.config?.requireRagOrConfidence || false);

        const catMap = usuario.config?.confidenceByCategory || {};
        setConfidenceByCategory(catMap instanceof Map ? Object.fromEntries(catMap) : catMap);

        // Cargar configuración de horarios
        if (usuario.config?.scheduledMode) {
            setScheduledModeEnabled(usuario.config.scheduledMode.enabled || false);
            setTimezone(usuario.config.scheduledMode.timezone || 'America/Argentina/Buenos_Aires');

            if (usuario.config.scheduledMode.workDays && usuario.config.scheduledMode.workDays.length > 0) {
                setWorkDays(usuario.config.scheduledMode.workDays);
            }

            if (usuario.config.scheduledMode.holidays) {
                setHolidays(usuario.config.scheduledMode.holidays);
            }
        }
    }, [usuario]);


    /**
     * Effect para cargar tiendas oficiales automáticamente
     */
    useEffect(() => {
        if (usuario && usuario._id && !officialStoresLoaded) {
            // Verificar si ya tiene tiendas oficiales en el usuario
            if (usuario.config?.officialStores?.stores?.length > 0) {
                setOfficialStores(usuario.config.officialStores.stores);
                setLastUpdatedStores(usuario.config.officialStores.lastUpdated);
                setOfficialStoresLoaded(true);
            } else {
                // Si no tiene tiendas guardadas, hacer la consulta automática
                loadOfficialStores();
            }
        }
    }, [usuario, officialStoresLoaded]);



    /**
     * Actualiza la configuración del retardo de respuesta en el servidor
     * @async
     * @function
     */
    const handleResponseDelayChange = async () => {
        setSavingDelay(true);
        setDelayFeedback(null);
        try {
            const { data } = await clienteAxios.put(`/configuracion/response-delay/${usuario._id}`, {
                responseDelay: {
                    enabled: responseDelayEnabled,
                    seconds: responseDelaySeconds
                }
            });

            setUsuario(prevUser => ({
                ...prevUser,
                config: {
                    ...prevUser.config,
                    responseDelay: data.config.responseDelay
                }
            }));
            setDelayFeedback({ type: 'success', msg: 'Configuración de retardo guardada.' });
            setTimeout(() => setDelayFeedback(null), 3000);
        } catch (error) {
            console.error('Error al actualizar el retardo de respuesta:', error);
            setDelayFeedback({ type: 'error', msg: 'Error al guardar. Intenta de nuevo.' });
        } finally {
            setSavingDelay(false);
        }
    };

    /**
     * Alterna el control de confianza: solo responde si hay información suficiente
     */
    const handleRequireRagOrConfidenceChange = async () => {
        const newValue = !requireRagOrConfidence;
        setRequireRagOrConfidence(newValue);
        try {
            const { data } = await clienteAxios.put(
                `/configuracion/require-rag-confidence/${usuario._id}`,
                { requireRagOrConfidence: newValue }
            );
            setUsuario(prev => ({
                ...prev,
                config: data.config
            }));
        } catch (error) {
            console.error('Error al actualizar configuración de confianza:', error);
            setRequireRagOrConfidence(!newValue);
        }
    };

    /**
     * Alterna el estado activo/inactivo de un día específico de la semana
     * @param {number} dayIndex - Índice del día (0=domingo, 6=sábado)
     */
    const toggleDayActive = (dayIndex) => {
        const updatedWorkDays = [...workDays];
        updatedWorkDays[dayIndex].active = !updatedWorkDays[dayIndex].active;
        setWorkDays(updatedWorkDays);
    };

    /**
     * Añade una nueva franja horaria a un día específico
     * @param {number} dayIndex - Índice del día donde añadir la franja horaria
     */
    const addTimeSlot = (dayIndex) => {
        const updatedWorkDays = [...workDays];
        updatedWorkDays[dayIndex].schedule.push({
            start: '09:00',
            end: '18:00',
            botEnabled: false
        });
        setWorkDays(updatedWorkDays);
    };

    /**
     * Elimina una franja horaria específica de un día
     * @param {number} dayIndex - Índice del día
     * @param {number} slotIndex - Índice de la franja horaria a eliminar
     */
    const removeTimeSlot = (dayIndex, slotIndex) => {
        const updatedWorkDays = [...workDays];
        updatedWorkDays[dayIndex].schedule.splice(slotIndex, 1);
        setWorkDays(updatedWorkDays);
    };

    /**
     * Actualiza un campo específico de una franja horaria
     * @param {number} dayIndex - Índice del día
     * @param {number} slotIndex - Índice de la franja horaria
     * @param {string} field - Campo a actualizar ('start', 'end', 'botEnabled')
     * @param {string|boolean} value - Nuevo valor para el campo
     */
    const updateTimeSlot = (dayIndex, slotIndex, field, value) => {
        const updatedWorkDays = [...workDays];
        updatedWorkDays[dayIndex].schedule[slotIndex][field] = value;
        setWorkDays(updatedWorkDays);
    };

    /**
     * Añade un nuevo día festivo a la configuración
     */
    const addHoliday = () => {
        if (!newHoliday) return;

        setHolidays([
            ...holidays,
            {
                date: newHoliday,
                botEnabled: holidayEnabled
            }
        ]);
        setNewHoliday('');
    };

    /**
     * Elimina un día festivo de la configuración
     * @param {number} index - Índice del día festivo a eliminar
     */
    const removeHoliday = (index) => {
        const updatedHolidays = [...holidays];
        updatedHolidays.splice(index, 1);
        setHolidays(updatedHolidays);
    };

    /**
     * Guarda la configuración de programación horaria en el servidor
     * @async
     * @function
     */
    const saveScheduleConfig = async () => {
        try {
            const scheduledModeConfig = {
                scheduledMode: {
                    enabled: scheduledModeEnabled,
                    timezone,
                    workDays,
                    holidays
                }
            };

            console.log("Enviando configuración:", scheduledModeConfig);

            const { data } = await clienteAxios.put(
                `/configuracion/scheduled-mode/${usuario._id}`,
                scheduledModeConfig
            );

            setUsuario(prevUser => ({
                ...prevUser,
                config: {
                    ...prevUser.config,
                    scheduledMode: data.config.scheduledMode
                }
            }));

            setConfigUpdated(true);
            setTimeout(() => setConfigUpdated(false), 3000);
        } catch (error) {
            console.error('Error al guardar la configuración de horarios:', error);
        }
    };

    /**
     * Maneja el cambio del estado de ChatGPT habilitado/deshabilitado
     * @async
     * @function
     */
    const handleChatGPTEnabled = async () => {
        const newChatGPTEnabled = !checked;
        setChecked(newChatGPTEnabled);
        try { await actualizarConfiguracion(usuario._id, { chatGPTEnabled: newChatGPTEnabled }); }
        catch (error) { console.log(error); }
    };

    /**
     * Actualiza la configuración de ChatGPT en el servidor
     * @async
     * @param {string} id - ID del usuario
     * @param {Object} configuracion - Objeto con la nueva configuración
     * @param {boolean} configuracion.chatGPTEnabled - Estado de ChatGPT
     */
    const actualizarConfiguracion = async (id, configuracion) => {
        try {
            const { data } = await clienteAxios.put(`/configuracion/chatgpt-enabled/${id}`, configuracion);
            setUsuario((prevState) => ({
                ...prevState,
                config: { ...prevState.config, chatGPTEnabled: data.config.chatGPTEnabled, },
            }));
        } catch (error) { console.log(error); }
    };

    // Funciones para manejo de prompts de precio
    /**
     * Habilita la edición del prompt de precio
     */
    const handleEditarPromptPrecio = () => { setEditarPromptPrecio(true); };

    /**
     * Actualiza el prompt de precio en el servidor
     * @async
     * @function
     */
    const handleActualizarPromptPrecio = async () => {
        setEditarPromptPrecio(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/precio/${usuario._id}`, {
                config: { prompts: { precio: textoPrecio, } }
            });
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        precio: data.config.prompts.precio,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    /**
     * Maneja el cambio del texto del prompt de precio
     * @param {Event} event - Evento del input
     */
    const handleChangePromptPrecio = (event) => { setTextoPrecio(event.target.value); };

    // Funciones para manejo de prompts de medios de pago
    /**
     * Habilita la edición del prompt de medios de pago
     */
    const handleEditarPromptMediosPago = () => { setEditarPromptMediosPago(true); };

    /**
     * Actualiza el prompt de medios de pago en el servidor
     * @async
     * @function
     */
    const handleActualizarPromptMediosPago = async () => {
        setEditarPromptMediosPago(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/medios-pago/${usuario._id}`, {
                config: {
                    prompts: {
                        mediosPago: textoMediosPago,
                    }
                }
            });
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        mediosPago: data.config.prompts.mediosPago,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    /**
     * Maneja el cambio del texto del prompt de medios de pago
     * @param {Event} event - Evento del input
     */
    const handleChangePromptMediosPago = (event) => { setTextoMediosPago(event.target.value); };

    // Funciones para manejo de prompts de garantía
    /**
     * Habilita la edición del prompt de garantía
     */
    const handleEditarPromptGarantia = () => { setEditarPromptGarantia(true); };

    /**
     * Actualiza el prompt de garantía en el servidor
     * @async
     * @function
     */
    const handleActualizarPromptGarantia = async () => {
        setEditarPromptGarantia(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/garantia/${usuario._id}`, {
                config: {
                    prompts: {
                        garantia: textoGarantia,
                    }
                }
            });
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        garantia: data.config.prompts.garantia,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    /**
     * Maneja el cambio del texto del prompt de garantía
     * @param {Event} event - Evento del input
     */
    const handleChangePromptGarantia = (event) => { setTextoGarantia(event.target.value); };

    // Funciones para manejo de prompts de envío
    /**
     * Habilita la edición del prompt de envío
     */
    const handleEditarPromptEnvio = () => { setEditarPromptEnvio(true); };

    /**
     * Actualiza el prompt de envío en el servidor
     * @async
     * @function
     */
    const handleActualizarPromptEnvio = async () => {
        setEditarPromptEnvio(false);
        try {
            const requestData = {
                config: {
                    prompts: {
                        envios: textoEnvio,
                        // Nuevos campos específicos por tipo de envío
                        enviosMe1: textoEnvioMe1,
                        enviosMe2: textoEnvioMe2,
                        enviosFull: textoEnvioFull,
                        enviosRetiroLocal: textoEnvioRetiroLocal,
                        enviosCustom: textoEnvioCustom,
                    }
                }
            };
            
            console.log('[Frontend] 📤 Enviando datos de envíos:', requestData);
            
            const { data } = await clienteAxios.put(`/configuracion/prompts/envio/${usuario._id}`, requestData);
            
            console.log('[Frontend] 📥 Respuesta del servidor:', {
                envios: data?.config?.prompts?.envios?.substring(0, 50) + '...',
                enviosMe1: data?.config?.prompts?.enviosMe1 ? '✓' : '✗',
                enviosMe2: data?.config?.prompts?.enviosMe2 ? '✓' : '✗',
                enviosFull: data?.config?.prompts?.enviosFull ? '✓' : '✗',
                enviosRetiroLocal: data?.config?.prompts?.enviosRetiroLocal ? '✓' : '✗',
                enviosCustom: data?.config?.prompts?.enviosCustom ? '✓' : '✗'
            });
            
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        envios: data?.config?.prompts?.envios ?? textoEnvio,
                        // Asegurar que se actualicen también los nuevos campos (con fallback al estado local por compatibilidad)
                        enviosMe1: data?.config?.prompts?.enviosMe1 ?? textoEnvioMe1,
                        enviosMe2: data?.config?.prompts?.enviosMe2 ?? textoEnvioMe2,
                        enviosFull: data?.config?.prompts?.enviosFull ?? textoEnvioFull,
                        enviosRetiroLocal: data?.config?.prompts?.enviosRetiroLocal ?? textoEnvioRetiroLocal,
                        enviosCustom: data?.config?.prompts?.enviosCustom ?? textoEnvioCustom,
                    },
                },
            }));
            
            console.log('[Frontend] ✅ Estado actualizado correctamente');
        } catch (error) {
            console.error('[Frontend] ❌ Error al actualizar prompts de envíos:', error);
        }
    };

    /**
     * Maneja el cambio del texto del prompt de envío
     * @param {Event} event - Evento del input
     */
    const handleChangePromptEnvio = (event) => {
        setTextoEnvio(event.target.value);
    };

    // Funciones para manejo de prompts de condición del producto
    /**
     * Habilita la edición del prompt de condición del producto
     */
    const handleEditarPromptCondicionProducto = () => {
        setEditarPromptCondicionProducto(true);
    };

    /**
     * Actualiza el prompt de condición del producto en el servidor
     * @async
     * @function
     */
    const handleActualizarPromptCondicionProducto = async () => {
        setEditarPromptCondicionProducto(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/condicion-producto/${usuario._id}`, {
                config: {
                    prompts: {
                        condicionProducto: textoCondicionProducto,
                    }
                }
            });
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        condicionProducto: data.config.prompts.condicionProducto,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    /**
     * Maneja el cambio del texto del prompt de condición del producto
     * @param {Event} event - Evento del input
     */
    const handleChangePromptCondicionProducto = (event) => {
        setTextoCondicionProducto(event.target.value);
    };

    // Funciones para manejo de prompts de otros temas
    /**
     * Habilita la edición del prompt de otros temas
     */
    const handleEditarPromptOtros = () => {
        setEditarPromptOtros(true);
    };

    /**
     * Actualiza el prompt de otros temas en el servidor
     * @async
     * @function
     */
    const handleActualizarPromptOtros = async () => {
        setEditarPromptOtros(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/otros/${usuario._id}`, {
                config: {
                    prompts: {
                        otros: textoOtros,
                    }
                }
            });
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        otros: data.config.prompts.otros,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    /**
     * Maneja el cambio del texto del prompt de otros temas
     * @param {Event} event - Evento del input
     */
    const handleChangePromptOtros = (event) => {
        setTextoOtros(event.target.value);
    };

    // Funciones para manejo de prompts de instrucciones de entrega
    /**
     * Habilita la edición del prompt de instrucciones de entrega
     */
    const handleEditarPromptInstruccionesEntrega = () => {
        setEditarPromptInstruccionesEntrega(true);
    };

    /**
     * Actualiza el prompt de instrucciones de entrega en el servidor
     * @async
     * @function
     */
    const handleActualizarPromptInstruccionesEntrega = async () => {
        setEditarPromptInstruccionesEntrega(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/instrucciones-entrega/${usuario._id.toString()}`, {
                config: {
                    prompts: {
                        instruccionesEntrega: textoInstruccionesEntrega,
                    }
                }
            });
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        instruccionesEntrega: data.config.prompts.instruccionesEntrega,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    /**
     * Maneja el cambio del texto del prompt de instrucciones de entrega
     * @param {Event} event - Evento del input
     */
    const handleChangePromptInstruccionesEntrega = (event) => {
        setTextoInstruccionesEntrega(event.target.value);
    };

    // Funciones para pruebas de configuración
    /**
     * Maneja el cambio de la URL de prueba
     * @param {Event} event - Evento del input
     */
    const handleUrlPrueba = (event) => {
        setUrlPrueba(event.target.value);
    };

    /**
     * Maneja el cambio de la pregunta de prueba
     * @param {Event} event - Evento del input
     */
    const handleChangePreguntaPrueba = (event) => {
        setPreguntaPrueba(event.target.value);
    };

    /**
     * Envía una prueba de configuración al servidor y obtiene la respuesta del bot
     * @async
     * @function
     */
    const handleSubmitPrueba = async () => {
        if (pruebasDiarias === 0) {
            alert('Has alcanzado el límite de pruebas diarias. Por favor, vuelve mañana.');
            return;
        }

        setLoadingPrueba(true);
        setPruebasDiarias(pruebasDiarias - 1);
        let refreshToken = usuario.mercadolibre.authorization.refresh_token;

        try {
            // Construir prompts incluyendo nuevos campos de envíos SOLO si autorizado
            const promptsForTest = {
                precio: textoPrecio,
                mediosPago: textoMediosPago,
                garantia: textoGarantia,
                envios: textoEnvio,
                condicionProducto: textoCondicionProducto,
                otros: textoOtros,
            };
            if (tieneAccesoProgramacionHoraria()) {
                promptsForTest.enviosMe1 = textoEnvioMe1 || '';
                promptsForTest.enviosMe2 = textoEnvioMe2 || '';
                promptsForTest.enviosFull = textoEnvioFull || '';
                promptsForTest.enviosRetiroLocal = textoEnvioRetiroLocal || '';
                promptsForTest.enviosCustom = textoEnvioCustom || '';
            }

            const { data } = await clienteAxios.post(`/configuracion/prueba/${usuario._id}`, {
                urlPrueba: urlPrueba,
                preguntaPrueba: preguntaPrueba,
                prompts: promptsForTest,
                refreshToken,
            });
            setRespuestaPrueba(data);
        } catch (error) {
            console.log(error);
            alert('Error al procesar la prueba. Por favor, inténtalo de nuevo.');
        } finally {
            setLoadingPrueba(false);
        }
    };

    /**
     * Limpia los campos de prueba de configuración
     */
    const handleLimpiarPrueba = () => {
        setUrlPrueba('');
        setPreguntaPrueba('');
        setRespuestaPrueba('');
    };

    /**
     * Maneja el cambio del estado de la programación horaria
     * Si se desactiva, guarda automáticamente la configuración
     * @async
     * @function
     */
    const handleScheduledModeToggle = async () => {
        const newEnabledValue = !scheduledModeEnabled;
        setScheduledModeEnabled(newEnabledValue);

        // Si se está desactivando, guardar automáticamente
        if (!newEnabledValue) {
            try {
                const scheduledModeConfig = {
                    scheduledMode: {
                        enabled: false,
                        timezone,
                        workDays,
                        holidays
                    }
                };

                await clienteAxios.put(
                    `/configuracion/scheduled-mode/${usuario._id}`,
                    scheduledModeConfig
                );
                setUsuario(prevUser => ({
                    ...prevUser,
                    config: {
                        ...prevUser.config,
                        scheduledMode: scheduledModeConfig.scheduledMode
                    }
                }));
                setConfigUpdated(true);
                setTimeout(() => setConfigUpdated(false), 3000);
            } catch (error) {
                console.error('Error al desactivar programacion horaria:', error);
            }
        }
    };

    /**
     * Carga las categorias de productos del vendedor desde el backend
     */
    const loadProductCategories = async () => {
        if (!usuario?.mercadolibre?.user?.user_id) return;
        setLoadingCategories(true);
        try {
            const { data } = await clienteAxios.get(
                `/configuracion/product-categories/${usuario.mercadolibre.user.user_id}`
            );
            const rawCategories = data || [];

            const token = localStorage.getItem('token');
            const sellerId = usuario.mercadolibre.user.user_id;

            // Resolver nombres reales desde ML para cada categoria
            const resolvedCategories = await Promise.all(
                rawCategories.map(async (cat) => {
                    try {
                        const { data: mlData } = await clienteAxios.get(
                            `/v2/documents/proxy/categories/${cat.category_id}`,
                            {
                                headers: { 'Authorization': `Bearer ${token}` },
                                params: { seller_id: sellerId }
                            }
                        );
                        if (mlData && mlData.name) {
                            return {
                                ...cat,
                                name: mlData.display_name || mlData.name
                            };
                        }
                    } catch (e) {
                        // Mantener el ID como nombre si falla
                    }
                    return cat;
                })
            );

            // Ordenar alfabeticamente por nombre
            resolvedCategories.sort((a, b) =>
                (a.name || a.category_id).toLowerCase().localeCompare(
                    (b.name || b.category_id).toLowerCase(), 'es', { sensitivity: 'base' }
                )
            );

            setProductCategories(resolvedCategories);
        } catch (error) {
            console.error('Error al cargar categorias:', error);
        } finally {
            setLoadingCategories(false);
        }
    };

    /**
     * Alterna el control de confianza para una categoria especifica
     */
    const handleCategoryConfidenceToggle = async (categoryId, newValue) => {
        const updated = { ...confidenceByCategory, [categoryId]: newValue };
        setConfidenceByCategory(updated);
        setSavingCategoryConfidence(true);
        try {
            const { data } = await clienteAxios.put(
                `/configuracion/confidence-by-category/${usuario._id}`,
                { confidenceByCategory: updated }
            );
            setUsuario(prev => ({
                ...prev,
                config: data.config
            }));
        } catch (error) {
            console.error('Error al guardar confianza por categoria:', error);
            const reverted = { ...confidenceByCategory };
            setConfidenceByCategory(reverted);
        } finally {
            setSavingCategoryConfidence(false);
        }
    };

    useEffect(() => {
        if (tieneAccesoConfianza() && productCategories.length === 0 && !loadingCategories) {
            loadProductCategories();
        }
    }, [usuario]);

    /**
     * Carga las tiendas oficiales del usuario
     * @async
     * @function
     */
    const loadOfficialStores = async (forceUpdate = false) => {
        if (loadingOfficialStores) return;

        setLoadingOfficialStores(true);
        try {
            const endpoint = forceUpdate
                ? `/official-stores/update/${usuario._id}`
                : `/official-stores/${usuario._id}`;

            // ✅ AGREGAR TOKEN DE AUTENTICACIÓN
            const token = localStorage.getItem('token');
            const { data } = await clienteAxios.get(endpoint, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setOfficialStores(data.stores);
            setLastUpdatedStores(data.lastUpdated);
            setOfficialStoresLoaded(true);

            // Actualizar el contexto del usuario
            setUsuario(prevUser => ({
                ...prevUser,
                config: {
                    ...prevUser.config,
                    officialStores: {
                        stores: data.stores,
                        lastUpdated: data.lastUpdated
                    }
                }
            }));

        } catch (error) {
            console.error('Error al cargar tiendas oficiales:', error);
            setOfficialStores([]);
            setOfficialStoresLoaded(true);
        } finally {
            setLoadingOfficialStores(false);
        }
    };

    /**
     * Actualiza el saludo personalizado de una tienda oficial
     * @async
     * @param {number} officialStoreId - ID de la tienda oficial
     * @param {string} customGreeting - Nuevo saludo personalizado
     */
    const updateStoreGreeting = async (officialStoreId, customGreeting) => {
        setUpdatingStore(officialStoreId);
        try {
            // ✅ AGREGAR TOKEN DE AUTENTICACIÓN
            const token = localStorage.getItem('token');
            const { data } = await clienteAxios.put(`/official-stores/greeting/${usuario._id}`, {
                official_store_id: officialStoreId,
                customGreeting: customGreeting
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // Actualizar el estado local
            setOfficialStores(prevStores =>
                prevStores.map(store =>
                    store.official_store_id === officialStoreId
                        ? { ...store, customGreeting: customGreeting }
                        : store
                )
            );

            // Actualizar el usuario en el contexto
            setUsuario(prevUser => ({
                ...prevUser,
                config: {
                    ...prevUser.config,
                    officialStores: {
                        ...prevUser.config.officialStores,
                        stores: prevUser.config.officialStores.stores.map(store =>
                            store.official_store_id === officialStoreId
                                ? { ...store, customGreeting: customGreeting }
                                : store
                        )
                    }
                }
            }));

        } catch (error) {
            console.error('Error al actualizar saludo de tienda:', error);
        } finally {
            setUpdatingStore(null);
        }
    };

    /**
     * Funciones para manejo del saludo general
     */
    const handleEditarSaludoGeneral = () => { setEditarSaludoGeneral(true); };

    const handleActualizarSaludoGeneral = async () => {
        setEditarSaludoGeneral(false);
        try {
            const { data } = await clienteAxios.put(`/configuracion/prompts/saludo-general/${usuario._id}`, {
                config: {
                    prompts: {
                        saludoGeneral: saludoGeneral,
                    }
                }
            });
            setUsuario((prevState) => ({
                ...prevState,
                config: {
                    ...prevState.config,
                    prompts: {
                        ...prevState.config.prompts,
                        saludoGeneral: data.config.prompts.saludoGeneral,
                    },
                },
            }));
        } catch (error) {
            console.log(error);
        }
    };

    const handleChangeSaludoGeneral = (event) => { setSaludoGeneral(event.target.value); };

    // Filtrar solo las tiendas oficiales activas
    const activeOfficialStores = officialStores.filter(store => store.status === 'active');

    const mostrarPostVentaAlerta = (tipo, mensaje) => {
        setPostVentaAlerta({ tipo, mensaje });
        setTimeout(() => setPostVentaAlerta(null), 4000);
    };

    const handlePostVentaToggle = async (e) => {
        const enabled = e.target.checked;
        setPostVentaChecked(enabled);
        try {
            await clienteAxios.put(`/configuracion/postventa-chatgpt-enabled/${usuario._id}`, {
                postVentaChatGPTEnabled: enabled
            });
            mostrarPostVentaAlerta('success', 'Configuración guardada');
        } catch (error) {
            setPostVentaChecked(!enabled);
            mostrarPostVentaAlerta('error', 'Error al guardar');
        }
    };

    const handlePostVentaGuardarPrompt = async () => {
        try {
            await clienteAxios.put(`/configuracion/prompts/postventa/${usuario._id}`, {
                config: { prompts: { promptPostVenta: postVentaPrompt } }
            });
            mostrarPostVentaAlerta('success', 'Prompt guardado correctamente');
        } catch (error) {
            mostrarPostVentaAlerta('error', 'Error al guardar');
        }
    };

    const handlePostVentaToggleDelay = async (e) => {
        const enabled = e.target.checked;
        setPostVentaDelayEnabled(enabled);
        try {
            await clienteAxios.put(`/configuracion/postventa-response-delay/${usuario._id}`, {
                postVentaResponseDelay: { enabled, seconds: postVentaDelaySeconds }
            });
        } catch (error) {
            setPostVentaDelayEnabled(!enabled);
        }
    };

    const handlePostVentaDelayCommit = async () => {
        try {
            await clienteAxios.put(`/configuracion/postventa-response-delay/${usuario._id}`, {
                postVentaResponseDelay: { enabled: postVentaDelayEnabled, seconds: postVentaDelaySeconds }
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handleAgenteConversacionesToggle = async (e) => {
        const enabled = e.target.checked;
        setAgenteConversaciones(enabled);
        try {
            await clienteAxios.put(`/configuracion/agente-conversaciones/${usuario._id}`, { enabled });
            setUsuario(prev => ({ ...prev, config: { ...prev.config, agenteConversacionesEnabled: enabled } }));
        } catch (error) {
            setAgenteConversaciones(!enabled);
        }
    };

    const handleAutoGuardar = async () => {
        setAutoGuardando(true);
        try {
            const config = {
                enabled: autoEnabled,
                autoEnviarEvidenciaPNR: autoPNR,
                autoAceptarDevolucionPDD: autoPDD,
                autoReembolsoParcial: autoReembolso,
                autoAprobarDevolucionSimple: autoDevolucionSimple,
                montoMaximoAuto: autoMontoMax,
                montoMaximoDevolucionAuto: autoMontoDev,
                modoAgenteSupervisado: autoSupervisado
            };
            await clienteAxios.put(`/configuracion/automatizacion-reclamos/${usuario._id}`, { config });
            setUsuario(prev => ({ ...prev, config: { ...prev.config, automatizacionReclamos: config } }));
            mostrarPostVentaAlerta('success', 'Automatización guardada');
        } catch (e) {
            mostrarPostVentaAlerta('error', 'Error al guardar');
        }
        setAutoGuardando(false);
    };


    return (
        <>
            <Container data-tour="configuracion-titulo" maxWidth="xl" sx={{ mt: 4, mb: 4 }}>

                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                    <Tabs value={activeConfigTab} onChange={(e, v) => setActiveConfigTab(v)}>
                        <Tab label="Pre-Venta" />
                        <Tab label="Post-Venta" />
                    </Tabs>
                </Box>

                {activeConfigTab === 0 && (<>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {/* Respuestas Automáticas */}
                        <Paper
                            data-tour="config-respuestas-auto"
                            elevation={0}
                            sx={{
                                p: 3,
                                width: '100%',
                                minHeight: 280,
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                                    <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                        Respuestas Automáticas
                                    </Typography>
                                    <Typography variant="body1" gutterBottom sx={{ mb: 3 }}>
                                        Selecciona si quieres responder automáticamente las preguntas de tus publicaciones o si quieres que te sugiera respuestas para que tú las revises y edites antes de que se publiquen.
                                    </Typography>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    color="primary"
                                                    checked={checked}
                                                    onChange={handleChatGPTEnabled}
                                                    inputProps={{ 'aria-label': 'controlled' }}
                                                />

                                            }
                                            label={
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <span>Responder preguntas automáticas con ChatGPT</span>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontWeight: 'medium',
                                                            color: checked ? 'success.main' : 'text.secondary',
                                                            bgcolor: checked ? alpha(theme.palette.success.main, 0.15) : 'action.hover',
                                                            px: 1,
                                                            py: 0.25,
                                                            borderRadius: 1
                                                        }}
                                                    >
                                                        {checked ? 'ACTIVADO' : 'DESACTIVADO'}
                                                    </Typography>
                                                </Box>
                                            }
                                        />
                                        {/* Configuración de retardo: siempre visible, bloqueada sin plan PLUS */}
                                        {checked && (
                                            <Box sx={{ mt: 3 }}>
                                                {!tieneAccesoProgramacionHoraria() && (
                                                    <Alert
                                                        icon={<LockIcon fontSize="inherit" />}
                                                        action={
                                                            <Button
                                                                size="small"
                                                                variant="outlined"
                                                                onClick={() => navigate('/app/cuenta')}
                                                                sx={{ color: 'warning.main', borderColor: alpha(theme.palette.warning.main, 0.4) }}
                                                            >
                                                                Mejorar plan
                                                            </Button>
                                                        }
                                                        sx={{
                                                            mb: 2,
                                                            borderRadius: 0,
                                                            bgcolor: alpha(theme.palette.warning.main, 0.08),
                                                            border: `1px solid ${alpha(theme.palette.warning.main, 0.15)}`,
                                                            '& .MuiAlert-icon': { color: 'warning.main' },
                                                        }}
                                                    >
                                                        Requiere plan Plus o superior.
                                                    </Alert>
                                                )}
                                                <Box data-tour="config-retardo" sx={!tieneAccesoProgramacionHoraria() ? { opacity: 0.4, pointerEvents: 'none' } : {}}>
                                                    <Typography variant="subtitle1" gutterBottom>
                                                        Configuración de retardo de respuesta
                                                    </Typography>
                                                    <Typography variant="body2" gutterBottom>
                                                        Añade un retardo a las respuestas automáticas para que no parezcan generadas por un bot.
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                                                        <FormControlLabel
                                                            control={
                                                                <Switch
                                                                    color="primary"
                                                                    checked={responseDelayEnabled}
                                                                    onChange={(e) => setResponseDelayEnabled(e.target.checked)}
                                                                    disabled={!tieneAccesoProgramacionHoraria()}
                                                                />
                                                            }
                                                            label="Activar retardo"
                                                        />
                                                        {responseDelayEnabled && (
                                                            <>
                                                                <TextField
                                                                    label="Tiempo"
                                                                    type="number"
                                                                    size="small"
                                                                    value={responseDelaySeconds}
                                                                    onChange={(e) => {
                                                                        const value = Math.min(Math.max(parseInt(e.target.value) || 0, 0), 900);
                                                                        setResponseDelaySeconds(value);
                                                                    }}
                                                                    inputProps={{ min: 0, max: 900 }}
                                                                    sx={{ width: '100px' }}
                                                                />
                                                                <Typography variant="body2">
                                                                    segundos (máx. 900s / 15 min)
                                                                </Typography>
                                                                <Button
                                                                    variant="contained"
                                                                    size="small"
                                                                    onClick={handleResponseDelayChange}
                                                                    disabled={savingDelay}
                                                                >
                                                                    {savingDelay ? 'Guardando...' : 'Guardar'}
                                                                </Button>
                                                            </>
                                                        )}
                                                    </Box>
                                                    {responseDelayEnabled && responseDelaySeconds > 0 && (
                                                        <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'info.main' }}>
                                                            Las respuestas automáticas se enviarán con un retardo de {responseDelaySeconds} segundos
                                                            ({Math.floor(responseDelaySeconds / 60)}m {responseDelaySeconds % 60}s)
                                                        </Typography>
                                                    )}
                                                    {delayFeedback && (
                                                        <Alert severity={delayFeedback.type} sx={{ mt: 1.5 }} onClose={() => setDelayFeedback(null)}>
                                                            {delayFeedback.msg}
                                                        </Alert>
                                                    )}
                                                </Box>
                                                <Divider sx={{ mt: 3, mb: 2 }} />
                                                <Box sx={{ mt: 1 }}>
                                                    {!tieneAccesoConfianza() && (
                                                        <Alert
                                                            icon={<LockIcon fontSize="inherit" />}
                                                            action={
                                                                <Button
                                                                    size="small"
                                                                    variant="outlined"
                                                                    onClick={() => navigate('/app/cuenta')}
                                                                    sx={{ color: 'warning.main', borderColor: alpha(theme.palette.warning.main, 0.4) }}
                                                                >
                                                                    Mejorar plan
                                                                </Button>
                                                            }
                                                            sx={{
                                                                mb: 2,
                                                                borderRadius: 0,
                                                                bgcolor: alpha(theme.palette.warning.main, 0.08),
                                                                border: `1px solid ${alpha(theme.palette.warning.main, 0.15)}`,
                                                                '& .MuiAlert-icon': { color: 'warning.main' },
                                                            }}
                                                        >
                                                            Requiere plan Plus o superior.
                                                        </Alert>
                                                    )}
                                                <Box data-tour="config-confianza" sx={!tieneAccesoConfianza() ? { opacity: 0.4, pointerEvents: 'none' } : {}}>
                                                    <Typography variant="subtitle1" gutterBottom>
                                                        Control de confianza en respuestas
                                                        </Typography>
                                                        <Typography variant="body2" gutterBottom>
                                                            Cuando está activado, si la IA no encuentra información suficiente para responder, la pregunta queda pendiente para revisión humana en lugar de enviar una respuesta genérica.
                                                        </Typography>
                                                        <FormControlLabel
                                                            control={
                                                                <Switch
                                                                    color="primary"
                                                                    checked={requireRagOrConfidence}
                                                                    onChange={handleRequireRagOrConfidenceChange}
                                                                    disabled={!tieneAccesoConfianza()}
                                                                />
                                                            }
                                                            label={
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    <span>Solo responder si hay información suficiente</span>
                                                                    <Typography
                                                                        variant="caption"
                                                                        sx={{
                                                                            fontWeight: 'medium',
                                                                            color: requireRagOrConfidence ? 'warning.main' : 'text.secondary',
                                                                            bgcolor: requireRagOrConfidence ? alpha(theme.palette.warning.main, 0.15) : 'action.hover',
                                                                            px: 1,
                                                                            py: 0.25,
                                                                            borderRadius: 1
                                                                        }}
                                                                    >
                                                                        {requireRagOrConfidence ? 'ACTIVADO' : 'DESACTIVADO'}
                                                                    </Typography>
                                                                </Box>
                                                            }
                                                        />
                                                    {productCategories.length > 0 && (
                                                        <Box sx={{ mt: 2 }}>
                                                            <Accordion
                                                                defaultExpanded={false}
                                                                sx={{
                                                                    '&:before': { display: 'none' },
                                                                    boxShadow: 'none',
                                                                    border: '1px solid',
                                                                    borderColor: 'divider',
                                                                    borderRadius: 1,
                                                                }}
                                                            >
                                                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                                    <Box>
                                                                        <Typography variant="subtitle2">
                                                                            Control por categoria ({productCategories.length})
                                                                        </Typography>
                                                                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                                            El switch de arriba aplica a TODAS las categorias. Aca podes hacer excepciones: activa el control solo en las categorias que necesitan respuestas precisas (ej: electronicos) y deja el resto sin restricciones. Si no tocas el switch de una categoria, se comporta como dice el switch de arriba.
                                                                        </Typography>
                                                                    </Box>
                                                                </AccordionSummary>
                                                                <AccordionDetails sx={{ pt: 0 }}>
                                                                    <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 260 }}>
                                                                        <Table size="small" stickyHeader>
                                                                            <TableHead>
                                                                                <TableRow>
                                                                                    <TableCell sx={{ fontWeight: 600 }}>Categoria</TableCell>
                                                                                    <TableCell align="center" sx={{ fontWeight: 600 }}>Productos</TableCell>
                                                                                    <TableCell align="center" sx={{ fontWeight: 600 }}>Confianza</TableCell>
                                                                                </TableRow>
                                                                            </TableHead>
                                                                            <TableBody>
                                                                                {productCategories.map(cat => (
                                                                                    <TableRow key={cat.category_id} hover>
                                                                                        <TableCell>
                                                                                            <Typography variant="body2" fontWeight={500} noWrap>
                                                                                                {cat.name || cat.category_id}
                                                                                            </Typography>
                                                                                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>
                                                                                                {cat.category_id}
                                                                                            </Typography>
                                                                                        </TableCell>
                                                                                        <TableCell align="center" sx={{ fontSize: '0.8rem' }}>
                                                                                            {cat.product_count}
                                                                                        </TableCell>
                                                                                        <TableCell align="center">
                                                                                            <Switch
                                                                                                size="small"
                                                                                                color="primary"
                                                                                                checked={confidenceByCategory[cat.category_id] === true}
                                                                                                onChange={(e) => handleCategoryConfidenceToggle(cat.category_id, e.target.checked)}
                                                                                                disabled={savingCategoryConfidence}
                                                                                            />
                                                                                        </TableCell>
                                                                                    </TableRow>
                                                                                ))}
                                                                            </TableBody>
                                                                        </Table>
                                                                    </TableContainer>
                                                                    {savingCategoryConfidence && (
                                                                        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                                                                            Guardando...
                                                                        </Typography>
                                                                    )}
                                                                </AccordionDetails>
                                                            </Accordion>
                                                        </Box>
                                                    )}
                                                    {tieneAccesoConfianza() && productCategories.length === 0 && !loadingCategories && (
                                                        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                                                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                                No se encontraron categorias. Actualiza tus productos desde la seccion Documentos para ver las categorias disponibles.
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                    {loadingCategories && (
                                                        <Box sx={{ mt: 2 }}>
                                                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                                Cargando categorias...
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                    </Box>
                                                </Box>
                                    </Box>
                                )}

                                    </FormGroup>
                                </Paper>

                        {/* Programación Horaria del Bot */}
                        <Box sx={{ mb: 3 }}>
                            {!tieneAccesoProgramacionHoraria() && (
                                <Alert
                                    icon={<LockIcon fontSize="inherit" />}
                                    action={
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => navigate('/app/cuenta')}
                                            sx={{ color: 'warning.main', borderColor: alpha(theme.palette.warning.main, 0.4) }}
                                        >
                                            Mejorar plan
                                        </Button>
                                    }
                                    sx={{
                                        mb: 2,
                                        borderRadius: 0,
                                        bgcolor: alpha(theme.palette.warning.main, 0.08),
                                        border: `1px solid ${alpha(theme.palette.warning.main, 0.15)}`,
                                        '& .MuiAlert-icon': { color: 'warning.main' },
                                    }}
                                >
                                    Requiere plan Plus o superior.
                                </Alert>
                            )}
                            <Box sx={!tieneAccesoProgramacionHoraria() ? { opacity: 0.4, pointerEvents: 'none' } : {}}>
                                <Paper
                                    data-tour="config-programacion"
                                    elevation={0}
                                    sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                                >
                                    <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                        Programación Horaria del Bot
                                    </Typography>

                                    {/* NUEVO COMPONENTE DESTACADO */}
                                    <Accordion
                                        defaultExpanded={false}
                                        sx={{
                                            mb: 3,
                                            '&:before': { display: 'none' },
                                            boxShadow: 'none',
                                            border: '1px solid',
                                            borderColor: 'info.main',
                                            borderRadius: 1,
                                            position: 'relative',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        <AccordionSummary
                                            expandIcon={<ExpandMoreIcon />}
                                            aria-controls="panel-info-content"
                                            id="panel-info-header"
                                            sx={{
                                                backgroundColor: 'transparent',
                                                '&:hover': { backgroundColor: 'action.hover' }
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                                <Typography variant="subtitle1" fontWeight={600}>
                                                    🔍 Funcionamiento de la configuración horaria (haz clic para ver/ocultar)
                                                </Typography>
                                                <Box sx={{
                                                    position: 'absolute',
                                                    top: 0,
                                                    right: 58, // Ajustado para dar espacio al icono de expansión
                                                    backgroundColor: 'error.main',
                                                    color: '#fff',
                                                    px: 1,
                                                    py: 0.5,
                                                    fontSize: '0.8rem',
                                                    borderBottomLeftRadius: 4
                                                }}>
                                                    BETA
                                                </Box>
                                            </Box>
                                        </AccordionSummary>

                                        <AccordionDetails sx={{ px: 2, pt: 0, pb: 2 }}>
                                            <Typography variant="body2" paragraph sx={{ mb: 1 }}>
                                                <strong>Cuando la programación horaria está DESACTIVADA</strong>
                                            </Typography>
                                            <ul style={{ marginTop: 0, paddingLeft: '20px' }}>
                                                <li><Typography variant="body2">El sistema usa únicamente la configuración general (Responder Automáticamente configurada arriba)</Typography></li>
                                                <li><Typography variant="body2">Si el bot está activado, funcionará como hasta ahora, responde automáticamente.</Typography></li>
                                                <li><Typography variant="body2">Si está desactivado, nunca responderá automáticamente</Typography></li>
                                            </ul>

                                            <Typography variant="body2" paragraph sx={{ mb: 1, mt: 2 }}>
                                                <strong>Cuando la programación horaria está ACTIVADA</strong>
                                            </Typography>
                                            <ul style={{ marginTop: 0, paddingLeft: '20px' }}>
                                                <li><Typography variant="body2">La configuración general (Responder automáticamente) queda temporalmente sobrescrita</Typography></li>
                                                <li><Typography variant="body2">El bot solo funcionará en los días y franjas horarias que hayas configurado específicamente</Typography></li>
                                                <li><Typography variant="body2">Para las franjas no configuradas, el bot estará desactivado por defecto</Typography></li>
                                                <li><Typography variant="body2">Cada franja horaria tiene su propio switch para indicar si el bot debe estar activo o no</Typography></li>
                                            </ul>

                                            <Typography variant="body2" paragraph sx={{ mb: 1, mt: 2 }}>
                                                <strong>Ejemplo práctico</strong>
                                            </Typography>
                                            <Typography variant="body2">Configuración general: Bot activado (responde siempre)</Typography>
                                            <Typography variant="body2">Activas la programación horaria y configuras:</Typography>
                                            <ul style={{ marginTop: 0, paddingLeft: '20px' }}>
                                                <li><Typography variant="body2">Lunes a viernes: 18:00-09:00 → Bot ACTIVO (fuera de horario laboral)</Typography></li>
                                                <li><Typography variant="body2">Lunes a viernes: 09:00-18:00 → Bot INACTIVO (horario laboral)</Typography></li>
                                                <li><Typography variant="body2">Sábados y domingos: Bot ACTIVO todo el día</Typography></li>
                                            </ul>

                                            <Typography variant="body2" paragraph sx={{ mt: 1 }}>
                                                Con esta configuración:
                                            </Typography>
                                            <ul style={{ marginTop: 0, paddingLeft: '20px' }}>
                                                <li><Typography variant="body2">Durante el horario laboral de lunes a viernes, el bot NO responderá automáticamente</Typography></li>
                                                <li><Typography variant="body2">Fuera del horario laboral y fines de semana, el bot SÍ responderá automáticamente</Typography></li>
                                                <li><Typography variant="body2">Si hay un feriado específico, puedes configurarlo para que el bot se comporte como desees ese día</Typography></li>
                                            </ul>

                                            {/* NOTA IMPORTANTE SOBRE FRANJAS HORARIAS Y ZONA HORARIA */}
                                            <Box sx={{
                                                mt: 3,
                                                p: 2,
                                                borderRadius: 1,
                                                backgroundColor: alpha(theme.palette.warning.main, 0.12),
                                                border: '1px solid',
                                                borderColor: 'warning.main'
                                            }}>
                                                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                                    ⚠️ IMPORTANTE: Configura correctamente tus horarios
                                                </Typography>
                                                <Typography variant="body2" paragraph>
                                                    <strong>Sobre la zona horaria:</strong> Selecciona tu zona horaria correcta. Todas las franjas horarias
                                                    funcionan según la zona horaria que configures, no según la hora del servidor.
                                                </Typography>
                                                <Typography variant="body2">
                                                    <strong>Sobre las franjas horarias:</strong> Para evitar comportamientos inesperados:
                                                </Typography>
                                                <ul style={{ marginTop: 4, marginBottom: 4, paddingLeft: '20px' }}>
                                                    <li><Typography variant="body2">Configura el día completo (24 horas) sin dejar huecos ni solapamientos</Typography></li>
                                                    <li><Typography variant="body2">Si configuras 09:00-18:00 como inactivo, configura 18:00-09:00 como activo</Typography></li>
                                                    <li><Typography variant="body2">Las horas son en formato 24 horas (18:00 en lugar de 6:00 PM)</Typography></li>
                                                </ul>
                                                <Typography variant="body2" fontWeight={500}>
                                                    Una configuración incorrecta puede hacer que el bot responda en momentos no deseados o no responda cuando debería hacerlo.
                                                </Typography>
                                            </Box>
                                        </AccordionDetails>
                                    </Accordion>

                                    <Box sx={{ pb: 3, flex: 1 }}>
                                        <FormGroup>
                                            <FormControlLabel
                                                control={
                                                    <Switch
                                                        color="primary"
                                                        checked={scheduledModeEnabled}
                                                        onChange={handleScheduledModeToggle}
                                                        inputProps={{ 'aria-label': 'controlled' }}
                                                    />
                                                }
                                                label={
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <span>Activar programación horaria</span>
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                fontWeight: 'medium',
                                                                color: scheduledModeEnabled ? 'success.main' : 'text.secondary',
                                                                bgcolor: scheduledModeEnabled ? alpha(theme.palette.success.main, 0.15) : 'action.hover',
                                                                px: 1,
                                                                py: 0.25,
                                                                borderRadius: 1
                                                            }}
                                                        >
                                                            {scheduledModeEnabled ? 'ACTIVADO' : 'DESACTIVADO'}
                                                        </Typography>
                                                    </Box>
                                                }
                                            />
                                        </FormGroup>

                                        {scheduledModeEnabled && (
                                            <>
                                                <Box sx={{ mt: 2, mb: 3 }}>
                                                    <FormControl fullWidth>
                                                        <InputLabel id="timezone-select-label">Zona horaria</InputLabel>
                                                        <Select
                                                            labelId="timezone-select-label"
                                                            value={timezone}
                                                            label="Zona horaria"
                                                            onChange={(e) => setTimezone(e.target.value)}
                                                        >
                                                            {timezones.map((tz) => (
                                                                <MenuItem key={tz} value={tz}>{tz}</MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </Box>

                                                <Box sx={{ my: 3 }}>
                                                    <Typography variant="h6" gutterBottom>
                                                        Configuración por día de la semana
                                                    </Typography>
                                                    <Typography variant="body2" gutterBottom>
                                                        Selecciona los días y horarios en los que el bot estará disponible.
                                                    </Typography>

                                                    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                                                        {workDays.map((day, dayIndex) => (
                                                            <Accordion key={dayIndex}>
                                                                <AccordionSummary
                                                                    expandIcon={<ExpandMoreIcon />}
                                                                    aria-controls={`day-${dayIndex}-content`}
                                                                    id={`day-${dayIndex}-header`}
                                                                >
                                                                    <FormControlLabel
                                                                        onClick={(e) => e.stopPropagation()}
                                                                        onFocus={(e) => e.stopPropagation()}
                                                                        control={
                                                                            <Switch
                                                                                color="primary"
                                                                                checked={day.active}
                                                                                onChange={() => toggleDayActive(dayIndex)}
                                                                            />
                                                                        }
                                                                        label={
                                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                                <span>{dayNames[dayIndex]}</span>
                                                                                <Typography
                                                                                    variant="caption"
                                                                                    sx={{
                                                                                        fontWeight: 'medium',
                                                                                        color: day.active ? 'success.main' : 'text.secondary',
                                                                                        bgcolor: day.active ? alpha(theme.palette.success.main, 0.15) : 'action.hover',
                                                                                        px: 1,
                                                                                        py: 0.25,
                                                                                        borderRadius: 1
                                                                                    }}
                                                                                >
                                                                                    {day.active ? 'ACTIVADO' : 'DESACTIVADO'}
                                                                                </Typography>
                                                                            </Box>
                                                                        }
                                                                    />
                                                                </AccordionSummary>
                                                                <AccordionDetails>
                                                                    {day.active ? (
                                                                        <>
                                                                            {day.schedule.length === 0 ? (
                                                                                <Typography variant="body2">
                                                                                    No hay franjas horarias configuradas. Añade una.
                                                                                </Typography>
                                                                            ) : (
                                                                                <TableContainer component={Paper} variant="outlined">
                                                                                    <Table size="small">
                                                                                        <TableHead>
                                                                                            <TableRow>
                                                                                                <TableCell>Inicio</TableCell>
                                                                                                <TableCell>Fin</TableCell>
                                                                                                <TableCell align="center">Bot activo</TableCell>
                                                                                                <TableCell align="center">Acciones</TableCell>
                                                                                            </TableRow>
                                                                                        </TableHead>
                                                                                        <TableBody>
                                                                                            {day.schedule.map((slot, slotIndex) => (
                                                                                                <TableRow key={slotIndex}>
                                                                                                    <TableCell>
                                                                                                        <TimePicker
                                                                                                            ampm={false}
                                                                                                            minutesStep={1}
                                                                                                            skipDisabled={false}
                                                                                                            timeSteps={{ minutes: 1 }}
                                                                                                            views={['hours', 'minutes']}
                                                                                                            format="HH:mm"
                                                                                                            value={dayjs(`2022-01-01 ${slot.start}`)}
                                                                                                            onChange={(newValue) => updateTimeSlot(
                                                                                                                dayIndex,
                                                                                                                slotIndex,
                                                                                                                'start',
                                                                                                                newValue ? newValue.format('HH:mm') : '00:00'
                                                                                                            )}
                                                                                                        />
                                                                                                    </TableCell>
                                                                                                    <TableCell>
                                                                                                        <TimePicker
                                                                                                            ampm={false}
                                                                                                            minutesStep={1}
                                                                                                            skipDisabled={false}
                                                                                                            timeSteps={{ minutes: 1 }}
                                                                                                            views={['hours', 'minutes']}
                                                                                                            format="HH:mm"
                                                                                                            value={dayjs(`2022-01-01 ${slot.end}`)}
                                                                                                            onChange={(newValue) => updateTimeSlot(
                                                                                                                dayIndex,
                                                                                                                slotIndex,
                                                                                                                'end',
                                                                                                                newValue ? newValue.format('HH:mm') : '00:00'
                                                                                                            )}
                                                                                                        />
                                                                                                    </TableCell>
                                                                                                    <TableCell align="center">
                                                                                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                                                                            <Switch
                                                                                                                color="primary"
                                                                                                                checked={slot.botEnabled}
                                                                                                                onChange={() => updateTimeSlot(
                                                                                                                    dayIndex,
                                                                                                                    slotIndex,
                                                                                                                    'botEnabled',
                                                                                                                    !slot.botEnabled
                                                                                                                )}
                                                                                                            />
                                                                                                            <Typography
                                                                                                                variant="caption"
                                                                                                                sx={{
                                                                                                                    mt: 0.5,
                                                                                                                    fontWeight: 'medium',
                                                                                                                    color: slot.botEnabled ? 'success.main' : 'text.secondary',
                                                                                                                    bgcolor: slot.botEnabled ? alpha(theme.palette.success.main, 0.15) : 'action.hover',
                                                                                                                    px: 1,
                                                                                                                    py: 0.25,
                                                                                                                    borderRadius: 1
                                                                                                                }}
                                                                                                            >
                                                                                                                {slot.botEnabled ? 'ACTIVO' : 'INACTIVO'}
                                                                                                            </Typography>
                                                </Box>
                                                                                                    </TableCell>
                                                                                                    <TableCell align="center">
                                                                                                        <IconButton
                                                                                                            size="small"
                                                                                                            onClick={() => removeTimeSlot(dayIndex, slotIndex)}
                                                                                                        >
                                                                                                            <DeleteIcon />
                                                                                                        </IconButton>
                                                                                                    </TableCell>
                                                                                                </TableRow>
                                                                                            ))}
                                                                                        </TableBody>
                                                                                    </Table>
                                                                                </TableContainer>
                                                                            )}

                                                                            <Button
                                                                                startIcon={<AddIcon />}
                                                                                onClick={() => addTimeSlot(dayIndex)}
                                                                                variant="outlined"
                                                                                sx={{ mt: 2 }}
                                                                            >
                                                                                Añadir franja horaria
                                                                            </Button>

                                                                            <Typography variant="body2" sx={{ mt: 2 }}>
                                                                                Nota: Para cada franja horaria, selecciona si el bot debe estar activo o inactivo.
                                                                            </Typography>
                                                                        </>
                                                                    ) : (
                                                                        <Typography variant="body2">
                                                                            Activa este día para configurar franjas horarias.
                                                                        </Typography>
                                                                    )}
                                                                </AccordionDetails>
                                                            </Accordion>
                                                        ))}
                                                    </LocalizationProvider>
                                                </Box>

                                                <Divider sx={{ my: 3 }} />

                                                <Box sx={{ my: 3 }}>
                                                    <Typography variant="h6" gutterBottom>
                                                        Días especiales y feriados
                                                    </Typography>
                                                    <Typography variant="body2" gutterBottom>
                                                        Configura días específicos con reglas especiales (como feriados).
                                                    </Typography>

                                                    <Box sx={{ display: 'flex', mt: 2, mb: 3, gap: 2 }}>
                                                        <TextField
                                                            label="Fecha"
                                                            type="date"
                                                            value={newHoliday}
                                                            onChange={(e) => setNewHoliday(e.target.value)}
                                                            InputLabelProps={{
                                                                shrink: true,
                                                            }}
                                                            fullWidth
                                                        />
                                                        <FormControlLabel
                                                            control={
                                                                <Switch
                                                                    color="primary"
                                                                    checked={holidayEnabled}
                                                                    onChange={() => setHolidayEnabled(!holidayEnabled)}
                                                                />
                                                            }
                                                            label="Bot activo"
                                                        />
                                                        <Button
                                                            variant="contained"
                                                            onClick={addHoliday}
                                                            disabled={!newHoliday}
                                                        >
                                                            Añadir
                                                        </Button>
                                                    </Box>

                                                    {holidays.length > 0 ? (
                                                        <TableContainer component={Paper} variant="outlined">
                                                            <Table size="small">
                                                                <TableHead>
                                                                    <TableRow>
                                                                        <TableCell>Fecha</TableCell>
                                                                        <TableCell align="center">Bot activo</TableCell>
                                                                        <TableCell align="center">Acciones</TableCell>
                                                                    </TableRow>
                                                                </TableHead>
                                                                <TableBody>
                                                                    {holidays.map((holiday, index) => (
                                                                        <TableRow key={index}>
                                                                            <TableCell>{holiday.date}</TableCell>
                                                                            <TableCell align="center">
                                                                                {holiday.botEnabled ? "Sí" : "No"}
                                                                            </TableCell>
                                                                            <TableCell align="center">
                                                                                <IconButton
                                                                                    size="small"
                                                                                    onClick={() => removeHoliday(index)}
                                                                                >
                                                                                    <DeleteIcon />
                                                                                </IconButton>
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    ))}
                                                                </TableBody>
                                                            </Table>
                                                        </TableContainer>
                                                    ) : (
                                                        <Typography variant="body2">
                                                            No hay días especiales configurados.
                                                        </Typography>
                                                    )}
                                                </Box>

                                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                                    <Button
                                                        variant="contained"
                                                        onClick={saveScheduleConfig}
                                                    >
                                                        Guardar configuración de horarios
                                                    </Button>
                                                </Box>
                                            </>
                                        )}
                                    </Box>
                                </Paper>

                                {configUpdated && (
                                    <Alert severity="success" sx={{ mb: 2 }}>
                                        Configuración de horarios guardada correctamente.
                                    </Alert>
                                )}
                            </Box>
                            </Box>

                        {/* Tiendas Oficiales */}
                        <Box sx={{ mb: 3 }}>
                            {!tieneAccesoProgramacionHoraria() && (
                                <Alert
                                    icon={<LockIcon fontSize="inherit" />}
                                    action={
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => navigate('/app/cuenta')}
                                            sx={{ color: 'warning.main', borderColor: alpha(theme.palette.warning.main, 0.4) }}
                                        >
                                            Mejorar plan
                                        </Button>
                                    }
                                    sx={{
                                        mb: 2,
                                        borderRadius: 0,
                                        bgcolor: alpha(theme.palette.warning.main, 0.08),
                                        border: `1px solid ${alpha(theme.palette.warning.main, 0.15)}`,
                                        '& .MuiAlert-icon': { color: 'warning.main' },
                                    }}
                                >
                                    Requiere plan Plus o superior.
                                </Alert>
                            )}
                            <Box sx={!tieneAccesoProgramacionHoraria() ? { opacity: 0.4, pointerEvents: 'none' } : {}}>
                                <Paper data-tour="config-tiendas" elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                    <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                        Tiendas Oficiales
                                    </Typography>
                                    <Typography variant="body1" gutterBottom sx={{ mb: 3 }}>
                                    Configura saludos personalizados para cada una de tus tiendas oficiales en MercadoLibre.
                                    Si no tienes tiendas oficiales, esta sección estará vacía.
                                </Typography>

                                {loadingOfficialStores ? (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                                        <Typography>Cargando tiendas oficiales...</Typography>
                                    </Box>
                                ) : activeOfficialStores.length > 0 ? (
                                    <>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                            <Typography variant="subtitle1">
                                                {activeOfficialStores.length} tienda{activeOfficialStores.length !== 1 ? 's' : ''} oficial{activeOfficialStores.length !== 1 ? 'es' : ''} activa{activeOfficialStores.length !== 1 ? 's' : ''} encontrada{activeOfficialStores.length !== 1 ? 's' : ''}
                                            </Typography>
                                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                                {lastUpdatedStores && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        Última actualización: {new Date(lastUpdatedStores).toLocaleDateString('es-ES')}
                                                    </Typography>
                                                )}
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    onClick={() => loadOfficialStores(true)}
                                                    disabled={loadingOfficialStores}
                                                >
                                                    Actualizar
                                                </Button>
                                            </Box>
                                        </Box>

                                        {/* Saludo General */}
                                        <Box sx={{ mb: 3, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                                            <Typography variant="h6" gutterBottom>
                                                Saludo General (por defecto)
                                            </Typography>
                                            <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
                                                Este saludo se usará cuando el producto no pertenezca a ninguna tienda oficial específica
                                                o cuando la tienda oficial no tenga un saludo personalizado configurado.
                                            </Typography>
                                            <TextField
                                                id="saludo-general"
                                                multiline
                                                maxRows={3}
                                                minRows={2}
                                                value={saludoGeneral}
                                                disabled={!editarSaludoGeneral}
                                                onChange={handleChangeSaludoGeneral}
                                                error={saludoGeneral.length > 500}
                                                helperText={saludoGeneral.length > 500 ? `Caracteres: ${saludoGeneral.length}. Máximo 500 caracteres` : ''}
                                                fullWidth
                                                placeholder="¡Gracias por tu consulta! Quedamos a tu disposición."
                                            />
                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                                {!editarSaludoGeneral ? (
                                                    <Button variant="contained" size="small" onClick={handleEditarSaludoGeneral}>
                                                        Editar
                                                    </Button>
                                                ) : (
                                                    saludoGeneral.length <= 500 ? (
                                                        <Button variant="contained" size="small" onClick={handleActualizarSaludoGeneral}>
                                                            Actualizar
                                                        </Button>
                                                    ) : (
                                                        <Button variant="contained" size="small" disabled>
                                                            Actualizar
                                                        </Button>
                                                    )
                                                )}
                                            </Box>
                                        </Box>

                                        {/* Lista de Tiendas Oficiales */}
                                        <Grid container spacing={2}>
                                            {activeOfficialStores.map((store) => (
                                                <Grid item xs={12} md={6} key={store.official_store_id}>
                                                    <Paper
                                                        elevation={2}
                                                        sx={{
                                                            p: 2,
                                                            border: '1px solid',
                                                            borderColor: 'primary.light',
                                                            borderRadius: 2
                                                        }}
                                                    >
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                            <Box>
                                                                <Typography variant="h6" color="primary">
                                                                    {store.name}
                                                                </Typography>
                                                                <Typography variant="body2" color="text.secondary">
                                                                    ID: {store.official_store_id}
                                                                </Typography>
                                                                <Chip
                                                                    label={store.status.toUpperCase()}
                                                                    size="small"
                                                                    color={store.status === 'active' ? 'success' : 'warning'}
                                                                    sx={{ mt: 0.5 }}
                                                                />
                                                            </Box>
                                                            {store.permalink && (
                                                                <Button
                                                                    variant="outlined"
                                                                    size="small"
                                                                    href={store.permalink}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    Ver tienda
                                                                </Button>
                                                            )}
                                                        </Box>

                                                        <TextField
                                                            label="Saludo personalizado"
                                                            multiline
                                                            maxRows={4}
                                                            minRows={3}
                                                            value={store.customGreeting || ''}
                                                            onChange={(e) => {
                                                                const newStores = officialStores.map(s =>
                                                                    s.official_store_id === store.official_store_id
                                                                        ? { ...s, customGreeting: e.target.value }
                                                                        : s
                                                                );
                                                                setOfficialStores(newStores);
                                                            }}
                                                            error={(store.customGreeting || '').length > 500}
                                                            helperText={
                                                                (store.customGreeting || '').length > 500
                                                                    ? `Caracteres: ${store.customGreeting.length}. Máximo 500 caracteres`
                                                                    : 'Deja vacío para usar el saludo general'
                                                            }
                                                            fullWidth
                                                            placeholder="Saludo específico para esta tienda oficial..."
                                                            disabled={updatingStore === store.official_store_id}
                                                        />

                                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                                                            <Button
                                                                variant="contained"
                                                                size="small"
                                                                onClick={() => updateStoreGreeting(
                                                                    store.official_store_id,
                                                                    store.customGreeting || ''
                                                                )}
                                                                disabled={
                                                                    updatingStore === store.official_store_id ||
                                                                    (store.customGreeting || '').length > 500
                                                                }
                                                            >
                                                                {updatingStore === store.official_store_id ? 'Guardando...' : 'Guardar'}
                                                            </Button>
                                                        </Box>
                                                    </Paper>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </>
                                ) : (
                                    <Box sx={{ textAlign: 'center', p: 3 }}>
                                        <Typography variant="body1" color="text.secondary" gutterBottom>
                                            No se encontraron tiendas oficiales activas asociadas a tu cuenta.
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            {officialStores.length > 0 
                                                ? 'Tienes tiendas oficiales pero no están activas en este momento.'
                                                : 'Si crees que esto es un error, puedes intentar actualizar la información.'
                                            }
                                        </Typography>
                                        <Button
                                            variant="outlined"
                                            onClick={() => loadOfficialStores(true)}
                                            disabled={loadingOfficialStores}
                                            sx={{ mt: 1 }}
                                        >
                                            {loadingOfficialStores ? 'Consultando...' : 'Consultar nuevamente'}
                                        </Button>
                                    </Box>
                                )}
                            </Paper>
                            </Box>
                        </Box>

                        {usuario.appUsers.length == 0 || usuario.appUsers[0].rol == 'Admin' ? (
                        <>
                            <Paper data-tour="config-prompts" elevation={0} sx={{ mb: 2, p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                    Instrucciones para preguntas relacionadas con el precio (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                    Da instrucciones al modelo para que responda preguntas sobre el precio de un producto. Por ejemplo:
                                    El precio es el indicado en la publicación. Puedes ver el precio en la publicación. No se hacen descuentos por cantidad. No se aceptan permutas. <span style={{ fontWeight: 'bold' }}>Importante: </span>Por ahora el modelo no es bueno al leer el precio por lo que no confie que el modelo responda con el precio preciso.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-precio"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoPrecio}
                                    disabled={!editarPromptPrecio}
                                    onChange={handleChangePromptPrecio}
                                    error={textoPrecio.length > 1000}
                                    helperText={textoPrecio.length > 1000 ? `Caracteres: ${textoPrecio.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptPrecio ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptPrecio}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoPrecio.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptPrecio}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            <Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={0} sx={{ mb: 2, p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                    Instrucciones para preguntas relacionadas con los medios de pago. (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                    Da instrucciones al modelo para que responda preguntas sobre los medios de pago de un producto. Por ejemplo: Da instrucciones al modelo sobre cómo responder preguntas sobre los medios de pago de un producto. Por ejemplo: Con VISA se puede pagar hasta en 12 pagos sin interés. O puedes pagar en las siguientes redes de cobranza: .....
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-medios-pago"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoMediosPago}
                                    disabled={!editarPromptMediosPago}
                                    onChange={handleChangePromptMediosPago}
                                    error={textoMediosPago.length > 1000}
                                    helperText={textoMediosPago.length > 1000 ? `Caracteres: ${textoMediosPago.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptMediosPago ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptMediosPago}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoMediosPago.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptMediosPago}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            <Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={0} sx={{ mb: 2, p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                    Instrucciones para preguntas relacionadas con la garantía. (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                    Da instrucciones al modelo para que responda preguntas sobre la garantía de un producto. Por ejemplo: El producto tiene garantía de 6 meses. La garantía cubre defectos de fabricación. La garantía no cubre daños por mal uso.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-garantia"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoGarantia}
                                    disabled={!editarPromptGarantia}
                                    onChange={handleChangePromptGarantia}
                                    error={textoGarantia.length > 1000}
                                    helperText={textoGarantia.length > 1000 ? `Caracteres: ${textoGarantia.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptGarantia ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptGarantia}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoGarantia.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptGarantia}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            <Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={0} sx={{ mb: 2, p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                    Instrucciones para preguntas relacionadas con los envíos. (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                    Da instrucciones al modelo para que responda preguntas sobre los envíos de un producto. Por ejemplo: El envío es gratis a todo el país. El envío se realiza por MercadoEnvíos.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-envio"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoEnvio}
                                    disabled={!editarPromptEnvio}
                                    onChange={handleChangePromptEnvio}
                                    error={textoEnvio.length > 1000}
                                    helperText={textoEnvio.length > 1000 ? `Caracteres: ${textoEnvio.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                {/* Nuevos campos específicos por tipo de envío: siempre visibles */}
                                <Box data-tour="config-envios-tipo" sx={!tieneAccesoProgramacionHoraria() ? { opacity: 0.4, pointerEvents: 'none' } : {}}>
                                    {!tieneAccesoProgramacionHoraria() && (
                                        <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1, color: 'warning.main' }}>
                                            <LockIcon fontSize="inherit" />
                                            Requiere plan Plus —{' '}
                                            <Button size="small" sx={{ textTransform: 'none', p: 0, minWidth: 'auto', fontSize: 'inherit' }} onClick={() => navigate('/app/cuenta')}>
                                                mejorar plan
                                            </Button>
                                        </Typography>
                                    )}
                                    <Box sx={{ px: 2, pb: 1 }}>
                                        <Typography variant="subtitle1" sx={{ mt: 1, mb: 1 }}>Instrucciones específicas por tipo de envío</Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={12} md={6}>
                                                <TextField
                                                    label="ME1"
                                                    id="outlined-multiline-flexible-envio-me1"
                                                    multiline
                                                    maxRows={4}
                                                    minRows={3}
                                                    value={textoEnvioMe1}
                                                    disabled={!editarPromptEnvio}
                                                    onChange={(e) => setTextoEnvioMe1(e.target.value)}
                                                    error={textoEnvioMe1.length > 1000}
                                                    helperText={textoEnvioMe1.length > 1000 ? `Caracteres: ${textoEnvioMe1.length}. Máximo 1000` : ''}
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <TextField
                                                    label="ME2"
                                                    id="outlined-multiline-flexible-envio-me2"
                                                    multiline
                                                    maxRows={4}
                                                    minRows={3}
                                                    value={textoEnvioMe2}
                                                    disabled={!editarPromptEnvio}
                                                    onChange={(e) => setTextoEnvioMe2(e.target.value)}
                                                    error={textoEnvioMe2.length > 1000}
                                                    helperText={textoEnvioMe2.length > 1000 ? `Caracteres: ${textoEnvioMe2.length}. Máximo 1000` : ''}
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <TextField
                                                    label="Full (Fulfillment)"
                                                    id="outlined-multiline-flexible-envio-full"
                                                    multiline
                                                    maxRows={4}
                                                    minRows={3}
                                                    value={textoEnvioFull}
                                                    disabled={!editarPromptEnvio}
                                                    onChange={(e) => setTextoEnvioFull(e.target.value)}
                                                    error={textoEnvioFull.length > 1000}
                                                    helperText={textoEnvioFull.length > 1000 ? `Caracteres: ${textoEnvioFull.length}. Máximo 1000` : ''}
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <TextField
                                                    label="Retiro en tienda/local"
                                                    id="outlined-multiline-flexible-envio-retiro-local"
                                                    multiline
                                                    maxRows={4}
                                                    minRows={3}
                                                    value={textoEnvioRetiroLocal}
                                                    disabled={!editarPromptEnvio}
                                                    onChange={(e) => setTextoEnvioRetiroLocal(e.target.value)}
                                                    error={textoEnvioRetiroLocal.length > 1000}
                                                    helperText={textoEnvioRetiroLocal.length > 1000 ? `Caracteres: ${textoEnvioRetiroLocal.length}. Máximo 1000` : ''}
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid item xs={12}>
                                                <TextField
                                                    label="Custom / Otro"
                                                    id="outlined-multiline-flexible-envio-custom"
                                                    multiline
                                                    maxRows={4}
                                                    minRows={3}
                                                    value={textoEnvioCustom}
                                                    disabled={!editarPromptEnvio}
                                                    onChange={(e) => setTextoEnvioCustom(e.target.value)}
                                                    error={textoEnvioCustom.length > 1000}
                                                    helperText={textoEnvioCustom.length > 1000 ? `Caracteres: ${textoEnvioCustom.length}. Máximo 1000` : ''}
                                                    fullWidth
                                                />
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptEnvio ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptEnvio}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoEnvio.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptEnvio}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            <Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={0} sx={{ mb: 2, p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                    Instrucciones para preguntas relacionadas con la condición del producto. (1000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                    Da instrucciones al modelo para que responda preguntas sobre la condición del producto. Por ejemplo: El producto es nuevo. El producto es usado. El producto es reacondicionado.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-condicion-producto"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={textoCondicionProducto}
                                    disabled={!editarPromptCondicionProducto}
                                    onChange={handleChangePromptCondicionProducto}
                                    error={textoCondicionProducto.length > 1000}
                                    helperText={textoCondicionProducto.length > 1000 ? `Caracteres: ${textoCondicionProducto.length}. Ingrese como máximo 1000 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptCondicionProducto ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptCondicionProducto}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoCondicionProducto.length < 1000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptCondicionProducto}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            <Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={0} sx={{ mb: 2, p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                    Otras instrucciones importantes. (20000 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                    Da instrucciones al modelo para otros temas que consideres importantes. Por ejemplo sobre la disponibilidad del producto, sobre la reputación del vendedor, sobre la ubicación del vendedor, devoluciones, etc.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-otros"
                                    multiline
                                    maxRows={20}
                                    minRows={10}
                                    value={textoOtros}
                                    disabled={!editarPromptOtros}
                                    onChange={handleChangePromptOtros}
                                    error={textoOtros.length > 20000}
                                    helperText={textoOtros.length > 20000 ? `Caracteres: ${textoOtros.length}. Ingrese como máximo 20000 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptOtros ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptOtros}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoOtros.length < 20000 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptOtros}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            <Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            {/* Mensaje automático post-venta */}
                            <Paper elevation={0} sx={{ mb: 2, p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Typography data-tour="config-postventa" variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                    Mensaje automático post-venta (350 caracteres como máximo)
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                    Este mensaje se enviará automáticamente al comprador después de una venta exitosa y el método de envío sea a través de Mercado Envíos.
                                    Puedes incluir instrucciones sobre la entrega, información relevante para informar o coordinar con el comprador. (Mercado Libre modera los mensajes, por lo que se debe tener cuidado de no infringir las normas de Mercado Libre).
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-instrucciones-entrega"
                                    multiline
                                    maxRows={6}
                                    minRows={4}
                                    value={textoInstruccionesEntrega}
                                    disabled={!editarPromptInstruccionesEntrega}
                                    onChange={handleChangePromptInstruccionesEntrega}
                                    error={textoInstruccionesEntrega.length > 350}
                                    helperText={textoInstruccionesEntrega.length > 350 ? `Caracteres: ${textoInstruccionesEntrega.length}. Ingrese como máximo 350 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {!editarPromptInstruccionesEntrega ? (
                                        <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleEditarPromptInstruccionesEntrega}>
                                            Editar
                                        </Button>
                                    ) : (
                                        textoInstruccionesEntrega.length <= 350 ? (
                                            <Button variant="contained" size="medium" sx={{ margin: '8px' }} onClick={handleActualizarPromptInstruccionesEntrega}>
                                                Actualizar
                                            </Button>
                                        ) : (
                                            <Button variant="contained" size="medium" disabled>
                                                Actualizar
                                            </Button>
                                        )
                                    )}
                                </Box>
                            </Paper>

                            <Paper elevation={0} sx={{ mb: 2, p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                <Typography data-tour="config-prueba" variant="h5" fontWeight={700} color={'primary'} gutterBottom>
                                    Prueba tu configuración
                                </Typography>
                                <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                    De acuerdo a las instrucciones que le diste al modelo, escribe una pregunta y YoBot te responderá.<br />
                                    Usa el ID de producto de Mercadolibre.<br />
                                    Afina tus instrucciones hasta que el modelo responda de la forma que quieres.<br />
                                    Tienes 100 pruebas diarias para probar tu configuración.<br />
                                    Te quedan {pruebasDiarias} pruebas diarias.
                                </Typography>
                                <TextField
                                    id="outlined-multiline-flexible-url"
                                    label="Url del producto de Mercadolibre"
                                    minRows={2}
                                    value={urlPrueba}
                                    onChange={handleUrlPrueba}
                                    error={urlPrueba.length > 400}
                                    helperText={urlPrueba.length > 400 ? `Caracteres: ${urlPrueba.length}. Ingrese como máximo 400 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                <br />
                                <TextField
                                    id="outlined-multiline-flexible-prueba"
                                    label="Escribe una pregunta para probar tu configuración"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    value={preguntaPrueba}
                                    onChange={handleChangePreguntaPrueba}
                                    error={preguntaPrueba.length > 500}
                                    helperText={preguntaPrueba.length > 500 ? `Caracteres: ${preguntaPrueba.length}. Ingrese como máximo 500 caracteres` : ''}
                                    sx={{ mt: 1 }}
                                />
                                <br />
                                <TextField
                                    id="outlined-multiline-flexible-respuesta"
                                    label="Respuesta de YoBot"
                                    multiline
                                    maxRows={4}
                                    minRows={4}
                                    disabled
                                    value={respuestaPrueba}
                                    sx={{ mt: 1 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {urlPrueba.length < 400 && preguntaPrueba.length < 500 ? (
                                        <Button
                                            variant="contained"
                                            size="medium"
                                            sx={{ margin: '8px' }}
                                            onClick={handleSubmitPrueba}
                                            disabled={loadingPrueba}
                                        >
                                            {loadingPrueba ? 'Procesando...' : 'Probar'}
                                        </Button>
                                    ) : (
                                        <Button variant="contained" size="medium" disabled>
                                            Probar
                                        </Button>
                                    )}
                                    <Button
                                        variant="contained"
                                        size="medium"
                                        sx={{ margin: '8px' }}
                                        onClick={handleLimpiarPrueba}
                                        disabled={loadingPrueba}
                                    >
                                        Limpiar
                                    </Button>
                                </Box>
                                <Typography variant="body1" gutterBottom sx={{ marginLeft: '15px', marginBottom: '20px', marginTop: '15px', textAlign: 'center' }}>
                                    Te quedan {pruebasDiarias} pruebas diarias.
                                </Typography>
                            </Paper>
                        </>) : null}
                    </Box>
                </>)}

                {activeConfigTab === 1 && (
                    <PlanGuard requiredPlan="MAX">
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {postVentaAlerta && (
                            <Alert severity={postVentaAlerta.tipo} onClose={() => setPostVentaAlerta(null)}>
                                {postVentaAlerta.mensaje}
                            </Alert>
                        )}

                        <Paper elevation={0} sx={{ p: 3, width: '100%', minHeight: 200, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                                Respuestas Automáticas Post-Venta
                            </Typography>
                            <Typography variant="body1" gutterBottom sx={{ mb: 3 }}>
                                La IA responderá automáticamente a los mensajes de tus compradores después de la venta.
                            </Typography>
                            <FormGroup>
                                <FormControlLabel
                                    control={<Switch color="primary" checked={postVentaChecked} onChange={handlePostVentaToggle} />}
                                    label={
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <span>Responder mensajes post-venta con IA</span>
                                            <Typography variant="caption" sx={{ fontWeight: 'medium', color: postVentaChecked ? 'success.main' : 'text.secondary', bgcolor: postVentaChecked ? alpha(theme.palette.success.main, 0.15) : 'action.hover', px: 1, py: 0.25, borderRadius: 1 }}>
                                                {postVentaChecked ? 'ACTIVADO' : 'DESACTIVADO'}
                                            </Typography>
                                        </Box>
                                    }
                                />
                            </FormGroup>
                        </Paper>

                        <Paper elevation={0} sx={{ p: 3, width: '100%', minHeight: 200, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                                Retardo de Respuesta Post-Venta
                            </Typography>
                            <Typography variant="body1" gutterBottom sx={{ mb: 3 }}>
                                Añade un retardo para poder intervenir manualmente antes de que la IA responda.
                            </Typography>
                            <FormGroup>
                                <FormControlLabel
                                    control={<Switch color="primary" checked={postVentaDelayEnabled} onChange={handlePostVentaToggleDelay} />}
                                    label="Activar retraso en respuestas post-venta"
                                />
                            </FormGroup>
                            {postVentaDelayEnabled && (
                                <Box sx={{ mt: 2, px: 2 }}>
                                    <Typography variant="body2" gutterBottom>
                                        Segundos de retraso: {postVentaDelaySeconds}
                                    </Typography>
                                    <Slider value={postVentaDelaySeconds} onChange={(e, val) => setPostVentaDelaySeconds(val)} onChangeCommitted={handlePostVentaDelayCommit} min={0} max={900} step={5} valueLabelDisplay="auto" />
                                    <Typography variant="caption" color="text.secondary">
                                        La IA esperará este tiempo antes de enviar la respuesta.
                                    </Typography>
                                </Box>
                            )}
                        </Paper>

                        <Paper elevation={0} sx={{ p: 3, width: '100%', minHeight: 200, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                                Prompt Personalizado Post-Venta
                            </Typography>
                            <Typography variant="body1" gutterBottom sx={{ mb: 3 }}>
                                Instrucciones específicas que la IA tendrá en cuenta al responder mensajes post-venta.
                            </Typography>
                            <TextField
                                multiline minRows={6} maxRows={12} fullWidth
                                value={postVentaPrompt}
                                onChange={(e) => setPostVentaPrompt(e.target.value)}
                                placeholder="Ej: Dar prioridad a consultas de envío. Si el pedido está en camino, recordar que el envío tarda entre 3 y 5 días hábiles..."
                                helperText="Dejar vacío para usar solo las instrucciones generales."
                                sx={{ mb: 2 }}
                            />
                            <Button variant="contained" onClick={handlePostVentaGuardarPrompt}>
                                Guardar Prompt
                            </Button>
                        </Paper>

                        <Paper elevation={0} sx={{ p: 3, width: '100%', borderRadius: 2, border: '1px solid', borderColor: 'divider', mt: 3 }}>
                            <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                                Agente en Conversaciones Post-Venta
                            </Typography>
                            <Typography variant="body1" gutterBottom sx={{ mb: 2 }}>
                                La IA usará herramientas (consultar tracking, estado del pedido) para responder con datos reales en vez de solo texto. Si no puede resolver, deriva a humano.
                            </Typography>
                            <FormGroup>
                                <FormControlLabel
                                    control={<Switch color="primary" checked={agenteConversaciones} onChange={handleAgenteConversacionesToggle} />}
                                    label={
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <span>Activar agente con herramientas en conversaciones</span>
                                            <Typography variant="caption" sx={{ fontWeight: 'medium', color: agenteConversaciones ? 'success.main' : 'text.secondary', bgcolor: agenteConversaciones ? alpha(theme.palette.success.main, 0.15) : 'action.hover', px: 1, py: 0.25, borderRadius: 1 }}>
                                                {agenteConversaciones ? 'ACTIVADO' : 'DESACTIVADO'}
                                            </Typography>
                                        </Box>
                                    }
                                />
                            </FormGroup>
                        </Paper>

                        <Paper elevation={0} sx={{ p: 3, width: '100%', borderRadius: 2, border: '1px solid', borderColor: 'divider', mt: 3 }}>
                            <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                                Automatización de Reclamos
                            </Typography>
                            <Typography variant="body1" gutterBottom sx={{ mb: 3 }}>
                                Configurá reglas automáticas para gestionar reclamos y devoluciones sin intervención manual.
                            </Typography>

                            <FormGroup>
                                <FormControlLabel
                                    control={<Switch color="primary" checked={autoEnabled} onChange={e => setAutoEnabled(e.target.checked)} />}
                                    label={
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <span>Activar automatización de reclamos</span>
                                            <Typography variant="caption" sx={{ fontWeight: 'medium', color: autoEnabled ? 'success.main' : 'text.secondary', bgcolor: autoEnabled ? alpha(theme.palette.success.main, 0.15) : 'action.hover', px: 1, py: 0.25, borderRadius: 1 }}>
                                                {autoEnabled ? 'ACTIVADO' : 'DESACTIVADO'}
                                            </Typography>
                                        </Box>
                                    }
                                />
                            </FormGroup>

                            {autoEnabled && (
                                <Box sx={{ mt: 2 }}>
                                    <Typography variant="subtitle2" sx={{ mb: 1 }}>Producto no recibido (PNR)</Typography>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={<Switch color="primary" checked={autoPNR} onChange={e => setAutoPNR(e.target.checked)} size="small" />}
                                            label={<Typography variant="body2">Enviar evidencia de tracking automáticamente</Typography>}
                                        />
                                    </FormGroup>

                                    <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Producto con defecto / no coincide (PDD)</Typography>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={<Switch color="primary" checked={autoPDD} onChange={e => setAutoPDD(e.target.checked)} size="small" />}
                                            label={<Typography variant="body2">Aceptar devolución automáticamente</Typography>}
                                        />
                                        <FormControlLabel
                                            control={<Switch color="primary" checked={autoReembolso} onChange={e => setAutoReembolso(e.target.checked)} size="small" />}
                                            label={<Typography variant="body2">Aceptar reembolso parcial automáticamente (oferta más baja)</Typography>}
                                        />
                                    </FormGroup>

                                    <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Devolución simple</Typography>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={<Switch color="primary" checked={autoDevolucionSimple} onChange={e => setAutoDevolucionSimple(e.target.checked)} size="small" />}
                                            label={<Typography variant="body2">Aprobar devolución automáticamente por motivos simples (arrepentimiento, no le gustó, talle incorrecto)</Typography>}
                                        />
                                    </FormGroup>
                                    {autoDevolucionSimple && (
                                        <TextField
                                            label="Monto máximo para auto-aprobar devolución ($)"
                                            type="number"
                                            size="small"
                                            value={autoMontoDev || ''}
                                            onChange={e => setAutoMontoDev(Number(e.target.value))}
                                            sx={{ mt: 1, width: 220 }}
                                            InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                                        />
                                    )}

                                    <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Modo agente</Typography>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={<Switch color="primary" checked={autoSupervisado} onChange={e => setAutoSupervisado(e.target.checked)} size="small" />}
                                            label={<Typography variant="body2">Modo supervisado (acciones mutantes requieren confirmación del operador)</Typography>}
                                        />
                                    </FormGroup>

                                    <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Límites generales</Typography>
                                    <TextField
                                        label="Monto máximo para cualquier acción automática ($)"
                                        type="number"
                                        size="small"
                                        value={autoMontoMax || ''}
                                        onChange={e => setAutoMontoMax(Number(e.target.value))}
                                        sx={{ width: 220 }}
                                        helperText="0 = sin límite"
                                        InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                                    />
                                </Box>
                            )}

                            <Box sx={{ mt: 2 }}>
                                <Button variant="contained" onClick={handleAutoGuardar} disabled={autoGuardando}>
                                    {autoGuardando ? 'Guardando...' : 'Guardar automatización'}
                                </Button>
                            </Box>
                        </Paper>
                    </Box>
                    </PlanGuard>
                )}

                </Container>
        </>
    );
};
export default MostrarConfiguracion;
