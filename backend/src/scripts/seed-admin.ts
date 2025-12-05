import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import { AppDataSource } from '../data-source';
import { Company, CompanyStatus } from '../database/entities/company.entity';
import { User } from '../database/entities/user.entity';

async function seed() {
  const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
  const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

  console.log('🔧 Seeding default company and admin user...');

  await AppDataSource.initialize();

  const companyRepo = AppDataSource.getRepository(Company);
  const userRepo = AppDataSource.getRepository(User);

  // Ensure a default active company exists
  let company = await companyRepo.findOne({
    where: { id: 1 },
  });

  if (!company) {
    company = companyRepo.create({
      id: 1,
      name: 'Default Company',
      slug: 'default-company',
      status: CompanyStatus.ACTIVE,
    });
    await companyRepo.save(company);
    console.log('✅ Created default company (id=1, slug="default-company")');
  } else if (company.status !== CompanyStatus.ACTIVE) {
    company.status = CompanyStatus.ACTIVE;
    await companyRepo.save(company);
    console.log('✅ Updated existing company to ACTIVE (id=1)');
  }

  // Ensure an admin user exists with known credentials
  let user = await userRepo.findOne({
    where: { email: ADMIN_EMAIL },
  });

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  if (!user) {
    user = userRepo.create({
      name: 'Admin User',
      email: ADMIN_EMAIL,
      password: passwordHash,
      companyId: company.id,
      isActive: true,
      isSystemOwner: true,
      isTenantAdmin: true,
    });
    await userRepo.save(user);
    console.log(
      `✅ Created admin user: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD} (please change in production)`,
    );
  } else {
    user.password = passwordHash;
    user.companyId = company.id;
    user.isActive = true;
    await userRepo.save(user);
    console.log(
      `✅ Updated existing user ${ADMIN_EMAIL} with new password and ensured active/company linked`,
    );
  }

  await AppDataSource.destroy();
  console.log('🎉 Seeding complete.');
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});


