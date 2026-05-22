import React, { useState, useEffect } from 'react';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import {
    Box,
    Button,
    Container,
    Typography,
    useTheme,
    useMediaQuery,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Tooltip,
    Grid,
    Link,
    CircularProgress,
    Badge,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper
} from '@mui/material';
import { ThemeProvider } from '@mui/material';
import { mdTheme, darkTheme } from '../theme';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AttachmentIcon from '@mui/icons-material/Attachment';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import TableChartIcon from '@mui/icons-material/TableChart';
import TextSnippetIcon from '@mui/icons-material/TextSnippet'; // Nuevo ícono para TXT
import GridOnIcon from '@mui/icons-material/GridOn'; // Nuevo ícono para CSV
import { styled, alpha } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import ClearIcon from '@mui/icons-material/Clear';

// Componente para subida de archivos estilizado
const Input = styled('input')({
    display: 'none',
});

const DropZone = ({ onFilesDrop, validateFiles }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isDragging) {
            setIsDragging(true);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const files = Array.from(e.dataTransfer.files);
            const errors = validateFiles(files);

            if (errors.length > 0) {
                alert(errors.join('\n'));
                return;
            }

            onFilesDrop(files);
        }
    };

    return (
        <Box
            sx={(theme) => ({
                border: `2px dashed ${isDragging ? theme.palette.primary.main : theme.palette.divider}`,
                borderRadius: 2,
                p: 3,
                textAlign: 'center',
                backgroundColor: isDragging ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
            })}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <CloudUploadIcon sx={{ fontSize: 48, color: isDragging ? 'primary.main' : 'text.secondary' }} />
            <Typography variant="body1" sx={{ mt: 2 }}>
                {isDragging ? 'Suelta los archivos aquí' : 'Arrastra y suelta archivos aquí o haz clic para seleccionar'}
            </Typography>
            <Typography variant="caption" color="textSecondary">
                Formatos aceptados: PDF, Word, Excel y texto plano
            </Typography>

            <label htmlFor="contained-button-file">
                <Input
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain,text/csv"
                    id="contained-button-file"
                    multiple
                    type="file"
                    onChange={(e) => {
                        const files = Array.from(e.target.files);
                        const errors = validateFiles(files);
                        
                        if (errors.length > 0) {
                            alert(errors.join('\n'));
                            e.target.value = ''; // Limpiar el input
                            return;
                        }
                        
                        onFilesDrop(files);
                        e.target.value = ''; // Limpiar el input después de procesar los archivos
                    }}
                />
                <Button
                    variant="outlined"
                    component="span"
                    startIcon={<CloudUploadIcon />}
                    sx={{ mt: 2 }}
                >
                    Seleccionar archivos
                </Button>
            </label>
        </Box>
    );
};

