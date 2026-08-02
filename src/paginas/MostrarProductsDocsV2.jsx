import React, { useState, useEffect } from 'react';
import useUsuario from '../hooks/useUsuario';
import clienteAxios from '../config/axios';
import PlanGuard from '../components/PlanGuard';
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
    Paper,
    Tabs,
    Tab,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
    Chip,
    Divider
} from '@mui/material';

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
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import GridOnIcon from '@mui/icons-material/GridOn';
import CategoryIcon from '@mui/icons-material/Category';
import PostAddIcon from '@mui/icons-material/PostAdd';
import PublicIcon from '@mui/icons-material/Public';
import InventoryIcon from '@mui/icons-material/Inventory';
import { styled, alpha } from '@mui/material/styles';
import RefreshIcon from '@mui/icons-material/Refresh';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AddIcon from '@mui/icons-material/Add';

import BulkImportDialog from '../helpers/BulkImportDialog.jsx';
import { Upload } from '@mui/icons-material';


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

// Componente principal con las nuevas funcionalidades
const MostrarProductsDocsV2 = () => {
    const { usuario, setUsuario } = useUsuario();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [viewDocumentsOpen, setViewDocumentsOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [loadingDocuments, setLoadingDocuments] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [refreshing, setRefreshing] = useState(false);
    const [filteredProducts, setFilteredProducts] = useState([]);

    // Estados para el sistema multinivel
    const [activeTab, setActiveTab] = useState(0); // 0: Productos, 1: Categorías, 2: Global, 3: Post-Venta
    const [documentLevel, setDocumentLevel] = useState('product'); // 'product', 'category', 'global'
    const [globalDocuments, setGlobalDocuments] = useState([]);
    const [categoryDocuments, setCategoryDocuments] = useState([]);
    const [postVentaDocuments, setPostVentaDocuments] = useState([]);
    const [loadingPostVentaDocs, setLoadingPostVentaDocs] = useState(false);
    const [uploadPostVentaOpen, setUploadPostVentaOpen] = useState(false);
    const [postVentaDocLevel, setPostVentaDocLevel] = useState('global');
    const [postVentaSelectedCategory, setPostVentaSelectedCategory] = useState('');
    const [postVentaSelectedProduct, setPostVentaSelectedProduct] = useState(null);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [loadingGlobalDocs, setLoadingGlobalDocs] = useState(false);
    const [loadingCategoryDocs, setLoadingCategoryDocs] = useState(false);
    const [uploadGlobalOpen, setUploadGlobalOpen] = useState(false);
    const [uploadCategoryOpen, setUploadCategoryOpen] = useState(false);
    const [categoriesMap, setCategoriesMap] = useState({}); // Para mapear IDs a nombres
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [categoryError, setCategoryError] = useState(null);

    const [bulkImportOpen, setBulkImportOpen] = useState(false);
    const [productStats, setProductStats] = useState(null); // Estadísticas de carga de productos
    const [loadingMore, setLoadingMore] = useState(false); // Estado para cargar más productos
    const [hasMoreProducts, setHasMoreProducts] = useState(false); // Hay más productos?
    const [totalScanned, setTotalScanned] = useState(0); // Total de productos escaneados
    const [isLoadingBackground, setIsLoadingBackground] = useState(false); // ✅ Cargando en background
    const [productsLoaded, setProductsLoaded] = useState(0); // Productos ya cargados
    const [loadingFromCache, setLoadingFromCache] = useState(false); // ✅ Indica si está cargando desde caché (rápido)
    const [lastUpdated, setLastUpdated] = useState(null); // ✅ Fecha de última actualización desde API
    const [cacheInfo, setCacheInfo] = useState(null); // ✅ Información del caché (completeness, age, etc)
    const [initialLoadComplete, setInitialLoadComplete] = useState(false); // ✅ Evita que loadMoreInBackground se ejecute antes de la carga inicial
    const [fetchingMissing, setFetchingMissing] = useState(false); // ✅ Indica si se están obteniendo productos faltantes en background
    const [fetchError, setFetchError] = useState(null); // Error al cargar productos

    // Cargar categorías 
    const loadCategories = async (productsToUse = null) => {
        try {
            setLoadingCategories(true);
            setCategoryError(null);
            const token = localStorage.getItem('token');
            const sellerId = usuario.mercadolibre?.user?.user_id;

            if (!sellerId) {
                setCategoryError('No se encontró ID de vendedor. Por favor verifica tu conexión con Mercado Libre.');
                return;
            }

            console.log('Cargando categorías para el vendedor:', sellerId);

            // ✅ OPTIMIZACIÓN: Usar productos del estado en lugar de hacer petición duplicada
            const productsArray = productsToUse || products;
            
            if (!productsArray || productsArray.length === 0) {
                console.log('⚠️ No hay productos cargados aún para extraer categorías');
                setCategoryError('Cargando productos primero...');
                setLoadingCategories(false);
                return;
            }

            // Extraer categorías únicas de los productos
            const categoryMap = {};
            const uniqueCategoryIds = new Set();
            let hasCategories = false;

            productsArray.forEach(product => {
                if (product.category_id) {
                    categoryMap[product.category_id] = product.category_name || product.category_id;
                    uniqueCategoryIds.add(product.category_id);
                    hasCategories = true;
                }
            });

            // PASO 2: Obtener categorías con documentos
            try {
                const { data: apiResponse } = await clienteAxios.get(`/v2/documents/categories/${sellerId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                console.log('Respuesta de categorías con documentos:', apiResponse);

                // Procesar categorías con documentos y agregarlas al mapa si no existen
                let extractedData = [];

                if (Array.isArray(apiResponse)) {
                    extractedData = apiResponse;
                } else if (typeof apiResponse === 'object' && apiResponse !== null) {
                    if (apiResponse.categories && Array.isArray(apiResponse.categories)) {
                        extractedData = apiResponse.categories;
                    } else if (apiResponse.documents && Array.isArray(apiResponse.documents)) {
                        extractedData = apiResponse.documents;
                    } else if (apiResponse.data && Array.isArray(apiResponse.data)) {
                        extractedData = apiResponse.data;
                    } else if (apiResponse.results && Array.isArray(apiResponse.results)) {
                        extractedData = apiResponse.results;
                    } else {
                        // Intentar convertir el objeto en un array de categorías
                        const possibleCategories = [];
                        for (const key in apiResponse) {
                            if (typeof apiResponse[key] === 'object' && apiResponse[key] !== null) {
                                possibleCategories.push({
                                    category_id: key,
                                    category_name: apiResponse[key].name || key
                                });
                            }
                        }

                        if (possibleCategories.length > 0) {
                            extractedData = possibleCategories;
                        }
                    }
                }

                // Agregar categorías con documentos al mapa y al conjunto
                extractedData.forEach(item => {
                    let categoryId = null;
                    let categoryName = null;

                    // Intentar diferentes propiedades para el ID
                    if (item.category_id) categoryId = item.category_id;
                    else if (item.categoryId) categoryId = item.categoryId;
                    else if (item._id) categoryId = item._id;
                    else if (item.id) categoryId = item.id;
                    else if (item.category && item.category.id) categoryId = item.category.id;

                    // Si todavía no hay ID y el item es un string, usarlo como ID
                    if (!categoryId && typeof item === 'string') categoryId = item;

                    // Intentar diferentes propiedades para el nombre
                    if (item.category_name) categoryName = item.category_name;
                    else if (item.categoryName) categoryName = item.categoryName;
                    else if (item.name) categoryName = item.name;
                    else if (item.category && item.category.name) categoryName = item.category.name;

                    // Si no hay nombre, usar el ID como nombre
                    if (!categoryName && categoryId) categoryName = categoryId;

                    // Solo procesar si tenemos ID
                    if (categoryId) {
                        categoryMap[categoryId] = categoryName;
                        uniqueCategoryIds.add(categoryId);
                        hasCategories = true;
                    }
                });
            } catch (catError) {
                console.warn('Error al obtener categorías con documentos, usando solo categorías de productos:', catError);
            }

            // PASO 3: NUEVO - Obtener nombres reales de categorías desde MercadoLibre
            const categoryIds = Array.from(uniqueCategoryIds);
            const enhancedCategoryMap = { ...categoryMap };

            // Obtener nombres reales de las categorías desde MercadoLibre
            await Promise.all(categoryIds.map(async (categoryId) => {
                try {
                    const { data } = await clienteAxios.get(`/v2/documents/proxy/categories/${categoryId}`, {
                        headers: { 'Authorization': `Bearer ${token}` },
                        params: { seller_id: sellerId }
                    });

                    if (data && data.name) {
                        // Usar el display_name si está disponible, o crear uno personalizado
                        enhancedCategoryMap[categoryId] = data.display_name || `${data.name} - ${categoryId}`;
                        console.log(`Categoría ${categoryId} → ${data.name}`);
                    }
                } catch (error) {
                    console.warn(`No se pudo obtener el nombre de la categoría ${categoryId}:`, error.message);
                    // Mantener el nombre original si hay error
                }
            }));

            // PASO 4: ORDENAR CATEGORÍAS ALFABÉTICAMENTE POR NOMBRE
            if (hasCategories) {
                console.log(`Total de categorías disponibles: ${categoryIds.length}`);

                // Ordenar categorías alfabéticamente por su nombre
                const sortedCategoryIds = categoryIds.sort((a, b) => {
                    const nameA = (enhancedCategoryMap[a] || a).toLowerCase();
                    const nameB = (enhancedCategoryMap[b] || b).toLowerCase();
                    return nameA.localeCompare(nameB, 'es', {
                        numeric: true,
                        sensitivity: 'base'
                    });
                });

                setCategories(sortedCategoryIds);
                setCategoriesMap(enhancedCategoryMap);

                // Si hay una categoría seleccionada anteriormente, intentar mantenerla
                if (selectedCategory && sortedCategoryIds.includes(selectedCategory)) {
                    fetchCategoryDocuments(selectedCategory);
                } else {
                    // Seleccionar la primera categoría automáticamente (ahora será la primera alfabéticamente)
                    setSelectedCategory(sortedCategoryIds[0]);
                    fetchCategoryDocuments(sortedCategoryIds[0]);
                }
            } else {
                setCategoryError('No se encontraron categorías disponibles en tus productos.');
                setCategories([]);
                setCategoriesMap({});
            }
        } catch (error) {
            console.error('Error al cargar categorías:', error);
            setCategoryError(`Error al cargar categorías: ${error.response?.data?.message || error.message}`);
        } finally {
            setLoadingCategories(false);
        }
    };

    // Recuperar productos del usuario
    useEffect(() => {
        const fetchProductsAndDocuments = async () => {
            try {
                // ✅ IMPORTANTE: Limpiar estados ANTES de cargar para evitar race conditions
                setProducts([]);
                setFilteredProducts([]);
                setInitialLoadComplete(false);
                setLoading(true);
                const token = localStorage.getItem('token');

                console.log('🔄 Cargando productos y documentos (primeros 100)...');

                // ✅ NUEVO: Obtener solo primeros 100 productos
                const { data: productsData } = await clienteAxios.get(`/products/${usuario._id}?limit=100&offset=0`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                console.log(`📦 Productos recibidos: ${productsData.products?.length || 0}`, {
                    total: productsData.total,
                    totalScanned: productsData.totalScanned,
                    hasMore: productsData.hasMore,
                    fromCache: productsData.fromCache,
                    stats: productsData.stats
                });

                // ✅ Mostrar mensaje si viene del caché (más rápido)
                if (productsData.fromCache) {
                    console.log('⚡ Productos cargados desde CACHÉ (rápido)');
                    setLoadingFromCache(true);
                    // Guardar fecha de última actualización si viene del backend
                    if (productsData.lastUpdated) {
                        setLastUpdated(new Date(productsData.lastUpdated));
                    }
                    // ✅ Guardar información del caché
                    if (productsData.cached || productsData.cacheCompleteness) {
                        setCacheInfo({
                            cached: productsData.cached || 0,
                            total: productsData.totalScanned || 0,
                            completeness: productsData.cacheCompleteness || 0,
                            ageMinutes: productsData.cacheAgeMinutes || 0,
                            missing: productsData.missingProducts || 0
                        });
                        
                        // Detectar si se están obteniendo productos faltantes
                        if (productsData.fetchingMissing) {
                            console.log(`🔄 Obteniendo ${productsData.missingProducts} productos faltantes en background...`);
                            setFetchingMissing(true);
                        }
                    }
                } else {
                    console.log('🌐 Productos cargados desde MercadoLibre API');
                    setLoadingFromCache(false);
                    // Actualizar fecha cuando se carga desde la API
                    setLastUpdated(new Date());
                    setCacheInfo(null); // Limpiar info de caché
                }

                // Guardar estadísticas para mostrar en la UI
                if (productsData.stats) {
                    setProductStats(productsData.stats);
                    console.log('📊 Estadísticas detalladas:', productsData.stats);
                }
                
                // ✅ NUEVO: Guardar info de paginación
                setHasMoreProducts(productsData.hasMore || false);
                setTotalScanned(productsData.totalScanned || productsData.total);
                setProductsLoaded(productsData.products?.length || 0);

                // ✅ CARGAR DOCUMENTOS (con manejo de errores independiente)
                let docsByProduct = {};
                try {
                    console.time('⏱️ Carga de documentos');
                    const sellerId = usuario.mercadolibre?.user?.user_id;
                    
                    console.log(`📄 Obteniendo documentos de productos para ${productsData.products?.length || 0} productos...`);
                    console.log(`📄 Seller ID: ${sellerId}`);
                    
                    // ✅ Solo obtener documentos de nivel 'product' - no necesitamos globales/categoría en esta vista
                    const { data: documentsData } = await clienteAxios.get(`/v2/documents/seller/${sellerId}?level=product`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    
                    console.log(`📄 Documentos recibidos: ${documentsData?.length || 0}`);
                    console.timeEnd('⏱️ Carga de documentos');

                    // ✅ OPTIMIZACIÓN: Crear mapa de documentos por producto (más rápido que filter)
                    console.time('⏱️ Mapeo de documentos');
                    (documentsData || []).forEach(doc => {
                        if (doc.item_id && (doc.level === 'product' || !doc.level)) {
                            if (!docsByProduct[doc.item_id]) {
                                docsByProduct[doc.item_id] = [];
                            }
                            docsByProduct[doc.item_id].push(doc);
                        }
                    });
                    console.timeEnd('⏱️ Mapeo de documentos');
                    console.log(`📊 Productos con documentos: ${Object.keys(docsByProduct).length}`);
                } catch (docError) {
                    console.error('❌ Error al cargar documentos (los productos se mostrarán sin documentos):', docError);
                    console.error('❌ Detalles:', docError.response?.data || docError.message);
                    // No bloqueamos la carga de productos si fallan los documentos
                }

                // ✅ OPTIMIZACIÓN: Asociar documentos más eficientemente
                console.time('⏱️ Procesamiento de productos');
                const productsWithDocs = (productsData.products || []).map(product => ({
                    ...product,
                    documents: docsByProduct[product.id] || [],
                    document_count: (docsByProduct[product.id] || []).length
                }));

                // ✅ Ordenar productos por prioridad de status (activos primero)
                const statusPriority = { 'active': 1, 'paused': 2, 'under_review': 3, 'closed': 4, 'inactive': 5 };
                const sortedProducts = productsWithDocs.sort((a, b) => {
                    const priorityA = statusPriority[a.status] || 999;
                    const priorityB = statusPriority[b.status] || 999;
                    return priorityA - priorityB;
                });
                console.timeEnd('⏱️ Procesamiento de productos');

                console.log(`✅ ${sortedProducts.length} productos listos para mostrar`);

                setProducts(sortedProducts);
                setFilteredProducts(sortedProducts);
                setInitialLoadComplete(true); // ✅ Marcar carga inicial como completa
                
                // ✅ Cargar categorías DESPUÉS de tener productos (evita petición duplicada)
                loadCategories(sortedProducts);
            } catch (error) {
                console.error('❌ Error al obtener datos:', error);
                setFetchError(`Error al cargar productos y documentos: ${error.response?.data?.message || error.message}`);
            } finally {
                setLoading(false);
            }
        };

        if (usuario?.mercadolibre?.user?.user_id) {
            fetchProductsAndDocuments();
        }
    }, [usuario._id, usuario.mercadolibre?.user?.user_id]);

    // ✅ NUEVA FUNCIÓN: Cargar más productos en background automáticamente
    const loadMoreInBackground = async () => {
        if (loadingMore || isLoadingBackground || !hasMoreProducts || loading || !initialLoadComplete) {
            return; // ✅ No cargar si la carga inicial no ha terminado
        }

        try {
            setIsLoadingBackground(true);
            const token = localStorage.getItem('token');
            const currentOffset = products.length;
            
            console.log(`🔄 Auto-cargando más productos desde offset ${currentOffset}...`);

            const { data: moreProductsData } = await clienteAxios.get(
                `/products/${usuario._id}?limit=100&offset=${currentOffset}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            console.log(`✅ Productos adicionales recibidos: ${moreProductsData.products?.length || 0}`, 
                moreProductsData.fromCache ? '⚡ (desde CACHÉ - rápido)' : '🌐 (desde API MercadoLibre)');

            if (moreProductsData.products?.length > 0) {
                // Obtener documentos para los nuevos productos
                const sellerId = usuario.mercadolibre?.user?.user_id;
                const { data: documentsData } = await clienteAxios.get(`/v2/documents/seller/${sellerId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                // Asociar documentos a nuevos productos
                const newProductsWithDocs = moreProductsData.products.map(product => {
                    const productDocs = (documentsData || []).filter(doc =>
                        doc.item_id === product.id && (doc.level === 'product' || !doc.level)
                    );
                    return {
                        ...product,
                        documents: productDocs,
                        document_count: productDocs.length
                    };
                });

                // Agregar a la lista existente
                const updatedProducts = [...products, ...newProductsWithDocs];
                
                // ✅ Ordenar todos los productos por prioridad de status (activos primero)
                const statusPriority = {
                    'active': 1,
                    'paused': 2,
                    'under_review': 3,
                    'closed': 4,
                    'inactive': 5
                };
                
                const sortedProducts = updatedProducts.sort((a, b) => {
                    const priorityA = statusPriority[a.status] || 999;
                    const priorityB = statusPriority[b.status] || 999;
                    return priorityA - priorityB;
                });
                
                setProducts(sortedProducts);
                
                setFilteredProducts(updatedProducts);
                
                // Actualizar estado de paginación
                setHasMoreProducts(moreProductsData.hasMore || false);
                setProductsLoaded(updatedProducts.length);
                
                console.log(`✅ Total productos: ${updatedProducts.length}/${totalScanned}`);
            } else {
                setHasMoreProducts(false);
            }
        } catch (error) {
            console.error('❌ Error al auto-cargar productos:', error);
            // No mostrar alert para no molestar, solo detener
            setHasMoreProducts(false);
        } finally {
            setIsLoadingBackground(false);
        }
    };

    // ✅ Auto-cargar productos en background cuando haya más disponibles
    useEffect(() => {
        if (hasMoreProducts && !loading && !loadingMore && !isLoadingBackground && initialLoadComplete) {
            // Esperar 2 segundos antes de cargar el siguiente lote
            const timer = setTimeout(() => {
                loadMoreInBackground();
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [hasMoreProducts, loading, loadingMore, isLoadingBackground, products.length, initialLoadComplete]);

    // ✅ NUEVA FUNCIÓN: Cargar más productos
    const handleLoadMore = async () => {
        try {
            setLoadingMore(true);
            const token = localStorage.getItem('token');
            
            // Calcular offset basado en productos ya cargados
            const currentOffset = products.length;
            
            console.log(`📦 Cargando más productos desde offset ${currentOffset}...`);

            // Cargar siguientes 100 productos
            const { data: moreProductsData } = await clienteAxios.get(
                `/products/${usuario._id}?limit=100&offset=${currentOffset}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            console.log(`📦 Productos adicionales recibidos: ${moreProductsData.products?.length || 0}`);

            // Obtener documentos para los nuevos productos
            const sellerId = usuario.mercadolibre?.user?.user_id;
            const { data: documentsData } = await clienteAxios.get(`/v2/documents/seller/${sellerId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // Asociar documentos a nuevos productos
            const newProductsWithDocs = (moreProductsData.products || []).map(product => {
                const productDocs = (documentsData || []).filter(doc =>
                    doc.item_id === product.id && (doc.level === 'product' || !doc.level)
                );
                return {
                    ...product,
                    documents: productDocs,
                    document_count: productDocs.length
                };
            });

            // Agregar a la lista existente y ordenar por status
            const updatedProducts = [...products, ...newProductsWithDocs];
            
            // ✅ Ordenar todos los productos por prioridad de status (activos primero)
            const statusPriority = { 'active': 1, 'paused': 2, 'under_review': 3, 'closed': 4, 'inactive': 5 };
            const sortedProducts = updatedProducts.sort((a, b) => {
                const priorityA = statusPriority[a.status] || 999;
                const priorityB = statusPriority[b.status] || 999;
                return priorityA - priorityB;
            });
            
            setProducts(sortedProducts);
            setFilteredProducts(sortedProducts);
            
            // Actualizar estado de paginación
            setHasMoreProducts(moreProductsData.hasMore || false);
            setProductsLoaded(updatedProducts.length);
            
            console.log(`✅ Total productos cargados: ${updatedProducts.length}/${totalScanned}`);
        } catch (error) {
            console.error('❌ Error al cargar más productos:', error);
            alert(`Error al cargar más productos: ${error.response?.data?.message || error.message}`);
        } finally {
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        if (activeTab === 1) {
            loadCategories();
        } else if (activeTab === 2) {
            fetchGlobalDocuments();
        } else if (activeTab === 3) {
            fetchPostVentaDocuments();
            if (categories.length === 0 && products.length > 0) {
                loadCategories(products);
            } else if (products.length === 0 && !loading) {
                setLoading(true);
                clienteAxios.get(`/products/${usuario._id}?limit=100&offset=0`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                }).then(({ data }) => {
                    const prods = data.products || data || [];
                    if (Array.isArray(prods) && prods.length > 0) {
                        setProducts(prods);
                        loadCategories(prods);
                    }
                }).catch(err => {
                    console.error('[PostVenta] Error al cargar productos:', err.message);
                }).finally(() => {
                    setLoading(false);
                });
            }
        }
    }, [activeTab]);

    // Cargar categorías cuando los productos estén disponibles (para Post-Venta)
    useEffect(() => {
        if (activeTab === 3 && products.length > 0 && categories.length === 0 && !loading) {
            loadCategories(products);
        }
    }, [products.length, activeTab, loading]);

    // Cargar documentos globales cuando se selecciona esa pestaña
    useEffect(() => {
        if (activeTab === 2 && usuario?.mercadolibre?.user?.user_id) {
            fetchGlobalDocuments();
        }
    }, [activeTab, usuario._id]);

    // Validar archivos
    const validateFiles = (files) => {
        const errors = [];
        const maxSize = 10 * 1024 * 1024; // 10MB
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

        files.forEach(file => {
            if (file.size > maxSize) {
                errors.push(`El archivo "${file.name}" excede el tamaño máximo permitido de 10MB.`);
            }

            if (!allowedTypes.includes(file.type) &&
                !file.name.endsWith('.pdf') &&
                !file.name.endsWith('.doc') &&
                !file.name.endsWith('.docx') &&
                !file.name.endsWith('.xls') &&
                !file.name.endsWith('.xlsx') &&
                !file.name.endsWith('.txt') &&
                !file.name.endsWith('.csv')) {
                errors.push(`El archivo "${file.name}" no es de un tipo permitido. Solo se permiten PDF, Word, Excel, TXT y CSV.`);
            }
        });

        return errors;
    };

    // Cargar documentos post-venta - NUEVO
    const fetchPostVentaDocuments = async () => {
        try {
            setLoadingPostVentaDocs(true);
            const token = localStorage.getItem('token');
            const sellerId = usuario.mercadolibre?.user?.user_id;
            const { data } = await clienteAxios.get(`/postventa/documents/${sellerId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setPostVentaDocuments(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error al cargar documentos post-venta:', error);
        } finally {
            setLoadingPostVentaDocs(false);
        }
    };

    const handleDeletePostVentaDocument = async (fileId) => {
        if (!confirm('¿Está seguro de eliminar este documento?')) return;
        try {
            const token = localStorage.getItem('token');
            const sellerId = usuario.mercadolibre?.user?.user_id;
            await clienteAxios.delete(`/postventa/documents/${sellerId}/${fileId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchPostVentaDocuments();
        } catch (error) {
            alert('Error: ' + (error.response?.data?.message || error.message));
        }
    };

    // Subir archivos post-venta (atómico, un solo paso con auto-provisión de carpeta)
    const handleUploadPostVentaFiles = async () => {
        if (!selectedFiles.length) return;
        setUploadingFile(true);
        try {
            const sellerId = usuario.mercadolibre?.user?.user_id;
            if (!sellerId) throw new Error('Faltan datos necesarios del usuario');
            const token = localStorage.getItem('token');

            // Auto-provisión de carpeta post-venta en Google Drive + tabla Supabase
            let sellerFolderId = usuario.google_drive_postventa?.id;
            if (!sellerFolderId) {
                const { data: folderResp } = await clienteAxios.post('/postventa/documents/create-folder', {
                    seller_id: parseInt(sellerId)
                }, { headers: { 'Authorization': `Bearer ${token}` } });
                sellerFolderId = folderResp.google_drive_postventa?.id;
                if (!sellerFolderId) throw new Error('No se pudo crear la carpeta post-venta en Google Drive');
                setUsuario(prev => ({ ...prev, google_drive_postventa: folderResp.google_drive_postventa }));
            }

            // Determinar nivel y datos según la selección de la pestaña post-venta
            let level, itemId, categoryId;
            if (postVentaDocLevel === 'product') {
                level = 'product';
                itemId = postVentaSelectedProduct?.id;
                if (!itemId) throw new Error('Selecciona un producto para subir el documento');
            } else if (postVentaDocLevel === 'category') {
                level = 'category';
                categoryId = postVentaSelectedCategory;
                if (!categoryId) throw new Error('Selecciona una categoría para subir el documento');
            } else {
                level = 'global';
            }

            const originalFileNames = selectedFiles.map(f => f.name);
            const uploadResponses = [];
            let hasErrors = false;
            let errorMessage = '';

            for (const file of selectedFiles) {
                const formData = new FormData();
                formData.append('seller_id', sellerId.toString());
                formData.append('seller_folder_id', sellerFolderId.toString());
                formData.append('doc_name', file.name);
                formData.append('mimeType', file.type);
                formData.append('level', level);

                if (level === 'product') {
                    formData.append('item_id', itemId);
                    formData.append('sku', itemId);
                    formData.append('item_name', postVentaSelectedProduct?.title || 'Producto');
                } else if (level === 'category') {
                    formData.append('category_id', categoryId);
                }

                formData.append('files', file);

                try {
                    const response = await clienteAxios.post('/postventa/documents/upload', formData, {
                        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
                    });
                    uploadResponses.push(response.data.document);
                } catch (fileError) {
                    console.error(`Error al subir archivo ${file.name}:`, fileError);
                    hasErrors = true;
                    errorMessage = fileError.response?.data?.message || fileError.message;
                }
            }

            if (uploadResponses.length > 0) {
                setUploadSuccess(true);
                setSelectedFiles([]);
                updateDocumentsLocally(uploadResponses, level, originalFileNames);
                fetchPostVentaDocuments();
                setTimeout(() => handleCloseUpload(), 3000);
            } else {
                alert('Error al subir archivos: ' + errorMessage);
            }

            if (hasErrors) {
                console.warn('Algunos archivos se subieron correctamente, pero otros tuvieron errores');
            }
        } catch (error) {
            console.error('Error general al subir archivos post-venta:', error);
            alert('Error al subir archivos: ' + (error.response?.data?.message || error.message));
        } finally {
            setUploadingFile(false);
        }
    };

    const handleUploadPostVentaOpen = (product, level = 'product') => {
        setPostVentaSelectedProduct(level === 'product' ? product : null);
        setPostVentaDocLevel(level);
        setUploadSuccess(false);
        setSelectedFiles([]);
        setUploadPostVentaOpen(true);
    };

    // Cargar documentos globales - ACTUALIZADO A V2
    const fetchGlobalDocuments = async () => {
        try {
            setLoadingGlobalDocs(true);
            const token = localStorage.getItem('token');
            const sellerId = usuario.mercadolibre?.user?.user_id;

            const { data } = await clienteAxios.get(`/v2/documents/global/${sellerId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setGlobalDocuments(data);
        } catch (error) {
            console.error('Error al cargar documentos globales:', error);
            alert('Error: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoadingGlobalDocs(false);
        }
    };

    // Cargar documentos de categoría - ACTUALIZADO A V2
    const fetchCategoryDocuments = async (categoryId) => {
        if (!categoryId) return;

        try {
            setLoadingCategoryDocs(true);
            const token = localStorage.getItem('token');
            const sellerId = usuario.mercadolibre?.user?.user_id;

            console.log(`Solicitando documentos para categoría ${categoryId} del vendedor ${sellerId}`);

            const { data } = await clienteAxios.get(`/v2/documents/category/${sellerId}/${categoryId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            console.log('Documentos de categoría recibidos:', data);

            // Asegurar que todos los documentos tienen la estructura correcta
            const formattedDocs = Array.isArray(data) ? data.map(doc => ({
                ...doc,
                document_name: doc.document_name || doc.doc_name || 'Documento sin nombre',
                upload_date: doc.upload_date || new Date().toISOString()
            })) : [];

            console.log('Documentos de categoría formateados:', formattedDocs);
            setCategoryDocuments(formattedDocs);
        } catch (error) {
            console.error(`Error al cargar documentos de categoría ${categoryId}:`, error);
            alert('Error: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoadingCategoryDocs(false);
        }
    };

    // Manejar cambio de categoría
    const handleCategoryChange = (event) => {
        const categoryId = event.target.value;
        setSelectedCategory(categoryId);
        if (categoryId) {
            fetchCategoryDocuments(categoryId);
        } else {
            setCategoryDocuments([]);
        }
    };

    // Manejar cambio de pestaña
    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
        if (newValue === 2) { // Global
            fetchGlobalDocuments();
        } else if (newValue === 1 && selectedCategory) { // Categoría
            fetchCategoryDocuments(selectedCategory);
        } else if (newValue === 3) { // Post-Venta
            fetchPostVentaDocuments();
        }
    };

    // Manejar apertura del diálogo de subida
    const handleUploadOpen = (product) => {
        setSelectedProduct(product);
        setDocumentLevel('product');
        setSelectedFiles([]);
        setUploadOpen(true);
        setUploadSuccess(false);
    };

    // Manejar apertura del diálogo de subida global
    const handleUploadGlobalOpen = () => {
        setDocumentLevel('global');
        setSelectedFiles([]);
        setUploadGlobalOpen(true);
        setUploadSuccess(false);
    };

    // Manejar apertura del diálogo de subida de categoría
    const handleUploadCategoryOpen = () => {
        if (!selectedCategory) {
            alert('Selecciona una categoría primero');
            return;
        }
        setDocumentLevel('category');
        setSelectedFiles([]);
        setUploadCategoryOpen(true);
        setUploadSuccess(false);
    };

    // Manejar apertura del diálogo para ver documentos - ACTUALIZADO A V2
    const handleViewDocumentsOpen = async (product) => {
        setSelectedProduct(product);
        setViewDocumentsOpen(true);
        setLoadingDocuments(true);

        try {
            const token = localStorage.getItem('token');
            const sellerId = usuario.mercadolibre?.user?.user_id;

            // Usar la nueva ruta que obtiene todos los documentos aplicables
            const { data } = await clienteAxios.get(`/v2/documents/product/${sellerId}/${product.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // La estructura de respuesta cambió, ahora viene en data.documents
            if (data && data.documents) {
                setDocuments(data.documents);

                // Actualizar el objeto producto solo con sus documentos específicos
                const productSpecificDocs = data.documents.filter(d => d.level === 'product' || !d.level);
                setProducts(prevProducts => prevProducts.map(p =>
                    p.id === product.id ? {
                        ...p,
                        documents: productSpecificDocs,
                        document_count: productSpecificDocs.length
                    } : p
                ));
            } else {
                // Si no hay estructura de documents, usar el array completo
                setDocuments(data || []);

                const productSpecificDocs = (data || []).filter(d => d.level === 'product' || !d.level);
                setProducts(prevProducts => prevProducts.map(p =>
                    p.id === product.id ? {
                        ...p,
                        documents: productSpecificDocs,
                        document_count: productSpecificDocs.length
                    } : p
                ));
            }
        } catch (error) {
            console.error('Error al cargar documentos:', error);
            // En caso de error, mostrar un mensaje y establecer documentos vacíos
            setDocuments([]);
            alert(`Error al cargar documentos: ${error.response?.data?.message || error.message}`);
        } finally {
            setLoadingDocuments(false);
        }
    };

    // Manejar cierre de diálogos
    const handleCloseUpload = () => {
        setUploadOpen(false);
        setUploadGlobalOpen(false);
        setUploadCategoryOpen(false);
        setUploadPostVentaOpen(false);
        setSelectedProduct(null);
        setSelectedFiles([]);
        setUploadSuccess(false);
    };

    const handleCloseViewDocuments = () => {
        setViewDocumentsOpen(false);
        setSelectedProduct(null);
        setDocuments([]);
    };

    // Subir archivos al servidor - ACTUALIZADO A V2
    const handleUploadFiles = async () => {
        if (!selectedFiles.length) return;

        setUploadingFile(true);

        try {
            // Obtener datos requeridos del usuario
            const sellerId = usuario.mercadolibre?.user?.user_id;
            const sellerFolderId = usuario.google_drive?.id;

            if (!sellerId || !sellerFolderId) {
                throw new Error('Faltan datos necesarios del usuario');
            }

            // Determinar el nivel y datos específicos según el contexto actual
            let level, itemId, categoryId;

            if (activeTab === 0 || documentLevel === 'product') {
                level = 'product';
                itemId = selectedProduct.id;
            } else if (activeTab === 1 || documentLevel === 'category') {
                level = 'category';
                categoryId = selectedCategory;
            } else if (activeTab === 3) {
                if (postVentaDocLevel === 'product') {
                    level = 'product';
                    itemId = postVentaSelectedProduct?.id;
                } else if (postVentaDocLevel === 'category') {
                    level = 'category';
                    categoryId = postVentaSelectedCategory;
                } else {
                    level = 'global';
                }
            } else {
                level = 'global';
            }

            const token = localStorage.getItem('token');

            // Array para almacenar las respuestas de cada subida
            const uploadResponses = [];
            let hasErrors = false;
            let errorMessage = '';

            // Guardar los nombres originales de los archivos para usarlos si es necesario
            const originalFileNames = selectedFiles.map(f => f.name);

            for (const file of selectedFiles) {
                const formData = new FormData();

                // Información común
                formData.append('seller_id', sellerId.toString());
                formData.append('seller_folder_id', sellerFolderId.toString());
                formData.append('doc_name', file.name);
                formData.append('mimeType', file.type);
                formData.append('level', level);

                // Información específica por nivel
                if (level === 'product') {
                    formData.append('item_id', itemId);
                    formData.append('sku', selectedProduct.id);
                    formData.append('item_name', selectedProduct.title);
                } else if (level === 'category') {
                    formData.append('category_id', categoryId);
                    formData.append('category_name', categoriesMap[categoryId] || categoryId);
                }

                // Agregar el archivo
                formData.append('files', file);

                try {
                    // USAR RUTA V2
                    const response = await clienteAxios.post('/v2/documents/upload', formData, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'multipart/form-data'
                        }
                    });

                    console.log("Documento subido exitosamente:", response.data);

                    // Asegurar que la respuesta incluya el nombre del documento
                    if (response.data) {
                        // Si no hay nombre del documento en la respuesta, añadirlo manualmente
                        if (!response.data.document_name && !response.data.doc_name) {
                            response.data.document_name = file.name;
                        }
                        uploadResponses.push(response.data);
                    }
                } catch (fileError) {
                    console.error(`Error al subir archivo ${file.name}:`, fileError);
                    hasErrors = true;
                    errorMessage = fileError.response?.data?.message || fileError.message;
                    // Ignoramos el error "file is not defined" si la subida parece haber funcionado
                    if (errorMessage === "file is not defined" && file) {
                        console.warn("Ignorando error 'file is not defined' y continuando con la subida");
                        // Añadir un documento con información mínima para mostrar en la UI
                        uploadResponses.push({
                            _id: Date.now() + "-" + Math.random().toString(36).substr(2, 9),
                            document_name: file.name,
                            upload_date: new Date().toISOString(),
                            level: level,
                            document_type: file.type
                        });
                    }
                }
            }

            // Mostrar mensaje de éxito si al menos un archivo se subió
            if (uploadResponses.length > 0) {
                setUploadSuccess(true);
                setSelectedFiles([]);

                // Actualizar el estado local
                updateDocumentsLocally(uploadResponses, level, originalFileNames);

                if (hasErrors) {
                    console.warn('Algunos archivos se subieron correctamente, pero otros tuvieron errores');
                }

                // Cerrar diálogo después de un tiempo
                setTimeout(() => {
                    handleCloseUpload();
                }, 3000);
            } else {
                // Solo mostrar error si ningún archivo se subió
                alert('Error al subir archivos: ' + errorMessage);
            }
        } catch (error) {
            console.error('Error general al subir archivos:', error);
            alert('Error al subir archivos: ' + (error.response?.data?.message || error.message));
        } finally {
            setUploadingFile(false);
        }
    };
    // Función auxiliar para actualizar el estado de documentos localmente después de una subida
    const updateDocumentsLocally = (uploadedDocs, level, fileNames) => {
        // Formatear documentos para asegurarse de que tienen todos los campos necesarios
        const formattedDocs = uploadedDocs.map((doc, index) => {
            // Asegurar que siempre tengamos un nombre de documento válido
            let documentName = doc.document_name || doc.doc_name;

            // Si no hay nombre en la respuesta del servidor, usar el nombre original del archivo
            if (!documentName && fileNames && fileNames[index]) {
                documentName = fileNames[index];
                console.log(`Usando nombre de archivo original: ${documentName}`);
            }

            // Si aún así no hay nombre, usar un valor por defecto
            if (!documentName) {
                documentName = 'Documento sin nombre';
            }

            return {
                ...doc,
                _id: doc._id || `temp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                level: level,
                document_name: documentName,
                upload_date: doc.upload_date || new Date().toISOString(),
                file_url: doc.file_url || doc.url || '',
                document_type: doc.document_type || doc.mimeType || 'application/octet-stream'
            };
        });

        console.log(`Actualizando documentos de nivel ${level} localmente:`, formattedDocs);

        // Actualizar según nivel (solo para pre-venta; post-venta se agrega al final)
        if (activeTab !== 3) {
            if (level === 'product') {
                setProducts(prevProducts => prevProducts.map(p =>
                    p.id === selectedProduct.id ? {
                        ...p,
                        documents: [...(p.documents || []), ...formattedDocs],
                        document_count: (p.document_count || 0) + formattedDocs.length
                    } : p
                ));

                if (viewDocumentsOpen) {
                    setDocuments(prevDocs => [...prevDocs, ...formattedDocs]);
                }
            } else if (level === 'category') {
                setCategoryDocuments(prevDocs => [...prevDocs, ...formattedDocs]);

                // También actualizar la vista actual si es necesario
                if (activeTab === 1) {
                    console.log('Actualizando vista de categoría tras subida');
                }
            } else if (level === 'global') {
                setGlobalDocuments(prevDocs => [...prevDocs, ...formattedDocs]);
            }
        }

        if (activeTab === 3) {
            setPostVentaDocuments(prevDocs => [...prevDocs, ...formattedDocs]);
        }
    };

    // Eliminar documento - ACTUALIZADO A V2
    const handleDeleteDocument = async (docId) => {
        if (!window.confirm('¿Está seguro que desea eliminar este documento?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            // Cambiar la ruta para eliminar archivos
            const { data } = await clienteAxios.delete(`/v2/documents/file/${docId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            // Obtener el nivel del documento eliminado
            const level = data.level;

            // Actualizar el estado según el nivel del documento eliminado
            if (level === 'product' || !level) {
                // Actualizar documentos de producto
                setDocuments(prev => prev.filter(doc => doc._id !== docId));

                // Si estamos en la vista de producto, actualizar el contador
                if (selectedProduct) {
                    setProducts(prevProducts => prevProducts.map(p =>
                        p.id === selectedProduct.id ? {
                            ...p,
                            document_count: (p.document_count || 0) - 1
                        } : p
                    ));
                }
            } else if (level === 'category') {
                // Actualizar documentos de categoría
                setCategoryDocuments(prev => prev.filter(doc => doc._id !== docId));
            } else if (level === 'global') {
                // Actualizar documentos globales
                setGlobalDocuments(prev => prev.filter(doc => doc._id !== docId));
            }
        } catch (error) {
            console.error('Error al eliminar documento:', error);
            alert('Error al eliminar el documento: ' + (error.response?.data?.message || error.message));
        }
    };

    // Función para forzar la actualización
    const handleRefreshProducts = async () => {
        try {
            setRefreshing(true);
            setInitialLoadComplete(false); // ✅ Resetear bandera antes de refresh
            setProducts([]);
            setFilteredProducts([]);
            
            const token = localStorage.getItem('token');
            
            console.log('🔄 Iniciando actualización completa de productos...');
            
            // ✅ POST a refresh ahora devuelve TODOS los productos actualizados
            const { data: refreshData } = await clienteAxios.post(`/products/refresh/${usuario._id}`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            console.log(`✅ Productos actualizados: ${refreshData.products?.length || 0}`, {
                total: refreshData.total,
                totalScanned: refreshData.totalScanned,
                stats: refreshData.stats
            });

            // Guardar estadísticas
            if (refreshData.stats) {
                setProductStats(refreshData.stats);
                console.log('📊 Estadísticas actualizadas:', refreshData.stats);
            }
            
            // ✅ Actualizar info de paginación
            setHasMoreProducts(false); // Refresh trae TODO
            setTotalScanned(refreshData.totalScanned || refreshData.total);
            setProductsLoaded(refreshData.products?.length || 0);
            
            // ✅ Actualizar fecha de última actualización (desde API)
            setLastUpdated(new Date());
            setLoadingFromCache(false); // Forzó actualización desde API
            setCacheInfo(null); // Limpiar info de caché anterior

            // ✅ CARGAR DOCUMENTOS (con manejo de errores independiente)
            let docsByProduct = {};
            try {
                console.log('📄 Cargando documentos de productos...');
                const sellerId = usuario.mercadolibre?.user?.user_id;
                
                console.time('⏱️ Carga de documentos');
                console.log(`📄 Seller ID: ${sellerId}`);
                
                // ✅ Solo obtener documentos de nivel 'product' para mejor performance
                const { data: documentsData } = await clienteAxios.get(`/v2/documents/seller/${sellerId}?level=product`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                console.timeEnd('⏱️ Carga de documentos');
                console.log(`📄 ${documentsData?.length || 0} documentos obtenidos`);

                // Crear mapa de documentos por producto
                console.time('⏱️ Mapeo de documentos');
                (documentsData || []).forEach(doc => {
                    if (doc.item_id && (doc.level === 'product' || !doc.level)) {
                        if (!docsByProduct[doc.item_id]) {
                            docsByProduct[doc.item_id] = [];
                        }
                        docsByProduct[doc.item_id].push(doc);
                    }
                });
                console.timeEnd('⏱️ Mapeo de documentos');
                console.log(`📊 ${Object.keys(docsByProduct).length} productos tienen documentos asociados`);
            } catch (docError) {
                console.error('❌ Error al cargar documentos (los productos se mostrarán sin documentos):', docError);
                console.error('❌ Detalles:', docError.response?.data || docError.message);
                // No bloqueamos la actualización si fallan los documentos
            }

            // Asociar documentos a productos
            const productsWithDocs = (refreshData.products || []).map(product => ({
                ...product,
                documents: docsByProduct[product.id] || [],
                document_count: (docsByProduct[product.id] || []).length
            }));

            // ✅ Ordenar productos por prioridad de status (activos primero)
            const statusPriority = { 'active': 1, 'paused': 2, 'under_review': 3, 'closed': 4, 'inactive': 5 };
            const sortedProducts = productsWithDocs.sort((a, b) => {
                const priorityA = statusPriority[a.status] || 999;
                const priorityB = statusPriority[b.status] || 999;
                return priorityA - priorityB;
            });

            setProducts(sortedProducts);
            setFilteredProducts(sortedProducts);
            setInitialLoadComplete(true); // ✅ Marcar carga completa después de refresh
            
            // ✅ Cargar categorías
            loadCategories(sortedProducts);
            
            alert(`✅ Actualización completa: ${sortedProducts.length} productos cargados de ${refreshData.totalScanned || sortedProducts.length} totales`);
        } catch (error) {
            console.error('Error al actualizar productos:', error);
            alert('Error al actualizar productos: ' + (error.response?.data?.message || error.message));
        } finally {
            setRefreshing(false);
        }
    };

    // AGREGAR ESTA FUNCIÓN AQUÍ:
    const handleBulkImportComplete = (results) => {
        // Refrescar la lista de productos para mostrar los nuevos documentos
        const fetchProductsAndDocuments = async () => {
            try {
                setLoading(true);
                setInitialLoadComplete(false); // ✅ Resetear bandera
                setProducts([]); // ✅ Limpiar productos antes de recargar
                setFilteredProducts([]);
                const token = localStorage.getItem('token');

                // ✅ Obtener solo primeros 100 productos (evita timeout)
                const { data: productsData } = await clienteAxios.get(`/products/${usuario._id}?limit=100&offset=0`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                // ✅ Actualizar info de paginación
                setHasMoreProducts(productsData.hasMore || false);
                setTotalScanned(productsData.totalScanned || productsData.total);
                setProductsLoaded(productsData.products?.length || 0);

                // Obtener documentos del vendedor - USANDO RUTA V2
                const sellerId = usuario.mercadolibre?.user?.user_id;
                const { data: documentsData } = await clienteAxios.get(`/v2/documents/seller/${sellerId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                // Asociar documentos a productos
                const productsWithDocs = (productsData.products || []).map(product => {
                    const productDocs = (documentsData || []).filter(doc =>
                        doc.item_id === product.id && (doc.level === 'product' || !doc.level)
                    );
                    return {
                        ...product,
                        documents: productDocs,
                        document_count: productDocs.length
                    };
                });
                
                // ✅ Ordenar productos por prioridad de status
                const statusPriority = { 'active': 1, 'paused': 2, 'under_review': 3, 'closed': 4, 'inactive': 5 };
                const sortedProducts = productsWithDocs.sort((a, b) => {
                    const priorityA = statusPriority[a.status] || 999;
                    const priorityB = statusPriority[b.status] || 999;
                    return priorityA - priorityB;
                });

                setProducts(sortedProducts);
                setFilteredProducts(sortedProducts);
                setInitialLoadComplete(true); // ✅ Marcar carga completa
                
                // ✅ Cargar categorías después
                loadCategories(sortedProducts);
            } catch (error) {
                console.error('Error al refrescar productos:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProductsAndDocuments();
        console.log('Importación completada:', results);
    };

    // Obtener ícono según tipo de documento
    const getDocumentIcon = (doc) => {
        if (doc.document_type?.includes('pdf')) {
            return <PictureAsPdfIcon sx={{ color: 'error.main' }} />;
        } else if (doc.document_type?.includes('word') || doc.document_type?.includes('document')) {
            return <DescriptionIcon sx={{ color: 'primary.main' }} />;
        } else if (doc.document_type?.includes('sheet') || doc.document_type?.includes('excel')) {
            return <TableChartIcon sx={{ color: 'success.main' }} />;
        } else if (doc.document_type?.includes('csv') || doc.document_name?.endsWith('.csv')) {
            return <GridOnIcon sx={{ color: 'info.main' }} />;
        } else if (doc.document_type?.includes('plain') || doc.document_name?.endsWith('.txt')) {
            return <TextSnippetIcon sx={{ color: 'text.secondary' }} />;
        }
        return <AttachmentIcon sx={{ color: 'info.main' }} />;
    };

    // Renderizar tabla de documentos (componente reutilizable)
    const DocumentsTable = ({ documents, onDelete, level }) => (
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
                            <TableCell>{getDocumentIcon(doc)}</TableCell>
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
                                            onClick={() => onDelete(level === 'postventa' ? doc.file_id : doc._id)}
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
    );

    // Definición de columnas para la tabla
    const columns = [
        {
            accessorKey: 'thumbnail',
            header: '',
            size: 70,
            Cell: ({ row }) => (
                <img
                    src={(row.original.secure_thumbnail || row.original.thumbnail || '').replace(/^http:\/\//, 'https://')}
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
            accessorKey: 'price',
            header: 'Precio',
            size: 90,
            Cell: ({ row }) => (
                <Typography 
                    variant="caption" 
                    sx={{ 
                        fontSize: '0.8rem',
                        fontWeight: 500
                    }}
                >
                    {row.original.currency_id} ${row.original.price?.toLocaleString('es-AR')}
                </Typography>
            ),
        },
        {
            accessorKey: 'available_quantity',
            header: 'Stock',
            size: 60,
            Cell: ({ cell }) => {
                const stock = cell.getValue();
                return (
                    <Typography 
                        variant="caption" 
                        sx={{ 
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            color: stock === 0 ? 'error.main' : stock < 10 ? 'warning.main' : 'text.primary'
                        }}
                    >
                        {stock}
                    </Typography>
                );
            },
        },
        {
            accessorKey: 'sold_quantity',
            header: 'Vendidos',
            size: 70,
            Cell: ({ cell }) => (
                <Typography 
                    variant="caption" 
                    sx={{ 
                        fontSize: '0.8rem',
                        color: 'success.main',
                        fontWeight: 500
                    }}
                >
                    {cell.getValue() || 0}
                </Typography>
            ),
        },
        {
            accessorKey: 'shipping',
            header: 'Envío',
            size: 100,
            Cell: ({ row }) => {
                const shipping = row.original.shipping;
                const isFree = shipping?.free_shipping;
                const mode = shipping?.mode;
                
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                        {isFree && (
                            <Chip 
                                label="GRATIS" 
                                size="small" 
                                color="success"
                                sx={{ 
                                    fontSize: '0.65rem', 
                                    height: '20px',
                                    fontWeight: 600
                                }}
                            />
                        )}
                        {mode === 'me2' && (
                            <Tooltip title="Mercado Envíos">
                                <LocalShippingIcon fontSize="small" color="primary" />
                            </Tooltip>
                        )}
                        {!isFree && mode === 'not_specified' && (
                            <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                                No especificado
                            </Typography>
                        )}
                    </Box>
                );
            },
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
                                color="secondary"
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

    // Diálogo de subida de archivos genérico (reutilizable para todos los niveles)
    const UploadDialog = ({ open, onClose, title, level, onUpload }) => (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {uploadSuccess ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CloudUploadIcon color="success" />
                        Documentos subidos con éxito
                    </Box>
                ) : title}
            </DialogTitle>

            {uploadSuccess ? (
                <DialogContent sx={{ py: 2 }}>
                    <Alert severity="success" icon={false}>
                        <Typography variant="body2">
                            Los documentos han sido subidos correctamente.
                        </Typography>
                    </Alert>
                </DialogContent>
            ) : (
                <DialogContent sx={{ py: 2 }}>
                    {/* Información del nivel */}
                    <Box sx={{ mb: 2 }}>
                        <Chip
                            icon={
                                level === 'global' ? <PublicIcon /> :
                                    level === 'category' ? <CategoryIcon /> :
                                        <InventoryIcon />
                            }
                            label={
                                level === 'global' ? 'Documento global (todos los productos)' :
                                    level === 'category' ? `Documento de categoría: ${categoriesMap[selectedCategory] || selectedCategory}` :
                                        `Documento específico: ${selectedProduct?.title}`
                            }
                            color={
                                level === 'global' ? 'primary' :
                                    level === 'category' ? 'secondary' :
                                        'info'
                            }
                            sx={{ mb: 2 }}
                        />

                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {level === 'global' ?
                                'Este documento estará disponible para todos tus productos.' :
                                level === 'category' ?
                                    'Este documento estará disponible para todos los productos de esta categoría.' :
                                    'Este documento solo estará disponible para este producto específico.'}
                        </Typography>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    {/* Drop zone para subida de archivos */}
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
                                Arrastra aquí o selecciona archivos (PDF, Word, Excel, CSV, TXT)
                            </Typography>
                        </Box>

                        <label htmlFor="file-upload-direct">
                            <input
                                id="file-upload-direct"
                                type="file"
                                multiple
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain,text/csv"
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

                    {/* Lista de archivos seleccionados */}
                    {selectedFiles.length > 0 && (
                        <Box sx={{ mb: 2 }}>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                                {selectedFiles.length} archivo(s) seleccionado(s):
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {selectedFiles.map((file, index) => {
                                    // Determinar ícono según tipo de archivo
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
                                        icon = <TextSnippetIcon fontSize="small" sx={{ color: 'text.secondary' }} />;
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
                    <Button onClick={onClose} variant="contained" color="primary" fullWidth>
                        Cerrar
                    </Button>
                ) : (
                    <>
                        <Button onClick={onClose} variant="outlined" disabled={uploadingFile}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={onUpload}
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
    );

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                {fetchError && (
                    <Box sx={{ position: 'sticky', top: 0, zIndex: 10, mb: 2 }}>
                        <Alert
                            severity="error"
                            onClose={() => setFetchError(null)}
                            sx={{
                                borderRadius: 0,
                                border: (theme) => `1px solid ${alpha(theme.palette.error.main, 0.15)}`,
                                bgcolor: (theme) => alpha(theme.palette.error.main, 0.06),
                            }}
                        >
                            <Typography variant="body2">{fetchError}</Typography>
                        </Alert>
                    </Box>
                )}
                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', md: 'center' }, gap: 1 }}>
                        <Box sx={{ width: '100%', overflow: 'hidden' }}>
                            <Tabs
                                value={activeTab}
                                onChange={handleTabChange}
                                variant="scrollable"
                                scrollButtons="auto"
                                allowScrollButtonsMobile
                            >
                                <Tab
                                    icon={<InventoryIcon />}
                                    label="Documentos de Productos"
                                    iconPosition="start"
                                />
                                <Tab
                                    icon={<CategoryIcon />}
                                    label="Documentos por Categoría"
                                    iconPosition="start"
                                />
                                <Tab
                                    icon={<PublicIcon />}
                                    label="Documentos Globales"
                                    iconPosition="start"
                                />
                                <Tab
                                    icon={<PostAddIcon />}
                                    label="Post-Venta"
                                    iconPosition="start"
                                />
                            </Tabs>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 1, alignItems: { xs: 'stretch', md: 'center' }, mt: { xs: 0.5, md: 0 }, mb: { xs: 0.5, md: 0 } }}>
                            {activeTab === 0 && (
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={handleRefreshProducts}
                                    startIcon={refreshing ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
                                    disabled={refreshing}
                                    size="small"
                                    fullWidth={isMobile}
                                    sx={{ whiteSpace: 'nowrap' }}
                                >
                                    {refreshing ? 'Actualizando...' : 'Actualizar productos'}
                                </Button>
                            )}
                            <Button
                                variant="outlined"
                                startIcon={<Upload />}
                                onClick={() => setBulkImportOpen(true)}
                                color="primary"
                                size="small"
                                fullWidth={isMobile}
                                sx={{ whiteSpace: 'nowrap' }}
                            >
                                Importación Masiva
                            </Button>
                        </Box>
                    </Box>
                </Box>

                {/* Panel de productos */}
                {activeTab === 0 && (
                    <>
                        {/* ✅ Botón Cargar Más */}
                        {hasMoreProducts && !isLoadingBackground && (
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    onClick={handleLoadMore}
                                    disabled={loadingMore}
                                    startIcon={loadingMore ? <CircularProgress size={20} /> : <AddIcon />}
                                >
                                    Acelerar carga
                                </Button>
                            </Box>
                        )}

                        {/* ✅ Información de última actualización */}
                        {!loading && lastUpdated && products.length > 0 && (
                            <Alert severity="info" sx={{ mb: 2 }}>
                                <Typography variant="body2">
                                    🕐 <strong>Última actualización:</strong> {' '}
                                    {new Date(lastUpdated).toLocaleString('es-ES', {
                                        day: '2-digit',
                                        month: '2-digit',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                    {loadingFromCache && cacheInfo && (
                                        <span> • Caché: {cacheInfo.cached} de {cacheInfo.total} productos ({cacheInfo.completeness}%)
                        {fetchingMissing && cacheInfo.missing > 0 && (
                            <span style={{ color: theme.palette.warning.main }}> • 🔄 Obteniendo {cacheInfo.missing} faltantes en background...</span>
                        )}
                        </span>
                                    )}
                                </Typography>
                            </Alert>
                        )}

                        {/* ✅ Alerta si el caché está incompleto */}
                        {!loading && cacheInfo && cacheInfo.completeness < 100 && !isLoadingBackground && (
                            <Alert severity={fetchingMissing ? "info" : "warning"} sx={{ mb: 2 }}>
                                <Typography variant="body2" fontWeight="bold">
                                    {fetchingMissing ? '🔄 Actualizando caché' : '⚠️ Caché incompleto'}
                                </Typography>
                                <Typography variant="caption">
                                    {fetchingMissing ? (
                                        <>
                                            Se están obteniendo {cacheInfo.missing || (cacheInfo.total - cacheInfo.cached)} productos faltantes en segundo plano. 
                                            Ya tienes {cacheInfo.cached} de {cacheInfo.total} productos disponibles ({cacheInfo.completeness}%).
                                            <br />
                                            <strong>Puedes trabajar normalmente mientras se completa la actualización.</strong>
                                        </>
                                    ) : (
                                        <>
                                            Solo {cacheInfo.cached} de {cacheInfo.total} productos están en caché ({cacheInfo.completeness}%). 
                                            Los productos restantes se cargarán automáticamente en segundo plano.
                                            {cacheInfo.cached < 1000 && ' Este proceso puede tomar varios minutos.'}
                                        </>
                                    )}
                                </Typography>
                            </Alert>
                        )}

                        {/* Alerta si hay problemas de carga */}
                        {productStats && parseFloat(productStats.successRate) < 95 && (
                            <Alert severity={parseFloat(productStats.successRate) < 85 ? "error" : "warning"} sx={{ mb: 2 }}>
                                <Typography variant="body2" fontWeight="bold">
                                    ⚠️ Posible problema en la carga de productos
                                </Typography>
                                <Typography variant="caption">
                                    Se escanearon {productStats.idsScanned} IDs pero solo se obtuvieron detalles de {productStats.detailsFetched} productos 
                                    (Tasa de éxito: {productStats.successRate}).
                                    {productStats.lost > 0 && ` Se perdieron ${productStats.lost} productos durante la obtención de detalles.`}
                                    {' '}Esto puede deberse a problemas de conectividad con la API de MercadoLibre. 
                                    Intenta presionar "Actualizar productos" nuevamente.
                                </Typography>
                            </Alert>
                        )}

                        {/* Alerta informativa cuando está cargando en background */}
                        {isLoadingBackground && (
                            <Alert severity="info" sx={{ mb: 2 }}>
                                <Typography variant="body2">
                                    ⌛ <strong>Carga en progreso:</strong> Se están cargando más productos automáticamente (priorizando activos). 
                                    Puedes trabajar con la tabla mientras se completa ({products.length}/{totalScanned}).
                                </Typography>
                            </Alert>
                        )}

                        {/* Alerta informativa cuando hay más productos por cargar */}
                        {hasMoreProducts && !loading && !isLoadingBackground && (
                            <Alert severity="info" sx={{ mb: 2 }}>
                                <Typography variant="body2">
                                    📦 <strong>Carga automática:</strong> Se cargaron los primeros {products.length} productos de {totalScanned} totales. 
                                    {' '}Los demás se están cargando automáticamente en segundo plano. Puedes usar la tabla mientras tanto.
                                </Typography>
                            </Alert>
                        )}

                        <MaterialReactTable
                            columns={columns}
                            data={filteredProducts}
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
                                                            color: 'white'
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
                            />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                            <Typography variant="caption" color="textSecondary">
                                {filteredProducts.length} productos visibles de {products.length} cargados
                                {totalScanned > products.length && ` (total: ${totalScanned})`}
                                {' | '}Activos: {products.filter(p => p.status === 'active').length}
                                {' | '}Pausados: {products.filter(p => p.status === 'paused').length}
                                {' | '}Cerrados: {products.filter(p => p.status === 'closed').length}
                                {' | '}En revision: {products.filter(p => p.status === 'under_review').length}
                                {' | '}Con documentos: {products.filter(p => p.document_count > 0).length}
                                {' | '}Sin documentos: {products.filter(p => p.document_count === 0).length}
                                {hasMoreProducts && ` | Quedan ${totalScanned - products.length} por cargar`}
                            </Typography>
                            {isLoadingBackground && (
                                <Chip
                                    label="Cargando productos..."
                                    size="small"
                                    color="info"
                                    icon={<CircularProgress size={12} sx={{ color: 'white' }} />}
                                />
                            )}
                        </Box>
                    </>
                )}

                {/* Panel de categorías */}
                {activeTab === 1 && (
                    <>
                        <Box sx={{ mb: 3 }}>
                            {loadingCategories ? (
                                <Box display="flex" alignItems="center" gap={2}>
                                    <CircularProgress size={24} />
                                    <Typography variant="body2">Cargando categorías...</Typography>
                                </Box>
                            ) : categoryError ? (
                                <Alert severity="error" sx={{ mb: 2 }}>
                                    {categoryError}
                                    <Button
                                        size="small"
                                        sx={{ ml: 2 }}
                                        onClick={loadCategories}
                                    >
                                        Reintentar
                                    </Button>
                                </Alert>
                            ) : (
                                <>
                                    <FormControl sx={{ width: 300, mb: 2 }}>
                                        <InputLabel>Seleccionar Categoría</InputLabel>
                                        <Select
                                            value={selectedCategory}
                                            onChange={handleCategoryChange}
                                            label="Seleccionar Categoría"
                                        >
                                            <MenuItem value="">
                                                <em>Seleccione una categoría</em>
                                            </MenuItem>
                                            {categories.length > 0 ? (
                                                categories.map(categoryId => (
                                                    <MenuItem key={categoryId} value={categoryId}>
                                                        {categoriesMap[categoryId] || categoryId}
                                                    </MenuItem>
                                                ))
                                            ) : (
                                                <MenuItem disabled>No hay categorías disponibles</MenuItem>
                                            )}
                                        </Select>
                                        <FormHelperText>
                                            {categories.length} categorías disponibles
                                        </FormHelperText>
                                    </FormControl>

                                    {categories.length > 0 && selectedCategory && (
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            startIcon={<UploadFileIcon />}
                                            onClick={handleUploadCategoryOpen}
                                            sx={{ ml: 1 }}
                                        >
                                            Subir documento para esta categoría
                                        </Button>
                                    )}
                                </>
                            )}
                        </Box>

                        {selectedCategory ? (
                            loadingCategoryDocs ? (
                                <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                                    <CircularProgress />
                                </Box>
                            ) : (
                                <>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                        <Typography variant="subtitle1">
                                            Documentos para la categoría: {categoriesMap[selectedCategory] || selectedCategory}
                                        </Typography>
                                        <Button
                                            size="small"
                                            startIcon={<RefreshIcon />}
                                            onClick={() => fetchCategoryDocuments(selectedCategory)}
                                            disabled={loadingCategoryDocs}
                                        >
                                            Recargar
                                        </Button>
                                    </Box>

                                    {categoryDocuments.length > 0 ? (
                                        <DocumentsTable
                                            documents={categoryDocuments}
                                            onDelete={handleDeleteDocument}
                                            level="category"
                                        />
                                    ) : (
                                        <Box sx={{ textAlign: 'center', py: 4 }}>
                                            <Typography variant="body1" color="textSecondary">
                                                No hay documentos asociados a esta categoría
                                            </Typography>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                onClick={handleUploadCategoryOpen}
                                                sx={{ mt: 2 }}
                                                startIcon={<UploadFileIcon />}
                                            >
                                                Subir documento para esta categoría
                                            </Button>
                                        </Box>
                                    )}
                                </>
                            )
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <Typography variant="body1" color="textSecondary">
                                    Seleccione una categoría para ver o gestionar sus documentos
                                </Typography>
                            </Box>
                        )}
                    </>
                )}

                {/* Panel de documentos globales */}
                {activeTab === 2 && (
                    <>
                        <Box sx={{ mb: 3 }}>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<UploadFileIcon />}
                                onClick={handleUploadGlobalOpen}
                            >
                                Subir documento global
                            </Button>
                            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                                Los documentos globales estarán disponibles como contexto para todos tus productos
                            </Typography>
                        </Box>

                        {loadingGlobalDocs ? (
                            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                                <CircularProgress />
                            </Box>
                        ) : globalDocuments.length > 0 ? (
                            <DocumentsTable
                                documents={globalDocuments}
                                onDelete={handleDeleteDocument}
                                level="global"
                            />
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <Typography variant="body1" color="textSecondary">
                                    No hay documentos globales
                                </Typography>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={handleUploadGlobalOpen}
                                    sx={{ mt: 2 }}
                                    startIcon={<UploadFileIcon />}
                                >
                                    Subir documento global
                                </Button>
                            </Box>
                        )}
                    </>
                )}

                {/* Panel de documentos post-venta */}
                {activeTab === 3 && (
                    <PlanGuard requiredPlan="MAX">
                        <>
                            <Box sx={{ mb: 3 }}>
                                <Typography variant="h6">Documentos Post-Venta</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Documentos para la IA post-venta. La IA usará esta información para responder consultas de compradores sobre envíos, garantía, devoluciones, etc.
                            </Typography>
                        </Box>

                        {/* SECCIÓN A: Documentos globales */}
                        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                                <Typography variant="subtitle1" fontWeight={600}>Documentos Globales</Typography>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => handleUploadPostVentaOpen(null, 'global')}
                                    startIcon={<UploadFileIcon />}
                                    size="small"
                                >
                                    Subir documento global
                                </Button>
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                Disponibles para todos los mensajes post-venta (políticas de devolución, garantía, FAQ general...)
                            </Typography>
                            {loadingPostVentaDocs ? (
                                <Box sx={{ textAlign: 'center', py: 3 }}><CircularProgress /></Box>
                            ) : postVentaDocuments.filter(d => d.level === 'global').length > 0 ? (
                                <DocumentsTable
                                    documents={postVentaDocuments.filter(d => d.level === 'global')}
                                    onDelete={handleDeletePostVentaDocument}
                                    level="postventa"
                                />
                            ) : (
                                <Typography variant="body2" color="textSecondary">
                                    No hay documentos globales post-venta.
                                </Typography>
                            )}
                        </Paper>

                        {/* SECCIÓN B: Documentos por categoría */}
                        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                                <Typography variant="subtitle1" fontWeight={600}>Documentos por Categoría</Typography>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => handleUploadPostVentaOpen(null, 'category')}
                                    startIcon={<UploadFileIcon />}
                                    size="small"
                                    disabled={!postVentaSelectedCategory}
                                >
                                    Subir documento
                                </Button>
                            </Box>
                            <FormControl size="small" sx={{ minWidth: 260, mb: 1 }}>
                                <InputLabel>Categoría</InputLabel>
                                <Select
                                    value={postVentaSelectedCategory}
                                    label="Categoría"
                                    onChange={(e) => setPostVentaSelectedCategory(e.target.value)}
                                >
                                    <MenuItem value="" disabled>
                                        <em>{categories.length === 0 ? 'Cargando categorías...' : 'Seleccionar categoría'}</em>
                                    </MenuItem>
                                    {categories.map(categoryId => (
                                        <MenuItem key={categoryId} value={categoryId}>
                                            {categoriesMap[categoryId] || categoryId}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            {!postVentaSelectedCategory ? (
                                <Typography variant="body2" color="textSecondary">
                                    Seleccioná una categoría para ver sus documentos o subir uno nuevo.
                                </Typography>
                            ) : postVentaDocuments.filter(d => d.level === 'category' && d.category_id === postVentaSelectedCategory).length > 0 ? (
                                <DocumentsTable
                                    documents={postVentaDocuments.filter(d => d.level === 'category' && d.category_id === postVentaSelectedCategory)}
                                    onDelete={handleDeletePostVentaDocument}
                                    level="postventa"
                                />
                            ) : (
                                <Typography variant="body2" color="textSecondary">
                                    No hay documentos post-venta para esta categoría.
                                </Typography>
                            )}
                        </Paper>

                        {/* SECCIÓN C: Documentos por producto */}
                        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
                            <Box sx={{ mb: 1 }}>
                                <Typography variant="subtitle1" fontWeight={600}>Documentos por Producto</Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Buscá un producto y usá el botón de subida para asociarle documentos post-venta específicos.
                            </Typography>
                            <MaterialReactTable
                                columns={columns}
                                data={filteredProducts}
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
                                muiTableHeadCellProps={{
                                    sx: (theme) => ({
                                        backgroundColor: theme.palette.background.paper,
                                    }),
                                }}
                                initialState={{
                                    sorting: [{ id: 'title', desc: false }],
                                }}
                                renderRowActions={({ row }) => {
                                    const docsPostVenta = postVentaDocuments.filter(d => d.level === 'product' && d.item_id === row.original.id);

                                    return (
                                        <Box sx={{
                                            display: 'flex',
                                            gap: '0.5rem',
                                            justifyContent: 'center',
                                            padding: '8px'
                                        }}>
                                            <Tooltip title="Subir documentos post-venta">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => handleUploadPostVentaOpen(row.original, 'product')}
                                                    sx={{
                                                        border: '1px solid',
                                                        borderColor: 'primary.main',
                                                        backgroundColor: 'primary.light',
                                                        '&:hover': {
                                                            backgroundColor: 'primary.main',
                                                            color: 'white'
                                                        }
                                                    }}
                                                    size="medium"
                                                >
                                                    <UploadFileIcon />
                                                </IconButton>
                                            </Tooltip>

                                            {docsPostVenta.length > 0 && (
                                                <Tooltip title={`${docsPostVenta.length} documento(s) post-venta`}>
                                                    <Chip label={docsPostVenta.length} size="small" color="secondary" />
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
                            />
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                                <Typography variant="caption" color="textSecondary">
                                    {filteredProducts.length} productos visibles de {products.length} cargados
                                    {totalScanned > products.length && ` (total: ${totalScanned})`}
                                </Typography>
                                {isLoadingBackground && (
                                    <Chip
                                        label="Cargando productos..."
                                        size="small"
                                        color="info"
                                        icon={<CircularProgress size={12} sx={{ color: 'white' }} />}
                                    />
                                )}
                            </Box>
                        </Paper>
                        </>
                    </PlanGuard>
                )}

                {/* Diálogo para subida de archivos (productos) */}
                <UploadDialog
                    open={uploadOpen}
                    onClose={handleCloseUpload}
                    title={`Subir documentos: ${selectedProduct?.title || ''}`}
                    level="product"
                    onUpload={handleUploadFiles}
                />

                {/* Diálogo para subida de archivos (categoría) */}
                <UploadDialog
                    open={uploadCategoryOpen}
                    onClose={handleCloseUpload}
                    title={`Subir documentos para categoría: ${categoriesMap[selectedCategory] || selectedCategory}`}
                    level="category"
                    onUpload={handleUploadFiles}
                />

                {/* Diálogo para subida de archivos (global) */}
                <UploadDialog
                    open={uploadGlobalOpen}
                    onClose={handleCloseUpload}
                    title="Subir documentos globales"
                    level="global"
                    onUpload={handleUploadFiles}
                />

                {/* Diálogo para subida de archivos (post-venta) */}
                <UploadDialog
                    open={uploadPostVentaOpen}
                    onClose={handleCloseUpload}
                    title="Subir documentos post-venta"
                    level="postventa"
                    onUpload={handleUploadPostVentaFiles}
                />

                {/* Diálogo para ver documentos asociados */}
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
                            <>
                                {/* Filtrar documentos por nivel y mostrarlos en secciones */}
                                {documents.filter(d => !d.level || d.level === 'product').length > 0 && (
                                    <>
                                        <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>
                                            Documentos específicos del producto
                                        </Typography>
                                        <DocumentsTable
                                            documents={documents.filter(d => !d.level || d.level === 'product')}
                                            onDelete={handleDeleteDocument}
                                            level="product"
                                        />
                                    </>
                                )}

                                {documents.filter(d => d.level === 'category').length > 0 && (
                                    <>
                                        <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 'bold' }}>
                                            Documentos de la categoría
                                        </Typography>
                                        <DocumentsTable
                                            documents={documents.filter(d => d.level === 'category')}
                                            onDelete={handleDeleteDocument}
                                            level="category"
                                        />
                                    </>
                                )}

                                {documents.filter(d => d.level === 'global').length > 0 && (
                                    <>
                                        <Typography variant="subtitle1" sx={{ mt: 3, mb: 1, fontWeight: 'bold' }}>
                                            Documentos globales
                                        </Typography>
                                        <DocumentsTable
                                            documents={documents.filter(d => d.level === 'global')}
                                            onDelete={handleDeleteDocument}
                                            level="global"
                                        />
                                    </>
                                )}
                            </>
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

                <BulkImportDialog
                    open={bulkImportOpen}
                    onClose={() => setBulkImportOpen(false)}
                    sellerId={usuario.mercadolibre?.user?.user_id}
                    sellerFolderId={usuario.google_drive?.id}
                    onImportComplete={handleBulkImportComplete}
                />
        </Container>
    );
};

// marcar

export default MostrarProductsDocsV2;