import React, { Component } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, TextField, Button, Stack, Typography, Dialog, DialogTitle,
  DialogContent, DialogActions, Card, CardContent, CardMedia
} from '@mui/material';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      productos: [],
      recuperado: false,
      form: { codigo: '', descripcion: '', precio: '', imagen: '' },
      creando: false,
      error: null,
      detalle: null,
      editando: null
    };
  }

  componentDidMount() {
    this.cargarProductos();
  }

  cargarProductos = () => {
    fetch('http://127.0.0.1:8000/api/productos/')
      .then((r) => r.json())
      .then((prod) => this.setState({ productos: prod, recuperado: true }))
      .catch(() => this.setState({ error: 'Error al obtener productos' }));
  };

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState({ form: { ...this.state.form, [name]: value } });
  };

  handleSubmit = (e) => {
    e.preventDefault();
    this.setState({ creando: true, error: null });

    const payload = {
      codigo: Number(this.state.form.codigo),
      descripcion: this.state.form.descripcion,
      precio: Number(this.state.form.precio),
      imagen: this.state.form.imagen
    };

    fetch('http://127.0.0.1:8000/api/productos/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then(() => {
        this.setState({
          form: { codigo: '', descripcion: '', precio: '', imagen: '' },
          creando: false
        });
        this.cargarProductos();
      })
      .catch((err) => this.setState({ creando: false, error: 'Error: ' + err.message }));
  };

  abrirDetalle = (producto) => this.setState({ detalle: producto });
  cerrarDetalle = () => this.setState({ detalle: null });

  abrirEdicion = (producto) => this.setState({ editando: producto, form: { ...producto } });
  cancelarEdicion = () => this.setState({ editando: null, form: { codigo: '', descripcion: '', precio: '', imagen: '' } });

  guardarEdicion = () => {
    const { codigo, descripcion, precio, imagen } = this.state.form;
    fetch(`http://127.0.0.1:8000/api/productos/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo, descripcion, precio, imagen })
    }).then(() => {
      this.cancelarEdicion();
      this.cargarProductos();
    });
  };

  render() {
    if (!this.state.recuperado) return <Typography variant="h6">Cargando...</Typography>;

    return (
      <Stack spacing={4} alignItems="center" sx={{ mt: 4, mb: 5 }}>
        <Typography variant="h4" fontWeight="bold">
          Lista de productos
        </Typography>

        <TableContainer component={Paper} sx={{ maxWidth: 800 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>Imagen</b></TableCell>
                <TableCell><b>Código</b></TableCell>
                <TableCell><b>Descripción</b></TableCell>
                <TableCell><b>Precio</b></TableCell>
                <TableCell><b>Acciones</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {this.state.productos.map((p) => (
                <TableRow key={p.codigo}>
                  <TableCell>
                    {p.imagen ? (
                      <img src={p.imagen} alt={p.descripcion} width="60" height="60" style={{ borderRadius: '8px' }} />
                    ) : (
                      <Typography variant="body2" color="text.secondary">Sin imagen</Typography>
                    )}
                  </TableCell>
                  <TableCell>{p.codigo}</TableCell>
                  <TableCell>{p.descripcion}</TableCell>
                  <TableCell>{p.precio}</TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => this.abrirDetalle(p)}>Ver</Button>
                    <Button size="small" onClick={() => this.abrirEdicion(p)}>Editar</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h5" fontWeight="bold">
          {this.state.editando ? 'Editar producto' : 'Agregar nuevo producto'}
        </Typography>

        <Paper sx={{ p: 3, maxWidth: 600 }}>
          <form onSubmit={this.state.editando ? (e) => { e.preventDefault(); this.guardarEdicion(); } : this.handleSubmit}>
            <Stack spacing={2}>
              <TextField label="Código" name="codigo" type="number" value={this.state.form.codigo} onChange={this.handleChange} required disabled={this.state.editando}/>
              <TextField label="Descripción" name="descripcion" value={this.state.form.descripcion} onChange={this.handleChange} required />
              <TextField label="Precio" name="precio" type="number" step="0.01" value={this.state.form.precio} onChange={this.handleChange} required />
              <TextField label="URL de imagen" name="imagen" value={this.state.form.imagen} onChange={this.handleChange} />
              <Stack direction="row" spacing={2}>
                <Button variant="contained" type="submit" color="primary">
                  {this.state.editando ? 'Guardar cambios' : 'Agregar producto'}
                </Button>
                {this.state.editando && <Button onClick={this.cancelarEdicion}>Cancelar</Button>}
              </Stack>
            </Stack>
          </form>
        </Paper>

        {/* Diálogo de Detalle */}
        <Dialog open={Boolean(this.state.detalle)} onClose={this.cerrarDetalle}>
          {this.state.detalle && (
            <>
              <DialogTitle>{this.state.detalle.descripcion}</DialogTitle>
              <DialogContent>
                <Card>
                  {this.state.detalle.imagen && (
                    <CardMedia component="img" height="200" image={this.state.detalle.imagen} alt={this.state.detalle.descripcion} />
                  )}
                  <CardContent>
                    <Typography variant="body1">Código: {this.state.detalle.codigo}</Typography>
                    <Typography variant="body1">Precio: ${this.state.detalle.precio}</Typography>
                  </CardContent>
                </Card>
              </DialogContent>
              <DialogActions>
                <Button onClick={this.cerrarDetalle}>Cerrar</Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Stack>
    );
  }
}

export default App;
