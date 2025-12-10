const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true
  },
  descripcion: String,
  precio: {
    type: Number,
    required: true
  },
  stock: {
    type: Number,
    default: 0
  },
  descuento: {
    type: Number,
    default: 0
  },
  categoria: String,
  imagen: String,
  mililitros: String,
  fechaCreacion: {
    type: Date,
    default: Date.now
  },
  fechaModificacion: {
    type: Date,
    default: Date.now
  }
});

// Add virtual `id` field so API consumers can rely on `product.id` (maps to MongoDB _id)
productSchema.virtual('id').get(function() {
  return this._id ? this._id.toString() : undefined;
});

// Ensure virtuals are included when converting documents to JSON or Objects
productSchema.set('toJSON', {
  virtuals: true,
  versionKey: false
});

productSchema.set('toObject', {
  virtuals: true,
  versionKey: false
});

module.exports = mongoose.model('Product', productSchema);
