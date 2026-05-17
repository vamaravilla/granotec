import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { UserRole } from '../common/enums';
import {
  Client,
  Facility,
  InventoryEntry,
  Product,
  User,
} from '../entities';
import {
  SEED_CLIENTS,
  SEED_FACILITIES,
  SEED_INVENTORY,
  SEED_PASSWORD,
  SEED_PRODUCTS,
  SEED_USERS,
} from './seed-data';

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Facility)
    private readonly facilityRepository: Repository<Facility>,
    @InjectRepository(InventoryEntry)
    private readonly inventoryEntryRepository: Repository<InventoryEntry>,
  ) {}

  async seed(): Promise<void> {
    this.logger.log('Starting database seed...');

    const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);
    await this.seedUsers(passwordHash);
    await this.seedClients();
    await this.seedProducts();
    await this.seedFacilities();
    await this.seedInventory();

    this.logger.log('Database seed completed.');
  }

  private async seedUsers(passwordHash: string): Promise<void> {
    for (const user of SEED_USERS) {
      const exists = await this.userRepository.existsBy({ email: user.email });
      if (exists) {
        continue;
      }
      await this.userRepository.save(
        this.userRepository.create({
          name: user.name,
          email: user.email,
          passwordHash,
          role: UserRole[user.role],
        }),
      );
      this.logger.log(`Created user: ${user.email}`);
    }
  }

  private async seedClients(): Promise<void> {
    const clientUser = await this.userRepository.findOneBy({
      email: 'client@granotec.local',
    });
    if (!clientUser) {
      throw new Error('CLIENT user not found. Seed users first.');
    }

    for (const companyName of SEED_CLIENTS) {
      const exists = await this.clientRepository.existsBy({ companyName });
      if (exists) {
        continue;
      }
      await this.clientRepository.save(
        this.clientRepository.create({
          userId: clientUser.id,
          companyName,
        }),
      );
      this.logger.log(`Created client: ${companyName}`);
    }
  }

  private async seedProducts(): Promise<void> {
    for (const product of SEED_PRODUCTS) {
      const exists = await this.productRepository.existsBy({
        name: product.name,
      });
      if (exists) {
        continue;
      }
      await this.productRepository.save(
        this.productRepository.create({
          name: product.name,
          type: product.type,
        }),
      );
      this.logger.log(`Created product: ${product.name}`);
    }
  }

  private async seedFacilities(): Promise<void> {
    for (const facility of SEED_FACILITIES) {
      const exists = await this.facilityRepository.existsBy({
        code: facility.code,
      });
      if (exists) {
        continue;
      }
      await this.facilityRepository.save(
        this.facilityRepository.create({
          code: facility.code,
          type: facility.type,
        }),
      );
      this.logger.log(`Created facility: ${facility.code}`);
    }
  }

  private async seedInventory(): Promise<void> {
    const existingCount = await this.inventoryEntryRepository.count();
    if (existingCount > 0) {
      this.logger.log('Inventory entries already present — skipping.');
      return;
    }

    const products = await this.productRepository.find();
    const productByName = new Map(products.map((p) => [p.name, p]));
    const today = new Date().toISOString().slice(0, 10);

    for (let i = 0; i < SEED_CLIENTS.length; i++) {
      const client = await this.clientRepository.findOneBy({
        companyName: SEED_CLIENTS[i],
      });
      if (!client) {
        throw new Error(`Client not found: ${SEED_CLIENTS[i]}`);
      }

      for (const [productName, quantityMt] of SEED_INVENTORY[i]) {
        const product = productByName.get(productName);
        if (!product) {
          throw new Error(`Product not found: ${productName}`);
        }

        await this.inventoryEntryRepository.save(
          this.inventoryEntryRepository.create({
            clientId: client.id,
            productId: product.id,
            quantityMt,
            entryDate: today,
            notes: `Initial stock — ${product.type}`,
          }),
        );
      }

      this.logger.log(`Created inventory for: ${SEED_CLIENTS[i]}`);
    }
  }
}
