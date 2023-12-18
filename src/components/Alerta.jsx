import Alert from '@mui/material/Alert'

const Alerta = ({alerta}) => {
  return (
  <div>

    {(alerta.error) ? ( <Alert severity="error">{alerta.msg}</Alert> ) : ( <Alert severity="success">{alerta.msg}</Alert> )
    }
  </div>
  )
}

export default Alerta
