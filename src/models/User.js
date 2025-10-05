import mongoose from 'mongoose';

const passwordRules = [
  { reg: /.{8,}/,     msg: 'Min 8 caracteres' },
  { reg: /[A-Z]/,     msg: 'Min 1 mayúscula' },
  { reg: /\d/,        msg: 'Min 1 dígito' },
  { reg: /[#\$%&*@]/, msg: 'Min 1 carácter especial (# $ % & * @)' }
];

const UserSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  lastName:    { type: String, required: true },              // requerido
  email:       { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:    { type: String, required: true, select: false }, // valida ANTES de hashear (en el controller)
  phoneNumber: { type: String, required: true },              // requerido
  birthdate:   { type: Date,   required: true },              // requerido (calcular edad en front si quieres)
  url_profile: { type: String },                              // opcional
  adress:      { type: String },                              // así está escrito en el enunciado
  roles:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'Role' }]
}, { timestamps: true });

// Valida las reglas del password cuando venga en plano (antes del hash)
UserSchema.path('password').validate(function (v) {
  // si el doc ya tiene password hasheado (updates sin cambio), no validar aquí
  if (!this.isModified('password')) return true;
  return passwordRules.every(r => r.reg.test(v));
}, 'La contraseña no cumple las reglas mínimas');

export default mongoose.model('User', UserSchema);