const MostrarProductsDocs = () => {
    const { usuario } = useUsuario();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [viewDocumentsOpen, setViewDocumentsOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [loadingDocuments, setLoadingDocuments] = useState(false);
    const [userTheme, setUserTheme] = useState(usuario.config.theme);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [refreshing, setRefreshing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProducts, setFilteredProducts] = useState([]);

    // Recuperar productos del usuario
    useEffect(() => {
        const fetchProductsAndDocuments = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');

                // Obtener productos
                const { data: productsData } = await clienteAxios.get(`/products/${usuario._id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                // Obtener documentos del vendedor
                const sellerId = usuario.mercadolibre?.user?.user_id;
                const { data: documentsData } = await clienteAxios.get(`/documents/seller/${sellerId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                // Asociar documentos a productos
                const productsWithDocs = productsData.products.map(product => {
                    const productDocs = documentsData.filter(doc => doc.item_id === product.id);
                    return {
                        ...product,
                        documents: productDocs,
                        document_count: productDocs.length
                    };
                });

                setProducts(productsWithDocs);
            } catch (error) {
                console.error('Error al obtener datos:', error);
                // Manejo de error existente...
                alert(`Error al cargar productos y documentos: ${error.response?.data?.message || error.message}`);
            } finally {
                setLoading(false);
            }
        };

        fetchProductsAndDocuments();
    }, [usuario._id, usuario.mercadolibre?.user?.user_id]);

    useEffect(() => {
        console.log('Archivos seleccionados:', selectedFiles);
    }, [selectedFiles]);

    // useEffect para filtrar productos
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredProducts(products);
            return;
        }

        const filtered = products.filter(product =>
            product.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredProducts(filtered);
    }, [searchTerm, products]);


    // Validar archivos antes de permitir la subida
    const validateFiles = (files) => {
        const maxSizeInMB = 10;
        const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
        // Tipos MIME permitidos según el workflow de n8n
        const allowedTypes = [
            'application/pdf',                                                  // PDF
            'application/vnd.google-apps.document',                             // Google Docs
            'application/msword',                                               // Word .doc
            'application/vnd.ms-word',                                          // Word .doc (variante)
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // Word .docx
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // Excel .xlsx
            'application/vnd.ms-excel',                                         // Excel .xls
            'text/plain',                                                       // Texto plano .txt         
            'text/csv'                                                          // CSV
            // 
        ];

        const errors = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            if (file.size > maxSizeInBytes) {
                errors.push(`El archivo "${file.name}" excede el tamaño máximo de ${maxSizeInMB}MB`);
            }

            // Activamos la validación de tipos MIME
            if (!allowedTypes.includes(file.type)) {
                errors.push(`El archivo "${file.name}" tiene un formato no permitido (${file.type})`);
            }
        }

        return errors;
    };

    // Manejar apertura del diálogo de subida
    const handleUploadOpen = (product) => {
        setSelectedProduct(product);
        setSelectedFiles([]);
        setUploadOpen(true);
        setUploadSuccess(false);
    };

    // Manejar apertura del diálogo para ver documentos
    const handleViewDocumentsOpen = async (product) => {
        setSelectedProduct(product);
        setViewDocumentsOpen(true);
        setLoadingDocuments(true);

        try {
            // Si ya tenemos los documentos en el objeto producto, los usamos
            if (product.documents) {
                setDocuments(product.documents);
            } else {
                // Si no, los obtenemos de la API
                const token = localStorage.getItem('token');
                const sellerId = usuario.mercadolibre?.user?.user_id;

                const { data } = await clienteAxios.get(`/documents/product/${sellerId}/${product.id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                setDocuments(data);

                // Actualizamos el objeto producto con los documentos
                setProducts(prevProducts => prevProducts.map(p =>
                    p.id === product.id ? {
                        ...p,
                        documents: data,
                        document_count: data.length
                    } : p
                ));
            }
        } catch (error) {
            console.error('Error al cargar documentos:', error);
        } finally {
            setLoadingDocuments(false);
        }
    };

    // Manejar cierre de diálogos
    const handleCloseUpload = () => {
        setUploadOpen(false);
        setSelectedProduct(null);
        setSelectedFiles([]);
    };

    const handleCloseViewDocuments = () => {
        setViewDocumentsOpen(false);
        setSelectedProduct(null);
        setDocuments([]);
    };

    // Manejar selección de archivos
    const handleFileSelection = (event) => {
        const files = Array.from(event.target.files);

        // Validar archivos
        const errors = validateFiles(files);

        if (errors.length > 0) {
            alert(errors.join('\n'));
            // Limpiar el input de archivos
            event.target.value = '';
            return;
        }

        setSelectedFiles(files);
    };

    // Subir archivos al servidor
    const handleUploadFiles = async () => {
        if (!selectedFiles.length || !selectedProduct) return;

        setUploadingFile(true);

        try {
            // Obtener datos requeridos del usuario
            const sellerId = usuario.mercadolibre?.user?.user_id;
            const sellerFolderId = usuario.google_drive?.id;

            if (!sellerId || !sellerFolderId) {
                throw new Error('Faltan datos necesarios del usuario');
            }

            for (const file of selectedFiles) {
                const formData = new FormData();

                // Añadir información al formulario - asegurarnos de que todos los campos son strings
                formData.append('seller_id', sellerId.toString());
                formData.append('seller_folder_id', sellerFolderId.toString());
                formData.append('doc_id', selectedProduct.title);
                formData.append('doc_name', file.name);
                formData.append('mimeType', file.type);
                formData.append('item_id', selectedProduct.id);
                formData.append('sku', selectedProduct.id);
                formData.append('item_name', selectedProduct.title);

                // IMPORTANTE: El nombre del campo debe ser 'files'
                formData.append('files', file);

                // NO configurar Content-Type aquí, Axios lo hará automáticamente
                const token = localStorage.getItem('token');
                const response = await clienteAxios.post('/documents/upload', formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                console.log("Documento subido exitosamente:", response.data);
            }

            // Actualizar la lista de documentos para este producto
            const token = localStorage.getItem('token');
            const { data: updatedDocs } = await clienteAxios.get(`/documents/product/${sellerId}/${selectedProduct.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // Actualizar el estado local
            setProducts(prevProducts => prevProducts.map(p =>
                p.id === selectedProduct.id ? {
                    ...p,
                    documents: updatedDocs,
                    document_count: updatedDocs.length
                } : p
            ));

            setUploadSuccess(true);
            setSelectedFiles([]);

            setTimeout(() => {
                handleCloseUpload();
            }, 3000);

        } catch (error) {
            console.error('Error detallado al subir archivos:', error);
            alert('Error al subir archivos: ' + (error.response?.data?.message || error.message));
        } finally {
            setUploadingFile(false);
        }
    };


    const handleDeleteDocument = async (docId) => {
        if (!window.confirm('¿Está seguro que desea eliminar este documento?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            // Usar el nuevo endpoint para eliminar archivos
            await clienteAxios.delete(`/documents/file/${docId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // Actualizar la lista de documentos localmente
            const updatedDocs = documents.filter(doc => doc._id !== docId);
            setDocuments(updatedDocs);

            // Actualizar el contador de documentos en el producto
            setProducts(prevProducts => prevProducts.map(p =>
                p.id === selectedProduct.id ? {
                    ...p,
                    documents: updatedDocs,
                    document_count: updatedDocs.length
                } : p
            ));

        } catch (error) {
            console.error('Error al eliminar documento:', error);
            alert('Error al eliminar el documento: ' + (error.response?.data?.message || error.message));
        }
    };


    // Función para forzar la actualización
    const handleRefreshProducts = async () => {
        try {
            setRefreshing(true);
            const token = localStorage.getItem('token');

            // Usamos el parámetro refresh=true para forzar la recarga sin caché
            const { data: productsData } = await clienteAxios.get(`/products/${usuario._id}?refresh=true`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // Obtener documentos del vendedor
            const sellerId = usuario.mercadolibre?.user?.user_id;
            const { data: documentsData } = await clienteAxios.get(`/documents/seller/${sellerId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // Asociar documentos a productos
            const productsWithDocs = productsData.products.map(product => {
                const productDocs = documentsData.filter(doc => doc.item_id === product.id);
                return {
                    ...product,
                    documents: productDocs,
                    document_count: productDocs.length
                };
            });

            setProducts(productsWithDocs);
        } catch (error) {
            console.error('Error al actualizar productos:', error);
            alert('Error al actualizar los productos: ' + (error.response?.data?.message || error.message));
        } finally {
            setRefreshing(false);
        }
    };


    // función para buscar un producto específico por ID
    const handleSearchSpecificProduct = async () => {
        if (!searchTerm.trim()) return;

        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const sellerId = usuario.mercadolibre?.user?.user_id;

            // Buscar el producto específico por ID
            const { data } = await clienteAxios.get(`/products/find/${sellerId}/${searchTerm}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (data && data.product) {
                // Verificar si el producto ya existe en la lista
                const existingProductIndex = products.findIndex(p => p.id === data.product.id);

                if (existingProductIndex >= 0) {
                    // El producto ya existe, actualizar su información
                    const updatedProducts = [...products];
                    updatedProducts[existingProductIndex] = {
                        ...data.product,
                        documents: products[existingProductIndex].documents || [],
                        document_count: products[existingProductIndex].document_count || 0
                    };
                    setProducts(updatedProducts);
                } else {
                    // El producto no existe, agregarlo a la lista
                    setProducts([
                        ...products,
                        {
                            ...data.product,
                            documents: [],
                            document_count: 0
                        }
                    ]);
                }

                // Limpiar el campo de búsqueda
                setSearchTerm('');
            } else {
                alert('No se encontró el producto con el ID especificado o no pertenece a tu cuenta');
            }
        } catch (error) {
            console.error('Error al buscar producto específico:', error);
            alert('Error al buscar el producto: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };



    // Definición de columnas para la tabla con el orden solicitado
    const columns = [
        {
            accessorKey: 'thumbnail',
            header: '',
            size: 70,
            Cell: ({ row }) => (
                <img
                    src={row.original.thumbnail}
                    alt={row.original.title}
                    style={{
                        width: '50px',
                        height: 'auto',
                        maxHeight: '50px',
                        objectFit: 'contain'
                    }}
                />
            ),
        },
        {
            accessorKey: 'category_id',
            header: 'Cat',
            size: 70,
            Cell: ({ cell }) => (
                <Typography
                    variant="caption"
                    sx={{
                        fontSize: '0.8rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '90px',
                        display: 'block'
                    }}
                >
                    {cell.getValue()}
                </Typography>
            ),
        },
        {
            accessorKey: 'id',
            header: 'ID ML',
            size: 90,
            Cell: ({ cell }) => (
                <Typography
                    variant="caption"
                    sx={{
                        fontSize: '0.8rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '100px',
                        display: 'block'
                    }}
                >
                    {cell.getValue()}
                </Typography>
            ),
        },
        {
            accessorKey: 'title',
            header: 'Título',
            size: 190,
            Cell: ({ row }) => (
                <Link
                    href={row.original.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    underline="hover"
                    variant="caption"
                    sx={{
                        fontSize: '0.8rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '240px',
                        display: 'block',
                        color: 'primary.main',
                        '&:hover': {
                            color: 'primary.dark',
                        }
                    }}
                >
                    {row.original.title}
                </Link>
            ),
        },
        {
            accessorKey: 'catalog_listing',
            header: 'Catálogo',
            size: 60,
            Cell: ({ cell }) => (
                <Typography variant={isMobile ? 'caption' : 'body2'}
                    sx={{ color: cell.getValue() ? 'success.main' : 'text.secondary' }}>
                    {cell.getValue() ? 'Si' : 'No'}
                </Typography>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Estado',
            size: 60,
            Cell: ({ cell }) => {
                const status = cell.getValue();
                const color = status === 'active' ? 'success.main' : 'error.main';

                return (
                    <Typography variant={isMobile ? 'caption' : 'body1'} sx={{ color }}>
                        {status === 'active' ? 'Activa' : 'Pausada'}
                    </Typography>
                );
            },
        },
        {
            accessorKey: 'document_count',
            header: 'Documentos asociados',
            size: 40,
            Cell: ({ row }) => {
                const count = row.original.document_count || 0;

                return (
                    <Badge
                        badgeContent={count}
                        color={count > 0 ? "primary" : "default"}
                        sx={{ ml: 1 }}
                    >
                        <AttachmentIcon
                            color={count > 0 ? "primary" : "action"}
                        />
                    </Badge>
                );
            },
        },
        {
            id: 'acciones',
            header: 'Documentos',
            size: 150,
            Cell: ({ row }) => {
                const docCount = row.original.document_count || 0;

                return (
                    <Box sx={{
                        display: 'flex',
                        gap: '0.5rem',
                        justifyContent: 'center'
                    }}>
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            startIcon={<UploadFileIcon />}
                            onClick={() => handleUploadOpen(row.original)}
                        >
                            Subir
                        </Button>

                        {docCount > 0 && (
                            <Button
                                variant="outlined"
                                color="primary"
                                size="small"
                                startIcon={<AttachmentIcon />}
                                onClick={() => handleViewDocumentsOpen(row.original)}
                            >
                                Ver
                            </Button>
                        )}
                    </Box>
                );
            },
        },
    ];

    return (
        <>
            <ThemeProvider theme={userTheme === 'dark' ? darkTheme : mdTheme}>
                <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                    <Typography
                        variant={isMobile ? 'h5' : 'h5'}
                        fontWeight={700}
                        color="primary"
                        gutterBottom>
                        Productos y Documentación
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleRefreshProducts}
                                startIcon={refreshing ? <CircularProgress size={20} color="inherit" /> : null}
                                disabled={refreshing}
                            >
                                {refreshing ? 'Actualizando...' : 'Actualizar productos'}
                            </Button>
                            <Typography variant="body2" color="textSecondary">
                                {products.length} productos cargados
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', width: '350px' }}>
                            <TextField
                                fullWidth
                                size="small"
                                variant="outlined"
                                label="Buscar por ID o título"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{
                                    endAdornment: searchTerm && (
                                        <InputAdornment position="end">
                                            <IconButton size="small" onClick={() => setSearchTerm('')}>
                                                <ClearIcon fontSize="small" />
                                            </IconButton>
                                        </InputAdornment>
                                    )
                                }}
                            />
                            <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                disabled={!searchTerm.trim() || loading}
                                onClick={handleSearchSpecificProduct}
                                sx={{ ml: 1, whiteSpace: 'nowrap', flexShrink: 0 }}
                            >
                                Buscar en ML
                            </Button>
                        </Box>
                    </Box>

                    {loading ? (
                        <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                            <CircularProgress />
                        </Box>
                    ) : (
                        <MaterialReactTable
                            columns={columns}
                            // data={products}
                            data={filteredProducts}
                            localization={MRT_Localization_ES}
                            globalFilterFn="contains"
                            enableColumnOrdering
                            enableStickyHeader
                            enableStickyFooter
                            muiTableContainerProps={{ sx: { maxHeight: 'calc(100vh - 300px)' } }}
                            muiTablePaperProps={{
                                elevation: userTheme === 'dark' ? 0 : 1,
                                sx: {
                                    borderRadius: '10px',
                                },
                            }}
                            muiTableHeadCellProps={{
                                sx: (theme) => ({
                                    backgroundColor: theme.palette.background.paper,
                                }),
                            }}
                            initialState={{
                                sorting: [{ id: 'title', desc: false }],
                            }}
                            renderRowActions={({ row }) => {
                                const docCount = row.original.document_count || 0;

                                return (
                                    <Box sx={{
                                        display: 'flex',
                                        gap: '0.5rem',
                                        justifyContent: 'center',
                                        padding: '8px'
                                    }}>
                                        <Tooltip title="Subir documentos">
                                            <IconButton
                                                color="primary"
                                                onClick={() => handleUploadOpen(row.original)}
                                                sx={{
                                                    border: '1px solid',
                                                    borderColor: 'primary.main',
                                                    backgroundColor: 'primary.light',
                                                    '&:hover': {
                                                        backgroundColor: 'primary.main',
                                                        color: '#fff'
                                                    }
                                                }}
                                                size="medium"
                                            >
                                                <UploadFileIcon />
                                            </IconButton>
                                        </Tooltip>

                                        {docCount > 0 && (
                                            <Tooltip title="Ver documentos asociados">
                                                <IconButton
                                                    color="default"
                                                    onClick={() => handleViewDocumentsOpen(row.original)}
                                                    sx={{
                                                        border: '1px solid',
                                                        borderColor: 'divider'
                                                    }}
                                                    size="medium"
                                                >
                                                    <AttachmentIcon />
                                                </IconButton>
                                            </Tooltip>
                                        )}

                                        <Tooltip title="Ver en Mercado Libre">
                                            <IconButton
                                                color="info"
                                                component="a"
                                                href={row.original.permalink}
                                                target="_blank"
                                                sx={{
                                                    border: '1px solid',
                                                    borderColor: 'info.main'
                                                }}
                                                size="medium"
                                            >
                                                <VisibilityIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                );
                            }}
                        // Se elimina renderDetailPanel para quitar la parte colapsable
                        />
                    )}

                    {/* Diálogo para subida de archivos */}
                    <Dialog open={uploadOpen} onClose={handleCloseUpload} maxWidth="sm" fullWidth>
                        <DialogTitle>
                            {uploadSuccess ?
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CloudUploadIcon color="success" />
                                    Documentos subidos con éxito
                                </Box> :
                                `Subir documentos: ${selectedProduct?.title || ''}`
                            }
                        </DialogTitle>

                        {uploadSuccess ? (
                            <DialogContent sx={{ py: 2 }}>
                                <Alert severity="success" icon={false}>
                                    <Typography variant="body2">
                                        Los documentos han sido asociados correctamente al producto.
                                    </Typography>
                                </Alert>
                            </DialogContent>
                        ) : (
                            <DialogContent sx={{ py: 2 }}>
                                {/* Información de formato + drop zone integrados */}
                                <Box
                                    sx={{
                                        border: '2px dashed',
                                        borderColor: 'divider',
                                        borderRadius: 2,
                                        p: 2,
                                        backgroundColor: 'action.hover',
                                        mb: 2,
                                        position: 'relative'
                                    }}
                                    onDragEnter={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                    }}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();

                                        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                                            const files = Array.from(e.dataTransfer.files);
                                            const errors = validateFiles(files);

                                            if (errors.length > 0) {
                                                alert(errors.join('\n'));
                                                return;
                                            }
                                            setSelectedFiles(files);
                                        }
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <CloudUploadIcon color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="subtitle2">
                                            Arrastra aquí o selecciona archivos (PDF, Word, Excel, csv, TXT)
                                        </Typography>
                                    </Box>

                                    <label htmlFor="file-upload-direct">
                                        <input
                                            id="file-upload-direct"
                                            type="file"
                                            multiple
                                            accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                                const files = Array.from(e.target.files);
                                                const errors = validateFiles(files);

                                                if (errors.length > 0) {
                                                    alert(errors.join('\n'));
                                                    e.target.value = '';
                                                    return;
                                                }
                                                setSelectedFiles(files);
                                            }}
                                        />
                                        <Button
                                            variant="outlined"
                                            component="span"
                                            size="small"
                                            startIcon={<CloudUploadIcon />}
                                        >
                                            Seleccionar
                                        </Button>
                                    </label>

                                    <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 1 }}>
                                        Tamaño máximo: 10MB por archivo
                                    </Typography>
                                </Box>

                                {/* Lista de archivos seleccionados como chips */}
                                {selectedFiles.length > 0 && (
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="body2" sx={{ mb: 1 }}>
                                            {selectedFiles.length} archivo(s) seleccionado(s):
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                            {selectedFiles.map((file, index) => {
                                                // Determinar icono según tipo de archivo
                                                let icon = <AttachmentIcon fontSize="small" />;
                                                if (file.type.includes('pdf')) {
                                                    icon = <PictureAsPdfIcon fontSize="small" sx={{ color: 'error.main' }} />;
                                                } else if (file.type.includes('word') || file.type.includes('document')) {
                                                    icon = <DescriptionIcon fontSize="small" sx={{ color: 'primary.main' }} />;
                                                } else if (file.type.includes('sheet') || file.type.includes('excel')) {
                                                    icon = <TableChartIcon fontSize="small" sx={{ color: 'success.main' }} />;
                                                } else if (file.type.includes('csv') || file.name.endsWith('.csv')) {
                                                    icon = <GridOnIcon fontSize="small" sx={{ color: 'info.main' }} />;
                                                } else if (file.type.includes('plain') || file.name.endsWith('.txt')) {
                                                    icon = <TextSnippetIcon fontSize="small" sx={{ color: 'secondary.main' }} />;
                                                }

                                                return (
                                                    <Tooltip title={`${file.name} (${(file.size / 1024).toFixed(2)} KB)`} key={index}>
                                                        <Box
                                                            sx={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                border: '1px solid',
                                                                borderColor: 'divider',
                                                                borderRadius: 1,
                                                                p: 0.5,
                                                                pl: 1,
                                                                maxWidth: '180px'
                                                            }}
                                                        >
                                                            {icon}
                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    ml: 0.5,
                                                                    maxWidth: '120px',
                                                                    whiteSpace: 'nowrap',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis'
                                                                }}
                                                            >
                                                                {file.name}
                                                            </Typography>
                                                        </Box>
                                                    </Tooltip>
                                                );
                                            })}
                                        </Box>
                                    </Box>
                                )}
                            </DialogContent>
                        )}

                        <DialogActions sx={{ px: 3, pb: 2 }}>
                            {uploadSuccess ? (
                                <Button onClick={handleCloseUpload} variant="contained" color="primary" fullWidth>
                                    Cerrar
                                </Button>
                            ) : (
                                <>
                                    <Button onClick={handleCloseUpload} variant="outlined" disabled={uploadingFile}>
                                        Cancelar
                                    </Button>
                                    <Button
                                        onClick={handleUploadFiles}
                                        variant="contained"
                                        color="primary"
                                        disabled={!selectedFiles.length || uploadingFile}
                                        startIcon={uploadingFile ? <CircularProgress size={20} /> : <CloudUploadIcon />}
                                    >
                                        {uploadingFile ? 'Subiendo...' : 'Subir'}
                                    </Button>
                                </>
                            )}
                        </DialogActions>
                    </Dialog>

                    {/* Diálogo para ver documentos asociados como tabla */}
                    <Dialog open={viewDocumentsOpen} onClose={handleCloseViewDocuments} maxWidth="md" fullWidth>
                        <DialogTitle>
                            Documentos asociados a: {selectedProduct?.title || ''}
                        </DialogTitle>
                        <DialogContent>
                            {loadingDocuments ? (
                                <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                                    <CircularProgress />
                                </Box>
                            ) : documents.length > 0 ? (
                                <TableContainer component={Paper} sx={{ mt: 2 }}>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Tipo</TableCell>
                                                <TableCell>Nombre del archivo</TableCell>
                                                <TableCell>Fecha de subida</TableCell>
                                                <TableCell align="center">Acciones</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {documents.map((doc, index) => (
                                                <TableRow key={index} hover>
                                                    <TableCell>
                                                        {doc.document_type.includes('pdf') ? (
                                                            <PictureAsPdfIcon sx={{ color: 'error.main' }} />
                                                        ) : doc.document_type.includes('word') || doc.document_type.includes('document') ? (
                                                            <DescriptionIcon sx={{ color: 'primary.main' }} />
                                                        ) : doc.document_type.includes('sheet') || doc.document_type.includes('excel') ? (
                                                            <TableChartIcon sx={{ color: 'success.main' }} />
                                                        ) : doc.document_type.includes('csv') || doc.document_name.endsWith('.csv') ? (
                                                            <GridOnIcon sx={{ color: 'info.main' }} />
                                                        ) : doc.document_type.includes('plain') || doc.document_name.endsWith('.txt') ? (
                                                            <TextSnippetIcon sx={{ color: 'secondary.main' }} />
                                                        ) : (
                                                            <AttachmentIcon sx={{ color: 'info.main' }} />
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Link
                                                            href={doc.file_url}
                                                            target="_blank"
                                                            underline="hover"
                                                            rel="noopener noreferrer"
                                                        >
                                                            {doc.document_name}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell>
                                                        {new Date(doc.upload_date).toLocaleDateString()}
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                                                            <Tooltip title="Ver documento">
                                                                <IconButton
                                                                    size="small"
                                                                    color="primary"
                                                                    href={doc.file_url}
                                                                    target="_blank"
                                                                >
                                                                    <VisibilityIcon fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Eliminar documento">
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => handleDeleteDocument(doc._id)}
                                                                >
                                                                    <DeleteIcon fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            ) : (
                                <Box sx={{ textAlign: 'center', py: 4 }}>
                                    <Typography variant="body1" color="textSecondary">
                                        No hay documentos asociados a este producto
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={() => {
                                            handleCloseViewDocuments();
                                            handleUploadOpen(selectedProduct);
                                        }}
                                        sx={{ mt: 2 }}
                                        startIcon={<UploadFileIcon />}
                                    >
                                        Subir documentos
                                    </Button>
                                </Box>
                            )}
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleCloseViewDocuments} variant="outlined">Cerrar</Button>
                        </DialogActions>
                    </Dialog>
                </Container>
            </ThemeProvider>
        </>
    );
};

export default MostrarProductsDocs;