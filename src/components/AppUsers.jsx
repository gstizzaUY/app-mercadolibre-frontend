import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MaterialReactTable } from 'material-react-table';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    MenuItem,
    Stack,
    TextField,
    Tooltip,
} from '@mui/material';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Delete, Edit } from '@mui/icons-material';
import clienteAxios from '../config/axios';
import useUsuario from '../hooks/useUsuario';


const rol = ['Admin', 'Usuario'];




const Example = () => {
    const { usuario, setUsuario } = useUsuario();
    const userAdmin = usuario._id.toString();
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [tableData, setTableData] = useState([]);
    const [validationErrors, setValidationErrors] = useState({});

    useEffect(() => {
        const obtenerAppUsers = async () => {
            try {
                const { data } = await clienteAxios.get(`/app-user/obtener-app-users/${userAdmin}`);
                setTableData(data);
            }
            catch (error) {
                console.log(error);
            }
        }
        obtenerAppUsers();
    }, []);

    const handleCreateNewRow = async (values) => {
        //send api create request here, then refetch or update local table data for re-render
        values.userAdmin = usuario._id.toString();
        // eliminar el campo id de values
        delete values._id;
        try {
            const { data } = await clienteAxios.post('/app-user/', values);
            setTableData([...tableData, data.appUserGuardado]);
        }
        catch (error) {
            console.log(error);
        }


    };

    const handleSaveRowEdits = async ({ exitEditingMode, row, values }) => {
        if (!Object.keys(validationErrors).length) {
            tableData[row.index] = values;
            //send/receive api updates here, then refetch or update local table data for re-render
            // editar el usuario en la base de datos
            try {
                const { data } = await clienteAxios.put(`/app-user/actualizar/${values._id}`, values);
                console.log('data: ', data);
                // actualizar tabledata con el nuevo usuario si la respuesta es exitosa
                setTableData([...tableData]);
                exitEditingMode(); //required to exit editing mode and close modal
            }
            catch (error) {
                console.log(error);
            }

            //   setTableData([...tableData]);
            //   exitEditingMode(); //required to exit editing mode and close modal
        }
    };

    const handleCancelRowEdits = () => {
        setValidationErrors({});
    };

    const handleDeleteRow = useCallback(
        async (row) => {
            if (
                !confirm(`Está seguro que quiere eliminar a ${row.getValue('nombre')}?`)
            ) {
                return;
            }
            //send api delete request here, then refetch or update local table data for re-render
            // eliminar el usuario de la base de datos usando Bearer token y el id del usuario

            try {
                // preparar el token por headers
                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
                // eliminar el usuario de la base de datos
                const { data } = await clienteAxios.delete(`/app-user/eliminar/${row.getValue('_id')}`, config);
                console.log('data: ', data);
                // actualizar tabledata con el nuevo usuario si la respuesta es exitosa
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
                        //set validation error for cell if invalid
                        setValidationErrors({
                            ...validationErrors,
                            [cell.id]: `${cell.column.columnDef.header} is required`,
                        });
                    } else {
                        //remove validation error for cell if valid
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
                enableEditing: false, //disable editing on this column
                enableSorting: false,
                size: 50,
            },
            {
                accessorKey: 'nombre',
                header: 'Nombre',
                size: 80,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                }),
            },
            {
                accessorKey: 'apellido',
                header: 'Apellido',
                size: 80,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                }),
            },
            {
                accessorKey: 'email',
                header: 'Email',
                size: 80,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                    type: 'email',
                }),
            },
            {
                accessorKey: 'password',
                header: 'Password',
                size: 100,
                type: 'password',
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                }),
            },
            {
                accessorKey: 'rol',
                header: 'Rol',
                size: 40,
                muiTableBodyCellEditTextFieldProps: {
                    select: true, //change to select for a dropdown
                    children: rol.map((rol) => (
                        <MenuItem key={rol} value={rol}>
                            {rol}
                        </MenuItem>
                    )),
                },
            },
        ],
        [getCommonEditTextFieldProps],
    );

    return (
        <>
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
                localization={MRT_Localization_ES}
                initialState={{ density: 'comfortable',  columnVisibility: { 'password': false }}}
                positionActionsColumn="last"
                editingMode="modal" //default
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
                        <Tooltip arrow placement="right" title="Delete">
                            <IconButton color="error" onClick={() => handleDeleteRow(row)}>
                                <Delete />
                            </IconButton>
                        </Tooltip>
                    </Box>
                )}
                renderTopToolbarCustomActions={() => (
                    <Button
                        color="secondary"
                        onClick={() => setCreateModalOpen(true)}
                        variant="contained"
                    >
                        Crear Nuevo Usuario
                    </Button>
                )}
            />
            <CreateNewAccountModal
                columns={columns}
                open={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                onSubmit={handleCreateNewRow}
            />
        </>
    );
};

//example of creating a mui dialog modal for creating new rows
export const CreateNewAccountModal = ({ open, columns, onClose, onSubmit }) => {
    const [values, setValues] = useState(() =>
        columns.reduce((acc, column) => {
            acc[column.accessorKey ?? ''] = '';
            return acc;
        }, {}),
    );

    const handleSubmit = () => {
        //put your validation logic here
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
                        {columns.map((column) => (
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
                <Button color="secondary" onClick={handleSubmit} variant="contained">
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
const validateAge = (age) => age >= 18 && age <= 50;

export default Example;
