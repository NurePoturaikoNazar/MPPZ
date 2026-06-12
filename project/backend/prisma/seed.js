const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  // Seed subjects
  const subjects = [
    'Вища математика',
    'Програмування',
    'Фізика',
    'Бази даних',
    'Алгоритми та структури даних',
    'Операційні системи',
    'Комп\'ютерні мережі',
    'Дискретна математика',
    'Теорія ймовірностей',
    'Англійська мова',
  ];

  for (const name of subjects) {
    await prisma.subject.upsert({ where: { name }, update: {}, create: { name } });
  }

  // Seed teachers
  const teachers = [
    'Іваненко Петро Олексійович',
    'Коваленко Марія Вікторівна',
    'Сидоренко Олег Михайлович',
    'Бондаренко Тетяна Іванівна',
    'Мельник Андрій Сергійович',
  ];

  for (const fullName of teachers) {
    const existing = await prisma.teacher.findFirst({ where: { fullName } });
    if (!existing) await prisma.teacher.create({ data: { fullName } });
  }

  // Seed admin user
  const adminEmail = 'admin@studex.ua';
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        name: 'Адміністратор',
        email: adminEmail,
        passwordHash,
        role: 'admin',
      },
    });
    console.log('Admin user created: admin@studex.ua / admin123');
  }

  console.log('Seed complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
