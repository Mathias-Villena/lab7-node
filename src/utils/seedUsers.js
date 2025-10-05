// src/utils/seedUsers.js
import bcrypt from 'bcrypt';
import userRepository from '../repositories/UserRepository.js';
import roleRepository from '../repositories/RoleRepository.js';

export default async function seedUsers() {
  const adminRole = await roleRepository.findByName('admin');
  const existing = await userRepository.findByEmail('admin@admin.com');
  if (existing) return console.log('Admin ya existe');

  const hashed = await bcrypt.hash('Admin#123', 10);
  await userRepository.create({
    name: 'Admin',
    lastName: 'Principal',
    email: 'admin@admin.com',
    password: hashed,
    phoneNumber: '999999999',
    birthdate: new Date('1990-01-01'),
    roles: [adminRole._id],
  });
  console.log('Admin creado: admin@admin.com / Admin#123');
}
