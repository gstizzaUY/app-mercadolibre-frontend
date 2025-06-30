import React, { useState } from 'react';
import clienteAxios from '../config/axios'; // USAR TU CLIENTE AXIOS
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    LinearProgress,
    Alert,
    Stepper,
    Step,
    StepLabel,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    FormControlLabel,
    Switch,
    TextField
} from '@mui/material';
import {
    CloudUpload,
    Download,
    ExpandMore,
    CheckCircle,
    Error,
    Warning
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const Input = styled('input')({
    display: 'none',
});

const BulkImportDialog = ({ open, onClose, sellerId, sellerFolderId, onImportComplete }) => {
    const [activeStep, setActiveStep] = useState(0);
    const [selectedFile, setSelectedFile] = useState(null);
    const [importing, setImporting] = useState(false);
    const [importResults, setImportResults] = useState(null);
    const [documentNameTemplate, setDocumentNameTemplate] = useState('Características {item_id}');
    const [overwriteExisting, setOverwriteExisting] = useState(false);

    const steps = ['Seleccionar Archivo', 'Configurar Importación', 'Procesar', 'Resultados'];

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedFile(file);
            setActiveStep(1);
        }
    };

    const handleDownloadTemplate = async () => {
        try {
            const token = localStorage.getItem('token');
            
            // USAR clienteAxios en lugar de fetch
            const response = await clienteAxios.get('/v2/documents/template/download', {
                headers: { 'Authorization': `Bearer ${token}` },
                responseType: 'blob' // Importante para archivos
            });

            // Crear blob y descarga
            const blob = new Blob([response.data], { 
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
            });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'template_importacion_documentos.xlsx';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Error descargando template:', error);
            alert('Error al descargar template: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleImport = async () => {
        if (!selectedFile) return;

        setImporting(true);
        setActiveStep(2);

        try {
            const formData = new FormData();
            formData.append('importFile', selectedFile);
            formData.append('seller_id', sellerId);
            formData.append('seller_folder_id', sellerFolderId);
            formData.append('document_name_template', documentNameTemplate);
            formData.append('overwrite_existing', overwriteExisting);

            const token = localStorage.getItem('token');

            // USAR clienteAxios en lugar de fetch
            const { data: result } = await clienteAxios.post('/v2/documents/bulk-import', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            setImportResults(result);
            setActiveStep(3);
            if (onImportComplete) {
                onImportComplete(result);
            }
        } catch (error) {
            console.error('Error en importación:', error);
            setImportResults({
                message: 'Error en la importación',
                error: error.response?.data?.message || error.message
            });
            setActiveStep(3);
        } finally {
            setImporting(false);
        }
    };

    const handleClose = () => {
        setActiveStep(0);
        setSelectedFile(null);
        setImporting(false);
        setImportResults(null);
        onClose();
    };

    const renderStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Importación Masiva de Documentos
                        </Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                            Sube un archivo Excel o CSV con la información de tus productos
                        </Typography>

                        <Box sx={{ mb: 3 }}>
                            <Button
                                variant="outlined"
                                startIcon={<Download />}
                                onClick={handleDownloadTemplate}
                                sx={{ mb: 2 }}
                            >
                                Descargar Template de Ejemplo
                            </Button>
                        </Box>

                        <label htmlFor="bulk-import-file">
                            <Input
                                id="bulk-import-file"
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={handleFileSelect}
                            />
                            <Button
                                variant="contained"
                                component="span"
                                startIcon={<CloudUpload />}
                                size="large"
                            >
                                Seleccionar Archivo
                            </Button>
                        </label>

                        <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                            Formatos aceptados: .xlsx, .xls, .csv
                        </Typography>

                        <Accordion sx={{ mt: 3, textAlign: 'left' }}>
                            <AccordionSummary expandIcon={<ExpandMore />}>
                                <Typography variant="subtitle2">
                                    Estructura requerida del archivo
                                </Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" paragraph>
                                    Tu archivo debe tener al menos 2 columnas:
                                </Typography>
                                <Box component="ul" sx={{ pl: 2 }}>
                                    <li><strong>Columna 1:</strong> ID del producto (item_id, itemid, producto_id, sku)</li>
                                    <li><strong>Columna 2:</strong> Información adicional (caracteristicas, informacion, descripcion, contenido)</li>
                                </Box>
                            </AccordionDetails>
                        </Accordion>
                    </Box>
                );

            case 1:
                return (
                    <Box sx={{ py: 2 }}>
                        <Alert severity="info" sx={{ mb: 3 }}>
                            Archivo seleccionado: <strong>{selectedFile?.name}</strong>
                        </Alert>

                        <TextField
                            fullWidth
                            label="Template de nombre para documentos"
                            value={documentNameTemplate}
                            onChange={(e) => setDocumentNameTemplate(e.target.value)}
                            helperText="Usa {item_id} para insertar el ID del producto automáticamente"
                            sx={{ mb: 3 }}
                        />

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={overwriteExisting}
                                    onChange={(e) => setOverwriteExisting(e.target.checked)}
                                />
                            }
                            label="Sobrescribir documentos existentes"
                        />

                        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                            Si está desactivado, se omitirán los productos que ya tengan documentos
                        </Typography>
                    </Box>
                );

            case 2:
                return (
                    <Box sx={{ py: 3, textAlign: 'center' }}>
                        <Typography variant="h6" gutterBottom>
                            Procesando importación...
                        </Typography>
                        <LinearProgress sx={{ my: 2 }} />
                        <Typography variant="body2" color="textSecondary">
                            Por favor espera mientras procesamos tu archivo
                        </Typography>
                    </Box>
                );

            case 3:
                return (
                    <Box sx={{ py: 2 }}>
                        {importResults?.results ? (
                            <>
                                <Alert 
                                    severity={importResults.results.errors.length > 0 ? "warning" : "success"} 
                                    sx={{ mb: 3 }}
                                >
                                    {importResults.message}
                                </Alert>

                                <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
                                    <Chip 
                                        icon={<CheckCircle />} 
                                        label={`Creados: ${importResults.results.created}`} 
                                        color="success" 
                                    />
                                    <Chip 
                                        icon={<CheckCircle />} 
                                        label={`Actualizados: ${importResults.results.updated}`} 
                                        color="info" 
                                    />
                                    <Chip 
                                        icon={<Warning />} 
                                        label={`Omitidos: ${importResults.results.skipped}`} 
                                        color="warning" 
                                    />
                                    {importResults.results.errors.length > 0 && (
                                        <Chip 
                                            icon={<Error />} 
                                            label={`Errores: ${importResults.results.errors.length}`} 
                                            color="error" 
                                        />
                                    )}
                                </Box>

                                {importResults.results.errors.length > 0 && (
                                    <Accordion>
                                        <AccordionSummary expandIcon={<ExpandMore />}>
                                            <Typography variant="subtitle2">
                                                Ver errores ({importResults.results.errors.length})
                                            </Typography>
                                        </AccordionSummary>
                                        <AccordionDetails>
                                            <TableContainer component={Paper} variant="outlined">
                                                <Table size="small">
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell>Error</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {importResults.results.errors.map((error, index) => (
                                                            <TableRow key={index}>
                                                                <TableCell>
                                                                    <Typography variant="caption">
                                                                        {error}
                                                                    </Typography>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </AccordionDetails>
                                    </Accordion>
                                )}
                            </>
                        ) : (
                            <Alert severity="error">
                                {importResults?.message || 'Error desconocido'}
                            </Alert>
                        )}
                    </Box>
                );

            default:
                return null;
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CloudUpload />
                    Importación Masiva de Documentos
                </Box>
            </DialogTitle>
            
            <DialogContent>
                <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                {renderStepContent(activeStep)}
            </DialogContent>

            <DialogActions>
                <Button onClick={handleClose}>
                    {activeStep === 3 ? 'Cerrar' : 'Cancelar'}
                </Button>
                
                {activeStep === 1 && (
                    <>
                        <Button onClick={() => setActiveStep(0)}>
                            Atrás
                        </Button>
                        <Button 
                            variant="contained" 
                            onClick={handleImport}
                            disabled={!selectedFile}
                        >
                            Comenzar Importación
                        </Button>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default BulkImportDialog;