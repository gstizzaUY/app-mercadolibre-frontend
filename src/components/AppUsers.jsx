import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { MaterialReactTable } from 'material-react-table';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Stack, TextField, Tooltip, useMediaQuery, useTheme, Typography } from '@mui/material';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Delete, Edit, Lock } from '@mui/icons-material';
import clienteAxios from '../config/axios';
import useUsuario from '../hooks/useUsuario';
import PageLayout from '../layout/PageLayout';

const rol = ['Admin', 'Usuario'];

const Example = () => {
    const { usuario } = useUsuario();
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [tableData, setTableData] = useState([]);
    const [validationErrors, setValidationErrors] = useState({});
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        const obtenerAppUsers = async () => {
            try {
                const { data } = await clienteAxios.get(`/app-user/obtener-app-users/${usuario._id}`);
                setTableData(data);
            }
            catch (error) {
                console.log(error);
            }
        }
        obtenerAppUsers();
    }, []);

    const handleCreateNewRow = async (values) => {
        values.userAdmin = usuario._id.toString();
        // delete values._id;
        try {
            const response = await clienteAxios.post('/app-user/', values);
            if (response.status === 200) {
                setTableData([...tableData, response.data.appUserGuardado]);
            }
        }
        catch (error) {
            if (error.response && error.response.status === 400) {
                alert(error.response.data.message);
            } else if (error.response && error.response.status === 500) {
                alert(error.response.data.message);
            } else {
                console.log(`Respuesta inesperada: ${error.response ? error.response.status : 'No response'}`);
                alert(`Respuesta inesperada: ${error.response ? error.response.status : 'No response'}`);
            }
        }
    };

    const handleSaveRowEdits = async ({ exitEditingMode, row, values }) => {
        if (!Object.keys(validationErrors).length) {
            tableData[row.index] = values;
            try {
                await clienteAxios.put(`/app-user/actualizar/${values._id}`, values);
                setTableData([...tableData]);
                exitEditingMode();
            }
            catch (error) {
                console.log(error);
            }
        }
    };

    const handleCancelRowEdits = () => {
        setValidationErrors({});
    };

    const handleCambiarPassword = async (userId, newPassword) => {
        try {
            await clienteAxios.put(`/app-user/cambiar-password/${userId}`, { password: newPassword });
        } catch (error) {
            alert(error.response?.data?.message || 'Error al cambiar la contraseña');
        }
    };

    const handleDeleteRow = useCallback(
        async (row) => {
            if (
                !confirm(`Está seguro que quiere eliminar a ${row.getValue('nombre')}?`)
            ) {
                return;
            }
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
                await clienteAxios.delete(`/app-user/eliminar/${row.getValue('_id')}`, config);
                setTableData(tableData.filter(usuario => usuario._id !== row.getValue('_id')));
            }
            catch (error) {
                console.log(error);
            }

        },
        [tableData],
    );

    const getCommonEditTextFieldProps = useCallback(
        (cell) => {
            return {
                error: !!validationErrors[cell.id],
                helperText: validationErrors[cell.id],
                onBlur: (event) => {
                    const isValid =
                        cell.column.id === 'email'
                            ? validateEmail(event.target.value)
                            : cell.column.id === 'age'
                                ? validateAge(+event.target.value)
                                : validateRequired(event.target.value);
                    if (!isValid) {
                        setValidationErrors({
                            ...validationErrors,
                            [cell.id]: `${cell.column.columnDef.header} is required`,
                        });
                    } else {
                        delete validationErrors[cell.id];
                        setValidationErrors({
                            ...validationErrors,
                        });
                    }
                },
            };
        },
        [validationErrors],
    );

    const columns = useMemo(
        () => [
            {
                accessorKey: '_id',
                header: 'Id',
                enableColumnOrdering: false,
                enableEditing: false,
                enableSorting: false,
                size: 50,
                muiTableBodyCellEditTextFieldProps: {}, // Modificado aquí
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'nombre',
                header: 'Nombre',
                size: 100,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                }),
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'apellido',
                header: 'Apellido',
                size: 100,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                }),
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'email',
                header: 'Email',
                size: 100,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                    type: 'email',
                }),
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'password',
                header: 'Password',
                size: 100,
                enableEditing: false,
                Edit: () => null,
                Cell: () => null,
            },
            {
                accessorKey: 'rol',
                header: 'Rol',
                size: 40,
                muiTableBodyCellEditTextFieldProps: {
                    select: true,
                    children: rol.map((rol) => (
                        <MenuItem key={rol} value={rol}>
                            {rol}
                        </MenuItem>
                    )),
                },
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
        ],
        [getCommonEditTextFieldProps],
    );

    return (
        <PageLayout>
                <MaterialReactTable
                    displayColumnDefOptions={{
                        'mrt-row-actions': {
                            muiTableHeadCellProps: {
                                align: 'center',
                            },
                            size: 120,
                        },
                    }}
                    columns={columns}
                    data={tableData}
                    localization={{
                        ...MRT_Localization_ES,
                        noRecordsToDisplay: 'Cargando datos, por favor espere',
                    }}
                    muiTablePaperProps={{
                        elevation: 0,
                        sx: {
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            overflow: 'hidden',
                        },
                    }}
                    initialState={{ density: 'comfortable', columnVisibility: { 'password': false, '_id': false } }}
                    positionActionsColumn="last"
                    editingMode="modal"
                    enableColumnOrdering
                    enableEditing
                    onEditingRowSave={handleSaveRowEdits}
                    onEditingRowCancel={handleCancelRowEdits}
                    renderRowActions={({ row, table }) => (
                        <Box sx={{ display: 'flex', gap: '1rem' }}>
                            <Tooltip arrow placement="left" title="Edit">
                                <IconButton onClick={() => table.setEditingRow(row)}>
                                    <Edit />
                                </IconButton>
                            </Tooltip>
                            <Tooltip arrow placement="top" title="Cambiar contraseña">
                                <IconButton onClick={() => { setSelectedUserId(row.original._id); setPasswordModalOpen(true); }}>
                                    <Lock fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip arrow placement="right" title="Delete">
                                <IconButton color="error" onClick={() => handleDeleteRow(row)}>
                                    <Delete />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    )}
                    renderTopToolbarCustomActions={() => (
                        <Button
                            color="primary"
                            onClick={() => setCreateModalOpen(true)}
                            variant="contained"
                        >
                            Nuevo Usuario
                        </Button>
                    )}
                />
                <CreateNewAccountModal
                    columns={columns}
                    open={createModalOpen}
                    onClose={() => setCreateModalOpen(false)}
                    onSubmit={handleCreateNewRow}
                />
                <CambiarPasswordModal
                    open={passwordModalOpen}
                    onClose={() => { setPasswordModalOpen(false); setSelectedUserId(null); }}
                    onSubmit={(pwd) => handleCambiarPassword(selectedUserId, pwd)}
                />
        </PageLayout>
    );
};

