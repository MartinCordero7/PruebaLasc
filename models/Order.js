const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  id: { 
    type: String, 
    trim: true, 
    unique: true, 
    sparse: true 
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  items: [{
    id: String,
    nombre: String,
    cantidad: Number,
    precio: Number,
    descripcion: String,
    imagen: String,
    subtotal: Number
  }],
  resumen: {
    cliente: {
      id: String,
      nombre: String,
      apellido: String,
      email: String,
      telefono: String,
      cedula: String
    },
    productos: [{
      id: String,
      nombre: String,
      cantidad: Number,
      precio: Number,
      subtotal: Number
    }],
    totales: {
      subtotal: Number,
      iva: Number,
      envio: Number,
      discount: Number,
      total: Number
    },
    entrega: {
      direccion: String,
      referencias: String,
      contacto: String,
      instrucciones: String,
      fechaEstimada: Date,
      location: mongoose.Schema.Types.Mixed,
      costo: Number
    },
    pago: {
      metodo: String,
      metodoPagoNombre: String,
      referencia: String,
      estado: String
    },
    invoiceNumber: String
  },
  estado: {
    type: String,
    enum: ['confirmado', 'pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'],
    default: 'confirmado'
  },
  fecha: {
    type: Date,
    default: Date.now
  }
});

orderSchema.set('toJSON', {
  versionKey: false
});

orderSchema.set('toObject', {
  versionKey: false
});

module.exports = mongoose.model('Order', orderSchema);
