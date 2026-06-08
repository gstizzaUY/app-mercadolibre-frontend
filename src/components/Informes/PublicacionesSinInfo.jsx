import { useEffect, useMemo, useState } from 'react';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';
import {
    Box, Button, Container, Typography, Chip, Link, Alert, CircularProgress,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, Tooltip, IconButton
} from '@mui/material';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import EditNoteIcon from '@mui/icons-material/EditNote';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PreviewIcon from '@mui/icons-material/Preview';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';

const PublicacionesSinInfo = () => {
    const { usuario } = useUsuario();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [currentItemId, setCurrentItemId] = useState('');
    const [currentItemTitle, setCurrentItemTitle] = useState('');
    const [currentCategoryId, setCurrentCategoryId] = useState('');
    const [currentPermalink, setCurrentPermalink] = useState('');
    const [currentPregunta, setCurrentPregunta] = useState('');
    const [currentContent, setCurrentContent] = useState('');
    const [existingContent, setExistingContent] = useState(null);
    const [loadingExisting, setLoadingExisting] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [saving, setSaving] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        const cargarDatos = async () => {
            if (!usuario?.mercadolibre?.user?.user_id) return;
            try {
                setLoading(true);
                const { data: preguntas } = await clienteAxios.get(
                    `/informes/publicaciones-sin-info/${usuario.mercadolibre.user.user_id}`
                );
                setData(preguntas || []);
            } catch (err) {
                console.error('Error cargando publicaciones sin info:', err);
                setError('No se pudieron cargar los datos.');
                setData([]);
            } finally {
                setLoading(false);
            }
        };
        cargarDatos();
    }, [usuario]);

    const handleOpenDialog = async (itemId, itemTitle, categoryId, permalink, pregunta, tieneDoc) => {
        setCurrentItemId(itemId);
        setCurrentItemTitle(itemTitle);
        setCurrentCategoryId(categoryId || '');
        setCurrentPermalink(permalink || '');
        setCurrentPregunta(pregunta || '');
        setCurrentContent('');
        setSuccessMsg('');
        setErrorMsg('');
        setExistingContent(null);
        setShowPreview(false);
        setDialogOpen(true);

        if (tieneDoc && usuario?.mercadolibre?.user?.user_id) {
            setLoadingExisting(true);
            try {
                const token = localStorage.getItem('token');
                const { data: info } = await clienteAxios.get(
                    `/informes/info-faltante/${usuario.mercadolibre.user.user_id}/${itemId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                if (info.existe && info.contenido) {
                    setExistingContent(info.contenido);
                }
            } catch (err) {
                console.error('Error cargando contenido existente:', err);
            } finally {
                setLoadingExisting(false);
            }
        }
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setCurrentItemId('');
        setCurrentContent('');
        setSuccessMsg('');
        setErrorMsg('');
    };

    const handleGuardar = async () => {
        if (!usuario?.mercadolibre?.user?.user_id) return;
        setSaving(true);
        setErrorMsg('');
        setSuccessMsg('');
        try {
            const token = localStorage.getItem('token');
            const { data: respuesta } = await clienteAxios.post(
                '/informes/agregar-info-faltante',
                {
                    seller_id: usuario.mercadolibre.user.user_id,
                    item_id: currentItemId,
                    content: currentContent,
                    product_title: currentItemTitle,
                    category_id: currentCategoryId,
                    permalink: currentPermalink,
                    pregunta_original: currentPregunta
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccessMsg(respuesta.message || 'Información guardada correctamente');
            setExistingContent(respuesta.contenido || null);

            setData(prev =>
                prev.map(row =>
                    row.item_id === currentItemId
                        ? { ...row, tieneDocumento: true, contenidoExistente: respuesta.contenido || null }
                        : row
                )
            );
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Error al guardar la información');
        } finally {
            setSaving(false);
        }
    };

    const columns = useMemo(() => [
        {
            id: 'createdAt',
            accessorFn: (row) => row.createdAt || '',
            header: 'Fecha',
            size: 120,
            filterVariant: 'date-range',
            Cell: ({ row }) => {
                const date = row.original.createdAt;
                return date ? new Date(date).toLocaleString('es-AR', {
                    day: '2-digit', month: '2-digit', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', hour12: false
                }) : '-';
            },
        },
        {
            id: 'item.title',
            accessorFn: (row) => row.item?.title || 'Sin título',
            header: 'Producto',
            size: 240,
            Cell: ({ row }) => {
                const title = row.original.item?.title || 'Sin título';
                const url = row.original.item?.permalink;
                const tieneDoc = row.original.tieneDocumento;
                return (
                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            {url ? (
                                <Link href={url} target="_blank" rel="noopener noreferrer"
                                    underline="hover" color="inherit"
                                    sx={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.3 }}>
                                    {title}
                                </Link>
                            ) : (
                                <Typography variant="body2" fontWeight={600} noWrap>
                                    {title}
                                </Typography>
                            )}
                            {tieneDoc && (
                                <Tooltip title="Ya tiene información agregada">
                                    <CheckCircleOutlineIcon sx={{ fontSize: 16, color: 'success.main', flexShrink: 0 }} />
                                </Tooltip>
                            )}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.3 }}>
                            <Typography variant="caption" color="text.secondary">
                                ID: {row.original.item_id}
                            </Typography>
                            {tieneDoc && (
                                <Chip label="Completado" size="small" color="success" variant="outlined"
                                    sx={{ height: 18, fontSize: '0.65rem', '& .MuiChip-label': { px: 0.75 } }} />
                            )}
                        </Box>
                    </Box>
                );
            },
        },
        {
            id: 'text',
            accessorFn: (row) => row.text || '',
            header: 'Pregunta del comprador',
            size: 250,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                    {row.original.text || ''}
                </Typography>
            ),
        },
        {
            id: 'answer.text',
            accessorFn: (row) => row.answer?.text || '',
            header: 'Respuesta sugerida (no enviada)',
            size: 300,
            Cell: ({ row }) => (
                <Typography variant="body2" sx={{
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    fontStyle: 'italic',
                    color: 'text.secondary'
                }}>
                    {row.original.answer?.text || 'Sin sugerencia'}
                </Typography>
            ),
        },
        {
            id: 'status',
            accessorFn: (row) => row.status || '',
            header: 'Estado',
            size: 110,
            filterVariant: 'select',
            Cell: ({ row }) => {
                const status = row.original.status;
                return (
                    <Chip
                        label={status === 'UNANSWERED' ? 'Pendiente' : 'Respondida'}
                        color={status === 'UNANSWERED' ? 'warning' : 'success'}
                        size="small"
                        variant="outlined"
                    />
                );
            },
        },
        {
            id: 'acciones',
            header: 'Acciones',
            size: 80,
            enableSorting: false,
            enableColumnFilter: false,
            Cell: ({ row }) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title={row.original.tieneDocumento
                        ? 'Editar información existente'
                        : 'Agregar información faltante para este producto'}>
                        <IconButton
                            size="small"
                            color={row.original.tieneDocumento ? 'success' : 'primary'}
                            onClick={() => handleOpenDialog(
                                row.original.item_id,
                                row.original.item?.title || 'Sin título',
                                row.original.item?.category_id || '',
                                row.original.item?.permalink || '',
                                row.original.text || '',
                                row.original.tieneDocumento
                            )}
                        >
                            <EditNoteIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            ),
        },
    ], [usuario?.mercadolibre?.user?.user_id]);

    const handleExportToExcel = (rows) => {
        const headers = [
            'Fecha', 'Producto', 'ID Publicación', 'Pregunta del comprador',
            'Respuesta sugerida', 'Estado', 'Link Publicación'
        ];

        const flattenedData = rows.map(item => ({
            'Fecha': item.createdAt ? dayjs(item.createdAt).format('DD-MM-YYYY HH:mm:ss') : '',
            'Producto': item.item?.title || 'Sin título',
            'ID Publicación': item.item_id || '',
            'Pregunta del comprador': item.text || '',
            'Respuesta sugerida': item.answer?.text || 'Sin sugerencia',
            'Estado': item.status === 'UNANSWERED' ? 'Pendiente' : 'Respondida',
            'Link Publicación': item.item?.permalink || '',
        }));

        const worksheet = XLSX.utils.json_to_sheet(flattenedData);
        const maxLengths = headers.map(header => {
            return Math.max(
                header.length,
                ...flattenedData.map(row => (row[header] ? row[header].toString().length : 0))
            );
        });
        worksheet['!cols'] = maxLengths.map(length => ({ wch: length }));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'InfoFaltante');
        const now = dayjs().format('DD-MM-YYYY_HH-mm-ss');
        XLSX.writeFile(workbook, `PublicacionesSinInfo_${now}.xlsx`);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ mt: 4 }}>
            {error && (
                <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <WarningAmberIcon color="warning" sx={{ fontSize: 32 }} />
                <Box>
                    <Typography variant="h5" fontWeight={600}>
                        Publicaciones con información faltante
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Estas son las preguntas que la IA no pudo responder por falta de datos en la
                        publicación o documentos. Revisá cada producto y agregá la información necesaria
                        para mejorar las respuestas automáticas.
                    </Typography>
                </Box>
            </Box>

            <MaterialReactTable
                muiTablePaperProps={{
                    elevation: 0,
                    sx: {
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        overflow: 'hidden',
                    }
                }}
                columns={columns}
                data={data}
                localization={{
                    ...MRT_Localization_ES,
                    noRecordsToDisplay: 'No hay publicaciones con información faltante',
                }}
                globalFilterFn="contains"
                muiTableContainerProps={{ sx: { maxHeight: 'calc(100vh - 340px)' } }}
                showPaginationBottom
                rowsSelectorOptions={[10, 25, 50, 100]}
                columnVisibilityText="Columnas"
                positionToolbarAlertBanner="bottom"
                enableRowSelection
                renderTopToolbarCustomActions={({ table }) => (
                    <Box sx={{ display: 'flex', gap: '1rem', p: '0.5rem', flexWrap: 'wrap' }}>
                        <Chip
                            label={`${data.length} preguntas retenidas`}
                            color="warning"
                            size="small"
                            variant="outlined"
                        />
                        <Button
                            color="primary"
                            onClick={() => handleExportToExcel(data)}
                            startIcon={<FileDownloadIcon />}
                            variant="contained"
                        >
                            Exportar a Excel
                        </Button>
                        <Button
                            disabled={
                                !table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()
                            }
                            onClick={() =>
                                handleExportToExcel(table.getSelectedRowModel().rows.map((row) => row.original))
                            }
                            startIcon={<FileDownloadIcon />}
                            variant="contained"
                        >
                            Exportar Selección
                        </Button>
                    </Box>
                )}
                initialState={{
                    density: 'compact',
                    showColumnFilters: true,
                    sorting: [{ id: 'createdAt', desc: true }],
                }}
                state={{
                    density: 'compact',
                }}
            />

            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <InfoOutlinedIcon color="primary" />
                    {existingContent ? 'Editar información faltante' : 'Agregar información faltante'}
                </DialogTitle>
                <DialogContent>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                        Producto: {currentItemTitle}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                        ID: {currentItemId}
                        {currentCategoryId && ` | Categoría: ${currentCategoryId}`}
                        {currentPermalink && (
                            <> | <Link href={currentPermalink} target="_blank" rel="noopener noreferrer" sx={{ fontSize: '0.75rem' }}>
                                Ver publicación <OpenInNewIcon sx={{ fontSize: 11, verticalAlign: 'middle' }} />
                            </Link></>
                        )}
                    </Typography>
                    {currentPregunta && (
                        <Alert severity="info" sx={{ mb: 2, '.MuiAlert-message': { width: '100%' } }}>
                            <Typography variant="caption" fontWeight={600}>Pregunta original del comprador:</Typography>
                            <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                                "{currentPregunta}"
                            </Typography>
                        </Alert>
                    )}
                    {loadingExisting && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <CircularProgress size={16} />
                            <Typography variant="body2" color="text.secondary">Cargando información existente...</Typography>
                        </Box>
                    )}
                    {existingContent && (
                        <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="body2" fontWeight={600} color="success.main"
                                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
                                    Ya existe información guardada para este producto
                                </Typography>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={showPreview ? null : <PreviewIcon />}
                                    onClick={() => setShowPreview(!showPreview)}
                                >
                                    {showPreview ? 'Ocultar documento' : 'Ver documento actual'}
                                </Button>
                            </Box>
                            {showPreview && (
                                <Box sx={{
                                    p: 2,
                                    borderRadius: 1,
                                    bgcolor: 'grey.100',
                                    maxHeight: 200,
                                    overflow: 'auto',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                }}>
                                    <Typography variant="caption" component="pre" sx={{
                                        whiteSpace: 'pre-wrap',
                                        wordBreak: 'break-word',
                                        fontFamily: 'monospace',
                                        fontSize: '0.75rem',
                                        m: 0,
                                    }}>
                                        {existingContent}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    )}
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {existingContent
                            ? 'Editá la información a continuación. El documento se actualizará con los nuevos datos.'
                            : 'Describí la información que falta en la publicación para que la IA pueda responder preguntas sobre este producto.'}
                        {' '}Se generará un documento estructurado con los datos del producto, la pregunta original y tu respuesta.
                    </Typography>
                    <TextField
                        label="Información del producto"
                        multiline
                        rows={10}
                        fullWidth
                        value={currentContent}
                        onChange={(e) => setCurrentContent(e.target.value)}
                        placeholder="Ej: Material: aluminio, medidas: 30x20 cm, peso: 1.5 kg, compatible con..."
                        variant="outlined"
                        disabled={saving}
                        sx={{ mt: 1 }}
                        helperText={`${currentContent.length} caracteres`}
                    />
                    {!currentContent.trim() && !saving && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                            Escribí la información que falta en la publicación para mejorar las respuestas automáticas.
                        </Alert>
                    )}
                    {successMsg && <Alert severity="success" sx={{ mt: 2 }}>{successMsg}</Alert>}
                    {errorMsg && <Alert severity="error" sx={{ mt: 2 }}>{errorMsg}</Alert>}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={handleCloseDialog} disabled={saving}>Cancelar</Button>
                    <Button
                        onClick={handleGuardar}
                        variant="contained"
                        disabled={!currentContent.trim() || saving}
                        startIcon={saving ? <CircularProgress size={18} /> : null}
                        color={existingContent ? 'success' : 'primary'}
                    >
                        {saving ? 'Guardando...' : existingContent ? 'Actualizar información' : 'Guardar información'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default PublicacionesSinInfo;