const CreateNewAccountModal = ({ open, columns, onClose, onSubmit }) => {
    const [values, setValues] = useState(() =>
        columns
            .filter(column => column.accessorKey && column.accessorKey !== '_id') // Filtrar la columna '_id'
            .reduce((acc, column) => {
                acc[column.accessorKey] = '';
                return acc;
            }, {}),
    );

    const handleSubmit = () => {
        onSubmit(values);
        onClose();
    };

    return (
        <Dialog open={open}>
            <DialogTitle textAlign="center">Crear Nuevo Usuario</DialogTitle>
            <DialogContent>
                <form onSubmit={(e) => e.preventDefault()}>
                    <Stack
                        sx={{
                            width: '100%',
                            minWidth: { xs: '300px', sm: '360px', md: '400px' },
                            gap: '1.5rem',
                        }}
                    >
                        {columns
                            .filter(column => column.accessorKey && column.accessorKey !== '_id') // Filtrar la columna '_id'
                            .map((column) => (
                                <TextField
                                    key={column.accessorKey}
                                    label={column.header}
                                    value={values[column.accessorKey]}
                                    onChange={(e) =>
                                        setValues({
                                            ...values,
                                            [column.accessorKey]: e.target.value,
                                        })
                                    }
                                    {...column.muiTableBodyCellEditTextFieldProps}
                                />
                            )
                            )}
                    </Stack>
                </form>
            </DialogContent>
            <DialogActions sx={{ p: '1.25rem' }}>
                <Button onClick={onClose}>Cancelar</Button>
                <Button color="primary" onClick={handleSubmit} variant="contained">
                    Crear Nuevo Usuario
                </Button>
            </DialogActions>
        </Dialog>
    );
};

const validateRequired = (value) => !!value.length;
const validateEmail = (email) =>
    !!email.length &&
    email
        .toLowerCase()
        .match(
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
        );
const CambiarPasswordModal = ({ open, onClose, onSubmit }) => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    const handleClose = () => {
        setPassword('');
        setConfirmPassword('');
        setError('');
        onClose();
    };

    const handleSubmit = async () => {
        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }
        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }
        await onSubmit(password);
        handleClose();
    };

    return (
        <Dialog open={open} onClose={handleClose}>
            <DialogTitle textAlign="center">Cambiar contraseña</DialogTitle>
            <DialogContent>
                <Stack sx={{ width: '100%', minWidth: { xs: '300px', sm: '360px' }, gap: '1.5rem', mt: 1 }}>
                    <TextField
                        label="Nueva contraseña"
                        type="password"
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    />
                    <TextField
                        label="Confirmar contraseña"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                        error={!!error}
                        helperText={error}
                    />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ p: '1.25rem' }}>
                <Button onClick={handleClose}>Cancelar</Button>
                <Button color="primary" onClick={handleSubmit} variant="contained">
                    Guardar contraseña
                </Button>
            </DialogActions>
        </Dialog>
    );
};

const validateAge = (age) => age >= 18 && age <= 50;

export default Example;